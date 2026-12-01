/**
 * Multi-provider AI service layer (BYOK — Bring Your Own Key).
 * Supports Google Gemini, OpenAI (ChatGPT), Anthropic (Claude), Groq, and OpenRouter.
 * Each user provides their own API key from Settings.
 */

export type AIProvider =
  | "gemini"
  | "openai"
  | "anthropic"
  | "groq"
  | "openrouter";

export interface AIAuthConfig {
  provider?: AIProvider;
  apiKey?: string;
  model?: string;
}

export interface AIGenerateOptions {
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  auth?: AIAuthConfig;
}

export interface AIVisionOptions {
  prompt: string;
  imageBase64: string;
  mimeType: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: "json" | "text";
  auth?: AIAuthConfig;
}

export interface AIResponse {
  text: string;
  tokensUsed?: number;
  model?: string;
}

function resolveAuth(auth?: AIAuthConfig): {
  provider: AIProvider;
  apiKey: string;
  model?: string;
} {
  const apiKey = auth?.apiKey?.trim();
  if (!apiKey) {
    throw new Error(
      "API key AI Anda belum diatur. Silakan pilih provider dan masukkan API key Anda di halaman Pengaturan."
    );
  }
  const provider: AIProvider = auth?.provider ?? "gemini";
  return { provider, apiKey, model: auth?.model?.trim() || undefined };
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 1,
  baseDelay = 800
): Promise<T> {
  let lastError: Error | undefined;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // Don't retry client/auth errors (400/401/403)
      if (/\b(400|401|403|404)\b/.test(lastError.message)) {
        throw lastError;
      }
      if (attempt < maxRetries) {
        await sleep(baseDelay * Math.pow(2, attempt));
      }
    }
  }
  throw lastError;
}

// ---------------------------------------------------------------------------
// Google Gemini
// ---------------------------------------------------------------------------

async function geminiGenerateText(
  options: AIGenerateOptions,
  apiKey: string,
  model = "gemini-2.0-flash"
): Promise<AIResponse> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contents: Array<Record<string, unknown>> = [];
  if (options.systemPrompt) {
    contents.push({ role: "user", parts: [{ text: options.systemPrompt }] });
    contents.push({ role: "model", parts: [{ text: "Dipahami." }] });
  }
  contents.push({ role: "user", parts: [{ text: options.prompt }] });

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: options.temperature ?? 0.3,
        maxOutputTokens: options.maxTokens ?? 4096,
      },
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${errorBody}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const tokensUsed = data?.usageMetadata?.totalTokenCount;
  return { text, tokensUsed, model };
}

async function geminiGenerateVision(
  options: AIVisionOptions,
  apiKey: string,
  model = "gemini-2.0-flash"
): Promise<AIResponse> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contents: Array<Record<string, unknown>> = [];
  if (options.systemPrompt) {
    contents.push({ role: "user", parts: [{ text: options.systemPrompt }] });
    contents.push({ role: "model", parts: [{ text: "Dipahami." }] });
  }

  contents.push({
    role: "user",
    parts: [
      {
        inlineData: {
          mimeType: options.mimeType,
          data: options.imageBase64,
        },
      },
      { text: options.prompt },
    ],
  });

  const generationConfig: Record<string, unknown> = {
    temperature: options.temperature ?? 0.1,
    maxOutputTokens: options.maxTokens ?? 8192,
  };
  if (options.responseFormat === "json") {
    generationConfig.responseMimeType = "application/json";
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents, generationConfig }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Gemini Vision API error ${res.status}: ${errorBody}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const tokensUsed = data?.usageMetadata?.totalTokenCount;
  return { text, tokensUsed, model };
}

// ---------------------------------------------------------------------------
// OpenAI-compatible (OpenAI, Groq, OpenRouter)
// ---------------------------------------------------------------------------

function getOpenAICompatEndpoint(provider: AIProvider): {
  url: string;
  defaultModel: string;
  extraHeaders?: Record<string, string>;
} {
  if (provider === "groq") {
    return {
      url: "https://api.groq.com/openai/v1/chat/completions",
      defaultModel: "llama-3.3-70b-versatile",
    };
  }
  if (provider === "openrouter") {
    return {
      url: "https://openrouter.ai/api/v1/chat/completions",
      defaultModel: "google/gemini-2.0-flash-001",
      extraHeaders: {
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
        "X-Title": "EduFlow AI",
      },
    };
  }
  return {
    url: "https://api.openai.com/v1/chat/completions",
    defaultModel: "gpt-4o-mini",
  };
}

async function openaiCompatGenerateText(
  options: AIGenerateOptions,
  provider: AIProvider,
  apiKey: string,
  modelOverride?: string
): Promise<AIResponse> {
  const { url, defaultModel, extraHeaders } = getOpenAICompatEndpoint(provider);
  const model = modelOverride || defaultModel;

  const messages: Array<Record<string, string>> = [];
  if (options.systemPrompt) {
    messages.push({ role: "system", content: options.systemPrompt });
  }
  messages.push({ role: "user", content: options.prompt });

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options.temperature ?? 0.3,
      max_tokens: options.maxTokens ?? 4096,
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`${provider.toUpperCase()} API error ${res.status}: ${errorBody}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  const tokensUsed = data?.usage?.total_tokens;
  return { text, tokensUsed, model };
}

async function openaiCompatGenerateVision(
  options: AIVisionOptions,
  provider: AIProvider,
  apiKey: string,
  modelOverride?: string
): Promise<AIResponse> {
  if (provider === "groq") {
    throw new Error(
      "Provider Groq belum mendukung ekstraksi gambar KRS pada mode ini. Gunakan Gemini, ChatGPT (OpenAI), Claude, atau OpenRouter."
    );
  }

  const { url, defaultModel, extraHeaders } = getOpenAICompatEndpoint(provider);
  const model = modelOverride || defaultModel;

  const messages: Array<Record<string, unknown>> = [];
  if (options.systemPrompt) {
    messages.push({ role: "system", content: options.systemPrompt });
  }

  messages.push({
    role: "user",
    content: [
      {
        type: "image_url",
        image_url: {
          url: `data:${options.mimeType};base64,${options.imageBase64}`,
        },
      },
      { type: "text", text: options.prompt },
    ],
  });

  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: options.temperature ?? 0.1,
    max_tokens: options.maxTokens ?? 8192,
  };
  if (options.responseFormat === "json" && provider === "openai") {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(
      `${provider.toUpperCase()} Vision API error ${res.status}: ${errorBody}`
    );
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? "";
  const tokensUsed = data?.usage?.total_tokens;
  return { text, tokensUsed, model };
}

// ---------------------------------------------------------------------------
// Anthropic Claude
// ---------------------------------------------------------------------------

async function anthropicGenerateText(
  options: AIGenerateOptions,
  apiKey: string,
  model = "claude-3-5-sonnet-latest"
): Promise<AIResponse> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: options.maxTokens ?? 4096,
      temperature: options.temperature ?? 0.3,
      ...(options.systemPrompt ? { system: options.systemPrompt } : {}),
      messages: [{ role: "user", content: options.prompt }],
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Claude API error ${res.status}: ${errorBody}`);
  }

  const data = await res.json();
  const text = data?.content?.[0]?.text ?? "";
  const tokensUsed =
    (data?.usage?.input_tokens ?? 0) + (data?.usage?.output_tokens ?? 0);
  return { text, tokensUsed, model };
}

async function anthropicGenerateVision(
  options: AIVisionOptions,
  apiKey: string,
  model = "claude-3-5-sonnet-latest"
): Promise<AIResponse> {
  const mediaType = options.mimeType === "image/jpg" ? "image/jpeg" : options.mimeType;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: options.maxTokens ?? 8192,
      temperature: options.temperature ?? 0.1,
      ...(options.systemPrompt ? { system: options.systemPrompt } : {}),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: options.imageBase64,
              },
            },
            { type: "text", text: options.prompt },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Claude Vision API error ${res.status}: ${errorBody}`);
  }

  const data = await res.json();
  const text = data?.content?.[0]?.text ?? "";
  const tokensUsed =
    (data?.usage?.input_tokens ?? 0) + (data?.usage?.output_tokens ?? 0);
  return { text, tokensUsed, model };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function generateText(options: AIGenerateOptions): Promise<AIResponse> {
  const { provider, apiKey, model } = resolveAuth(options.auth);

  return withRetry(() => {
    if (provider === "anthropic") {
      return anthropicGenerateText(options, apiKey, model);
    }
    if (provider === "openai" || provider === "groq" || provider === "openrouter") {
      return openaiCompatGenerateText(options, provider, apiKey, model);
    }
    return geminiGenerateText(options, apiKey, model);
  });
}

export async function generateVisionJSON(
  options: AIVisionOptions
): Promise<AIResponse> {
  const { provider, apiKey, model } = resolveAuth(options.auth);

  return withRetry(() => {
    if (provider === "anthropic") {
      return anthropicGenerateVision(options, apiKey, model);
    }
    if (provider === "openai" || provider === "groq" || provider === "openrouter") {
      return openaiCompatGenerateVision(options, provider, apiKey, model);
    }
    return geminiGenerateVision(options, apiKey, model);
  });
}
