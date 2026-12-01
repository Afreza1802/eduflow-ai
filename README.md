# EduFlow AI

Platform produktivitas dan pembelajaran cerdas untuk mahasiswa Indonesia — menggabungkan **Manajemen Jadwal Kuliah AI**, **Pengingat Absensi Otomatis**, dan **Asisten Belajar AI Pribadi**.

## Fitur Utama

1. **Generator Jadwal Cerdas (`/jadwal`)**
   - Upload foto/screenshot KRS atau jadwal kuliah (JPG, PNG, WEBP, PDF) melalui drag-and-drop atau kamera.
   - Ekstraksi otomatis berbasis AI Vision dengan deteksi konflik (bentrok waktu, duplikasi, jam tidak valid) dan penandaan field yang perlu konfirmasi.
   - 5 mode tampilan: Mingguan, Harian, Bulanan, Agenda, dan Kelas Mendatang.
   - 7 preset tema kustomisasi + ekspor (Cetak/PDF, PNG, JSON, Bagikan).

2. **Sistem Pengingat & Absensi (`/pengingat`)**
   - Pengingat otomatis 60, 30, 15, 10, 5 menit sebelum kelas atau saat kelas dimulai.
   - Pengingat absensi (hanya mengingatkan, **tidak** melakukan absensi otomatis ke LMS).
   - Dukungan Web Push Notification & Service Worker (`/sw.js`).

3. **Asisten Belajar AI (`/asisten-ai` & `/progres`)**
   - Chat AI dengan 4 mode belajar: Socratic, Pemula, Akademis, dan Persiapan Ujian.
   - Upload materi kuliah sebagai konteks.
   - Generator Flashcard interaktif, Kuis latihan dengan skor & penjelasan, dan Rencana Belajar terstruktur.
   - Pelacakan progres belajar dan target harian.

## Persyaratan & Setup

### 1. Environment Variables
Salin `.env.local.example` menjadi `.env.local` dan isi sesuai kebutuhan:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
AI_PROVIDER=gemini # atau "openai"
AI_API_KEY=your-ai-api-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Mode Demo**: Jika `AI_API_KEY` atau kredensial Supabase belum diisi, aplikasi tetap dapat dijalankan dengan data dan respons bertanda `[Mode Demo]`.

### 2. Database (Supabase)
Jalankan skrip SQL di `supabase/schema.sql` pada SQL Editor proyek Supabase Anda untuk membuat seluruh tabel, indeks, ekstensi `pgvector`, dan kebijakan *Row Level Security (RLS)*.

### 3. Menjalankan Secara Lokal (Web & PWA)
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

### 4. Build Produksi
```bash
npm run build
npm run start
```

## Konfigurasi Lintas Platform

- **PWA**: `public/manifest.json` dan `public/sw.js` sudah terkonfigurasi untuk instalasi web dan notifikasi push.
- **Desktop Windows (Tauri 2.0)**: Konfigurasi tersedia di `src-tauri/tauri.conf.json`. Memerlukan Rust toolchain & Tauri CLI (`npm install -D @tauri-apps/cli && npx tauri build`) untuk mengkompilasi installer `.msi`/`.exe`.
- **Mobile Android (Capacitor)**: Konfigurasi tersedia di `capacitor.config.ts`. Memerlukan Android Studio & `@capacitor/core` / `@capacitor/android` (`npx cap add android && npx cap sync`) untuk mem-build APK.
