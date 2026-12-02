"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bot,
  Send,
  Loader2,
  BookOpen,
  FileText,
  Brain,
  Lightbulb,
  Upload,
  Plus,
  Trash2,
  User,
  Layers,
  CheckCircle2,
  XCircle,
  CalendarClock,
  RotateCw,
  Sparkles,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn, formatFileSize, generateId } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";
import {
  AI_PROVIDER_OPTIONS,
  appendUserActivity,
  loadUserAIConfig,
  loadUserJson,
  saveUserJson,
  STORAGE_KEYS,
  updateUserStudyStats,
  type UserAIConfig,
} from "@/lib/user-storage";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

interface UploadedMaterial {
  id: string;
  name: string;
  size: number;
  type: string;
  textPreview: string;
  uploadedAt: string;
}

interface FlashcardItem {
  id?: string;
  front: string;
  back: string;
  hint?: string;
}

interface QuizQuestionItem {
  id?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface StudySessionItem {
  id?: string;
  day: string;
  topic: string;
  durationMinutes: number;
  goal: string;
  completed?: boolean;
}

export default function AsistenAIPage() {
  const user = useAppStore((state) => state.user);
  const userId = user?.id ?? null;

  const [activeTab, setActiveTab] = React.useState("chat");
  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = React.useState<string | null>(null);
  const [input, setInput] = React.useState("");
  const [learningMode, setLearningMode] = React.useState<
    "socratic" | "beginner" | "academic" | "exam"
  >("socratic");
  const [isLoading, setIsLoading] = React.useState(false);

  // Materials
  const [materials, setMaterials] = React.useState<UploadedMaterial[]>([]);
  const [selectedMaterialId, setSelectedMaterialId] = React.useState<string | null>(null);

  // Study tools state
  const [toolTopic, setToolTopic] = React.useState("");
  const [examDate, setExamDate] = React.useState("");
  const [toolLoading, setToolLoading] = React.useState(false);

  // Flashcards
  const [flashcards, setFlashcards] = React.useState<FlashcardItem[]>([]);
  const [cardIndex, setCardIndex] = React.useState(0);
  const [cardFlipped, setCardFlipped] = React.useState(false);

  // Quiz
  const [quizQuestions, setQuizQuestions] = React.useState<QuizQuestionItem[]>([]);
  const [quizAnswers, setQuizAnswers] = React.useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = React.useState(false);

  // Study plan
  const [studyPlanTitle, setStudyPlanTitle] = React.useState("");
  const [studySessions, setStudySessions] = React.useState<StudySessionItem[]>([]);
  const [aiConfig, setAiConfig] = React.useState<UserAIConfig | null>(null);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setAiConfig(loadUserAIConfig(userId));
      const loadedConvs = loadUserJson<Conversation[]>(
        STORAGE_KEYS.CONVERSATIONS,
        userId,
        []
      );
      setConversations(loadedConvs);
      setActiveConvId(loadedConvs.length > 0 ? loadedConvs[0].id : null);
      setMaterials(
        loadUserJson<UploadedMaterial[]>(STORAGE_KEYS.MATERIALS, userId, [])
      );
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const mode = params.get("mode");
        if (mode === "kuis" || mode === "flashcard" || mode === "materi" || mode === "rencana") {
          setActiveTab(mode);
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [userId]);

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const selectedMaterial = materials.find((m) => m.id === selectedMaterialId);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConv?.messages.length]);

  const saveConversations = (updated: Conversation[]) => {
    setConversations(updated);
    saveUserJson(STORAGE_KEYS.CONVERSATIONS, userId, updated);
  };

  const startNewConversation = () => {
    const conv: Conversation = {
      id: generateId("conv"),
      title: "Percakapan Baru",
      messages: [],
      createdAt: new Date().toISOString(),
    };
    saveConversations([conv, ...conversations]);
    setActiveConvId(conv.id);
    setInput("");
  };

  const deleteConversation = (id: string) => {
    const updated = conversations.filter((c) => c.id !== id);
    saveConversations(updated);
    if (activeConvId === id) {
      setActiveConvId(updated.length > 0 ? updated[0].id : null);
    }
    toast.info("Percakapan dihapus.");
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const activeConfig = loadUserAIConfig(userId);
    if (!activeConfig) {
      toast.error(
        "API key AI Anda belum diatur. Silakan atur di halaman Pengaturan terlebih dahulu."
      );
      return;
    }

    let convId = activeConvId;
    let nextConversations = [...conversations];

    if (!convId) {
      const conv: Conversation = {
        id: generateId("conv"),
        title: input.slice(0, 50),
        messages: [],
        createdAt: new Date().toISOString(),
      };
      convId = conv.id;
      nextConversations = [conv, ...nextConversations];
      setActiveConvId(convId);
    }

    const userMsg: ChatMessage = {
      id: generateId("msg"),
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    nextConversations = nextConversations.map((c) =>
      c.id === convId
        ? {
            ...c,
            messages: [...c.messages, userMsg],
            title: c.messages.length === 0 ? input.slice(0, 50) : c.title,
          }
        : c
    );
    saveConversations(nextConversations);
    setInput("");
    setIsLoading(true);

    try {
      const conv = nextConversations.find((c) => c.id === convId);
      const history = (conv?.messages ?? []).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const modePrefix =
        learningMode === "socratic"
          ? "Pendekatan Socratic (berikan petunjuk & pertanyaan balik)"
          : learningMode === "beginner"
            ? "Penjelasan ramah pemula dengan analogi sederhana"
            : learningMode === "academic"
              ? "Penjelasan akademis mendalam"
              : "Persiapan ujian & latihan soal";

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          courseContext: modePrefix,
          materialContext: selectedMaterial
            ? `Judul: ${selectedMaterial.name}\n${selectedMaterial.textPreview}`
            : undefined,
          aiConfig: activeConfig,
        }),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Gagal mendapatkan respons.");

      const assistantMsg: ChatMessage = {
        id: generateId("msg"),
        role: "assistant",
        content: data.message.content,
        timestamp: new Date().toISOString(),
      };

      saveConversations(
        nextConversations.map((c) =>
          c.id === convId ? { ...c, messages: [...c.messages, assistantMsg] } : c
        )
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Terjadi kesalahan.";
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaterialUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let textPreview = `Dokumen "${file.name}" (${formatFileSize(file.size)}).`;
    if (file.type.startsWith("text/") || file.name.endsWith(".md") || file.name.endsWith(".txt")) {
      textPreview = await file.text();
    }

    const newMaterial: UploadedMaterial = {
      id: generateId("mat"),
      name: file.name,
      size: file.size,
      type: file.type || "document",
      textPreview: textPreview.slice(0, 6000),
      uploadedAt: new Date().toISOString(),
    };

    const updated = [newMaterial, ...materials];
    setMaterials(updated);
    setSelectedMaterialId(newMaterial.id);
    saveUserJson(STORAGE_KEYS.MATERIALS, userId, updated);
    appendUserActivity(userId, {
      id: generateId("act"),
      type: "material",
      title: "Materi Belajar Diunggah",
      detail: `${file.name} (${formatFileSize(file.size)})`,
      createdAt: new Date().toISOString(),
    });
    toast.success(`Materi "${file.name}" berhasil ditambahkan sebagai konteks AI.`);
  };

  const runStudyTool = async (action: "flashcards" | "quiz" | "study_plan") => {
    const activeConfig = loadUserAIConfig(userId);
    if (!activeConfig) {
      toast.error(
        "API key AI Anda belum diatur. Silakan atur di halaman Pengaturan terlebih dahulu."
      );
      return;
    }
    const topic = toolTopic.trim() || selectedMaterial?.name || "";
    if (!topic) {
      toast.error("Masukkan topik atau unggah materi belajar terlebih dahulu.");
      return;
    }
    setToolLoading(true);
    try {
      const res = await fetch("/api/ai/study-tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          topic,
          materialText: selectedMaterial?.textPreview,
          examDate: examDate || undefined,
          count: 5,
          aiConfig: activeConfig,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Gagal memproses.");

      const todayIso = new Date().toISOString().slice(0, 10);

      if (action === "flashcards") {
        const cards = json.data.cards || [];
        setFlashcards(cards);
        setCardIndex(0);
        setCardFlipped(false);
        updateUserStudyStats(userId, (prev) => ({
          ...prev,
          totalStudyMinutes: prev.totalStudyMinutes + 10,
          flashcardsReviewed: prev.flashcardsReviewed + cards.length,
          weeklyMinutes: {
            ...prev.weeklyMinutes,
            [todayIso]: (prev.weeklyMinutes[todayIso] ?? 0) + 10,
          },
        }));
        appendUserActivity(userId, {
          id: generateId("act"),
          type: "flashcards",
          title: "Deck Flashcard Dibuat",
          detail: `${cards.length} kartu untuk "${topic}"`,
          courseName: topic,
          cardsCount: cards.length,
          createdAt: new Date().toISOString(),
        });
        toast.success("Flashcard berhasil dibuat!");
      } else if (action === "quiz") {
        setQuizQuestions(json.data.questions || []);
        setQuizAnswers({});
        setQuizSubmitted(false);
        toast.success("Kuis latihan berhasil dibuat!");
      } else if (action === "study_plan") {
        setStudyPlanTitle(json.data.title || `Rencana Belajar: ${topic}`);
        setStudySessions(json.data.sessions || []);
        appendUserActivity(userId, {
          id: generateId("act"),
          type: "study_plan",
          title: "Rencana Belajar Dibuat",
          detail: json.data.title || topic,
          courseName: topic,
          createdAt: new Date().toISOString(),
        });
        toast.success("Rencana belajar berhasil dibuat!");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setToolLoading(false);
    }
  };

  const quickPrompts = [
    { icon: BookOpen, label: "Jelaskan Konsep", prompt: "Jelaskan konsep " },
    { icon: Brain, label: "Uji Pemahaman", prompt: "Berikan saya 3 pertanyaan untuk menguji pemahaman tentang " },
    { icon: Lightbulb, label: "Beri Petunjuk", prompt: "Saya bingung soal ini, beri petunjuk langkah awal tanpa langsung jawabannya: " },
    { icon: FileText, label: "Rangkum Materi", prompt: "Buatkan rangkuman terstruktur dari materi yang saya pilih." },
  ];

  const quizScore = quizQuestions.reduce(
    (acc, q, i) => (quizAnswers[i] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Asisten Belajar AI
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Tutor pribadi, pengelola materi, flashcard, kuis, dan rencana belajar cerdas.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {aiConfig ? (
            <Badge variant="outline" className="gap-1.5">
              <KeyRound className="h-3 w-3 text-ai" />
              {AI_PROVIDER_OPTIONS.find((p) => p.id === aiConfig.provider)?.name ??
                aiConfig.provider}{" "}
              • {aiConfig.model}
            </Badge>
          ) : null}
          {selectedMaterial && (
            <Badge variant="ai" className="w-fit gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              Konteks: {selectedMaterial.name}
            </Badge>
          )}
        </div>
      </div>

      {!aiConfig && (
        <Card className="border-warning/40 bg-warning-soft/40">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  API Key AI Belum Diatur
                </p>
                <p className="text-xs text-muted-foreground">
                  Pilih provider AI (Gemini, ChatGPT, Claude, Groq, atau OpenRouter) dan masukkan API key pribadi Anda di Pengaturan untuk mulai menggunakan Asisten AI.
                </p>
              </div>
            </div>
            <Button asChild variant="ai" size="sm" className="shrink-0">
              <Link href="/pengaturan#ai">Atur API Key</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="chat">
            <Bot className="h-4 w-4" />
            Chat AI
          </TabsTrigger>
          <TabsTrigger value="materi">
            <Upload className="h-4 w-4" />
            Materi ({materials.length})
          </TabsTrigger>
          <TabsTrigger value="flashcard">
            <Layers className="h-4 w-4" />
            Flashcard
          </TabsTrigger>
          <TabsTrigger value="kuis">
            <Brain className="h-4 w-4" />
            Kuis
          </TabsTrigger>
          <TabsTrigger value="rencana">
            <CalendarClock className="h-4 w-4" />
            Rencana Belajar
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: CHAT AI */}
        <TabsContent value="chat" className="mt-4">
          <div className="flex h-[calc(100vh-15rem)] flex-col gap-4 lg:flex-row">
            <div className="w-full shrink-0 lg:w-64">
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Percakapan</CardTitle>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={startNewConversation}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="px-2 pb-2">
                  <ScrollArea className="h-[160px] lg:h-[calc(100vh-22rem)]">
                    {conversations.length === 0 ? (
                      <p className="px-2 py-4 text-center text-xs text-zinc-500">Belum ada percakapan.</p>
                    ) : (
                      <div className="space-y-1">
                        {conversations.map((conv) => (
                          <div
                            key={conv.id}
                            onClick={() => setActiveConvId(conv.id)}
                            className={cn(
                              "group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors",
                              activeConvId === conv.id
                                ? "bg-ai-soft text-ai"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            <span className="truncate">{conv.title || "Percakapan Baru"}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteConversation(conv.id);
                              }}
                              className="hidden shrink-0 group-hover:block"
                            >
                              <Trash2 className="h-3 w-3 text-zinc-400 hover:text-red-500" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            <div className="flex flex-1 flex-col">
              <Card className="flex flex-1 flex-col overflow-hidden">
                <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-4 py-2">
                  <span className="text-xs font-medium text-muted-foreground">Mode Belajar:</span>
                  {(
                    [
                      { id: "socratic", label: "Socratic" },
                      { id: "beginner", label: "Pemula" },
                      { id: "academic", label: "Akademis" },
                      { id: "exam", label: "Persiapan Ujian" },
                    ] as const
                  ).map((m) => (
                    <Button
                      key={m.id}
                      type="button"
                      size="sm"
                      variant={learningMode === m.id ? "ai" : "ghost"}
                      className="h-7 px-2.5 text-xs"
                      onClick={() => setLearningMode(m.id)}
                    >
                      {m.label}
                    </Button>
                  ))}
                </div>

                <CardContent className="flex-1 overflow-y-auto p-4">
                  {!activeConv || activeConv.messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-5 py-6">
                      <div className="rounded-xl bg-ai-soft p-3.5 text-ai">
                        <Bot className="h-7 w-7" />
                      </div>
                      <div className="text-center">
                        <h3 className="text-base font-semibold text-foreground">
                          Asisten Belajar EduFlow
                        </h3>
                        <p className="mt-1 max-w-md text-xs text-muted-foreground sm:text-sm">
                          Tanyakan konsep kuliah, unggah materi untuk konteks dokumen, atau gunakan mode Socratic agar belajar lebih efektif.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {quickPrompts.map((qp) => (
                          <Button
                            key={qp.label}
                            variant="outline"
                            size="sm"
                            className="justify-start text-xs"
                            onClick={() => setInput(qp.prompt)}
                          >
                            <qp.icon className="h-3.5 w-3.5" />
                            {qp.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activeConv.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
                        >
                          {msg.role === "assistant" && (
                            <div className="mt-0.5 shrink-0 rounded-lg bg-ai-soft p-1.5 text-ai">
                              <Bot className="h-4 w-4" />
                            </div>
                          )}
                          <div
                            className={cn(
                              "max-w-[82%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed",
                              msg.role === "user"
                                ? "bg-ai text-ai-foreground"
                                : "border border-border bg-muted/40 text-foreground"
                            )}
                          >
                            <div className="whitespace-pre-wrap">{msg.content}</div>
                          </div>
                          {msg.role === "user" && (
                            <div className="mt-0.5 shrink-0 rounded-lg bg-muted p-1.5 text-muted-foreground">
                              <User className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                      ))}
                      {isLoading && (
                        <div className="flex gap-3">
                          <div className="shrink-0 rounded-lg bg-ai-soft p-1.5 text-ai">
                            <Bot className="h-4 w-4" />
                          </div>
                          <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Sedang berpikir...
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </CardContent>

                <div className="border-t border-border p-3.5">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Tanyakan materi kuliah..."
                      disabled={isLoading}
                      className="flex-1 rounded-lg border border-border bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus:border-ai focus:ring-2 focus:ring-ai/15"
                    />
                    <Button
                      type="submit"
                      variant="ai"
                      disabled={!input.trim() || isLoading}
                    >
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </form>
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: MATERI BELAJAR */}
        <TabsContent value="materi" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Unggah Materi Kuliah</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-zinc-500">
                Unggah PDF, PPTX, DOCX, TXT, MD, atau gambar catatan untuk dijadikan konteks utama Asisten AI.
              </p>
              <Button asChild variant="ai">
                <label className="cursor-pointer">
                  <Upload className="h-4 w-4" />
                  Pilih Dokumen Materi
                  <input
                    type="file"
                    accept=".pdf,.pptx,.ppt,.docx,.doc,.txt,.md,image/*"
                    className="hidden"
                    onChange={handleMaterialUpload}
                  />
                </label>
              </Button>

              <div className="space-y-2 pt-2">
                {materials.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Belum ada materi yang diunggah.</p>
                ) : (
                  materials.map((mat) => (
                    <div
                      key={mat.id}
                      onClick={() => setSelectedMaterialId(mat.id)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors",
                        selectedMaterialId === mat.id
                          ? "border-ai bg-ai-soft/40"
                          : "border-border hover:bg-muted/40"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4 text-ai" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{mat.name}</p>
                          <p className="text-xs text-muted-foreground">{formatFileSize(mat.size)}</p>
                        </div>
                      </div>
                      {selectedMaterialId === mat.id && <Badge variant="ai">Aktif</Badge>}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: FLASHCARD */}
        <TabsContent value="flashcard" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Generator Flashcard AI</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row">
              <Input
                placeholder="Topik flashcard (cth: Struktur Data Tree)"
                value={toolTopic}
                onChange={(e) => setToolTopic(e.target.value)}
              />
              <Button
                variant="ai"
                onClick={() => runStudyTool("flashcards")}
                disabled={toolLoading}
              >
                {toolLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Buat Flashcard
              </Button>
            </CardContent>
          </Card>

          {flashcards.length > 0 && (
            <Card className="cursor-pointer select-none" onClick={() => setCardFlipped(!cardFlipped)}>
              <CardContent className="flex min-h-[220px] flex-col items-center justify-center p-6 text-center">
                <Badge variant="outline" className="mb-3">
                  Kartu {cardIndex + 1} / {flashcards.length} • {cardFlipped ? "Jawaban" : "Pertanyaan"}
                </Badge>
                <p className="max-w-xl text-lg font-medium">
                  {cardFlipped ? flashcards[cardIndex].back : flashcards[cardIndex].front}
                </p>
                {!cardFlipped && flashcards[cardIndex].hint && (
                  <p className="mt-3 text-xs text-zinc-400">Petunjuk: {flashcards[cardIndex].hint}</p>
                )}
                <div className="mt-6 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCardFlipped(false);
                      setCardIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
                    }}
                  >
                    Sebelumnya
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setCardFlipped(!cardFlipped)}>
                    <RotateCw className="h-4 w-4" />
                    Balik Kartu
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCardFlipped(false);
                      setCardIndex((prev) => (prev + 1) % flashcards.length);
                    }}
                  >
                    Berikutnya
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* TAB 4: KUIS */}
        <TabsContent value="kuis" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Generator Kuis Latihan AI</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row">
              <Input
                placeholder="Topik kuis (cth: Normalisasi Basis Data)"
                value={toolTopic}
                onChange={(e) => setToolTopic(e.target.value)}
              />
              <Button
                variant="ai"
                onClick={() => runStudyTool("quiz")}
                disabled={toolLoading}
              >
                {toolLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
                Buat Kuis
              </Button>
            </CardContent>
          </Card>

          {quizQuestions.length > 0 && (
            <div className="space-y-4">
              {quizQuestions.map((q, qi) => (
                <Card key={qi}>
                  <CardContent className="space-y-3 p-4">
                    <p className="font-medium">
                      {qi + 1}. {q.question}
                    </p>
                    <div className="grid gap-2">
                      {q.options.map((opt, oi) => {
                        const selected = quizAnswers[qi] === oi;
                        const isCorrect = q.correctIndex === oi;
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [qi]: oi }))}
                            className={cn(
                              "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                              selected && !quizSubmitted && "border-ai bg-ai-soft/50",
                              quizSubmitted && isCorrect && "border-secondary bg-secondary-soft",
                              quizSubmitted && selected && !isCorrect && "border-destructive bg-destructive-soft"
                            )}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                            {quizSubmitted && selected && !isCorrect && <XCircle className="h-4 w-4 text-red-600" />}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="rounded-lg bg-zinc-50 p-2.5 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
                        💡 {q.explanation}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
              <div className="flex items-center justify-between">
                {quizSubmitted ? (
                  <Badge className="bg-emerald-600 text-sm">
                    Skor: {quizScore} / {quizQuestions.length} ({Math.round((quizScore / quizQuestions.length) * 100)}%)
                  </Badge>
                ) : (
                  <div />
                )}
                <Button
                  variant="ai"
                  onClick={() => {
                    setQuizSubmitted(true);
                    const todayIso = new Date().toISOString().slice(0, 10);
                    const topicLabel =
                      toolTopic.trim() || selectedMaterial?.name || "Kuis Latihan";
                    updateUserStudyStats(userId, (prev) => ({
                      ...prev,
                      totalStudyMinutes: prev.totalStudyMinutes + 15,
                      quizScores: [
                        ...prev.quizScores,
                        {
                          courseName: topicLabel,
                          score: quizScore,
                          total: quizQuestions.length,
                          date: new Date().toISOString(),
                        },
                      ],
                      weeklyMinutes: {
                        ...prev.weeklyMinutes,
                        [todayIso]: (prev.weeklyMinutes[todayIso] ?? 0) + 15,
                      },
                    }));
                    appendUserActivity(userId, {
                      id: generateId("act"),
                      type: "quiz",
                      title: "Kuis Latihan Diselesaikan",
                      detail: `Skor ${quizScore}/${quizQuestions.length} pada ${topicLabel}`,
                      courseName: topicLabel,
                      score: quizScore,
                      totalQuestions: quizQuestions.length,
                      createdAt: new Date().toISOString(),
                    });
                  }}
                  disabled={quizSubmitted}
                >
                  Periksa Jawaban
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* TAB 5: RENCANA BELAJAR */}
        <TabsContent value="rencana" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Generator Rencana Belajar AI</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              <Input
                placeholder="Topik / Mata Kuliah"
                value={toolTopic}
                onChange={(e) => setToolTopic(e.target.value)}
              />
              <Input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
              />
              <Button
                variant="ai"
                onClick={() => runStudyTool("study_plan")}
                disabled={toolLoading}
              >
                {toolLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarClock className="h-4 w-4" />}
                Susun Rencana
              </Button>
            </CardContent>
          </Card>

          {studySessions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{studyPlanTitle}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {studySessions.map((s, idx) => (
                  <div
                    key={idx}
                    onClick={() =>
                      setStudySessions((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, completed: !item.completed } : item))
                      )
                    }
                    className="flex cursor-pointer items-start justify-between rounded-xl border p-3 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{s.day}</Badge>
                        <span className={cn("font-medium text-sm", s.completed && "line-through opacity-60")}>
                          {s.topic}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-500">{s.goal}</p>
                    </div>
                    <Badge variant={s.completed ? "default" : "secondary"}>
                      {s.completed ? "Selesai" : `${s.durationMinutes} mnt`}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
