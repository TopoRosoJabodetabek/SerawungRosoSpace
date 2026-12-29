# 📘 Documentation.md — Serawung Roso Space

> **Unified Community Web Portal untuk Para Pejalan Komunitas Serawung Indonesia / Toporoso**  
> **Konsep Referensi Visual & Struktur:** [dispora.jakarta.go.id](https://dispora.jakarta.go.id/) (Clean, Informatif, Portal Berita + Statistik + Layanan Terintegrasi) dengan sentuhan modern **Glassmorphism UI**.

---

## Daftar Isi
1. [Version & Changelog](#1-version--changelog)
2. [Product Requirements Document (PRD) & Feasibility Study](#2-product-requirements-document-prd--feasibility-study)
3. [System Blueprint & Arsitektur Teknis](#3-system-blueprint--arsitektur-teknis)
4. [Google Drive Folder Tree (Database & Storage)](#4-google-drive-folder-tree-database--storage)
5. [Project Folder Tree (Frontend, Backend & GAS Engine)](#5-project-folder-tree-frontend-backend--gas-engine)
6. [Entity Relationship Diagram (ERD) & Skema Google Sheets](#6-entity-relationship-diagram-erd--skema-google-sheets)
7. [User Journey](#7-user-journey)
8. [List Modul & Rencana Pengerjaan Bertahap](#8-list-modul--rencana-pengerjaan-bertahap)
9. [Daftar Inventaris Masalah (Risk & Issue Register)](#9-daftar-inventaris-masalah-risk--issue-register)
10. [BugFix Log](#10-bugfix-log)
11. [Antigravity & Coding Settings (Standards & Konfigurasi)](#11-antigravity--coding-settings-standards--konfigurasi)

---

## 1. Version & Changelog

| Versi | Tanggal | Status | Deskripsi Perubahan |
| :--- | :--- | :--- | :--- |
| `v0.1.0-plan` | 2026-12-07 | **Done** | Inisiasi PRD, Feasibility Study, Blueprint Arsitektur, ERD, Folder Tree (Drive & AppSrc), List Modul, dan Konfigurasi Coding. |
| `v0.9.0-beta` | 2026-12-07 | **Implemented** | Seluruh 8 modul (`MOD-01` s/d `MOD-08`) selesai dibangun: GAS Engine + Auto-Email Kartu Anggota, Cloudflare Workers Backend, Landing Page, Admin Guard & CMS, Journey Roso (Typeform + Avatar + HUD Map + Doodle WebP + Voice 2 Menit Waveform + Persona Card), Artikel + Auto-GDocs, dan Rosofunding. |
| `v0.9.1-gas` | 2026-12-07 | **Synced** | Penambahan `Constants.gs`, `setupAll()` (auto-bind Folder IDs & GSheet `1b21BteQ4g6hZwMY8BWo0SfNomzgSsSxSVwHaHA_Cdbs`), tab `Changelog` di GSheet, serta push via `clasp` (`1sEWFYEq_33C0-MbeCZPRXF__edvVH5cvn77_2_4DVJsiTUkhctvW5OsG`). |
| `v1.0.0-rc` | 2026-12-07 | **Live** | UI KSI Gradient & Glassmorphism, Light/Dark & Desktop/Mobile Toggle, Avataaars `.webp` + Skin Tone, Doodle Cream Canvas, WordPress-style CMS + Auto-GDocs, Role & Policy Manager, Live Rosofunding KPI, & GAS Diagnostic Back Panel (lihat `Blueprint.md`). |
| `v1.1.0` | 2026-12-07 | **Live** | Unifikasi Favicon & Logo KSI Shield (`AnimatedFavicon`), tombol **Hubungi Admin Serawung Roso** dinamis (`admin_whatsapp`), input WA negara + auto-dash, **Counter Tally Usia + Galaksi Bima Sakti**, Peta 34 Provinsi presisi (`@svg-maps/indonesia`), **Re-Transcribe Gemini + Subtitle Live**, & CRUD Sahabat Roso (Superadmin only). |
| `v1.2.0` | 2026-12-09 | **Live** | CMS Artikel Superadmin-only + **Switch Toggle (`LIVE Publish` / `Hide`)**, wajib **PIN Keamanan (`admin_pin`)**, **Pop-up Split Editor & Live Preview**, upload **WebP High-Res (2048px)** ke GDrive, proxy gambar `/api/media/drive/:id` di Beranda/Artikel, & penghapusan tombol arsip GDocs di halaman publik. |
| `v1.3.0` | 2026-12-29 | **Live** | Penambahan Langkah 13 `/JoinSerawung`: **Slot Dial Tanggal Lahir (`HH-BB-TTTT`)** & **Fortune Avatars** (**Hero Weton Tibo Panca Jiwa** + **Soul Relic Numerologi 1–9**), konversi 74 aset WebP + JSON manifest ke Drive (`Avatars_Database`), auto-sync kolom baru di GSheet `Members`, & tampil di **Kartu Anggota**. |

---

## 2. Product Requirements Document (PRD) & Feasibility Study

### 2.1 Ringkasan Produk
**Serawung Roso Space** adalah web portal unifikasi bagi komunitas **Serawung Indonesia / Toporoso**. Platform ini berfungsi sebagai:
- **Wajah Komunitas (Landing Page):** Bersih, jelas, memuat tombol CTA utama, ajakan bergabung menjadi *Sahabat Roso*, tombol donasi *Rosofunding*, serta portal artikel/berita.
- **Gerbang Pendaftaran Interaktif (`Journey Roso`):** Formulir pendaftaran bergaya *Typeform* (carousel vertikal, tipografi besar, ikon representatif) yang menangkap profil, perjalanan spiritual (teks + rekaman suara 2 menit), ekspresi visual (doodle), dan aktivitas produktif anggota, lalu menghasilkan **Kartu Anggota / Persona Card** yang dapat dibagikan ke WhatsApp.
- **Portal Konten & CMS Admin:** Manajemen artikel dengan tagging (`#`), penulis, 3 foto lampiran, header/livery, yang langsung tayang dan otomatis tersimpan sebagai **Google Docs**.
- **Integrasi Google Workspace:** Seluruh data terhubung ke ekosistem Google (Gmail Toporoso, Google Sheets sebagai database, Google Drive sebagai penyimpanan media/dokumen) melalui **Google Apps Script (GAS) Engine**.

### 2.2 Analisis Kelayakan (Feasibility Study)

| Aspek | Kebutuhan User | Solusi Teknis | Status Kelayakan | Catatan & Mitigasi |
| :--- | :--- | :--- | :---: | :--- |
| **Frontend Stack** | Next.js, Lenis, Glassmorphism, Tailwind CSS, Lucide Icons, LiteSpeed/Edge | Next.js App Router + Tailwind + `lenis` + `lucide-react` di-deploy ke **Cloudflare Pages** (`@opennextjs/cloudflare` atau Static/Hybrid). | ✅ **Sangat Layak** | Gunakan `backdrop-blur` secara terukur agar FPS scroll Lenis tetap 60fps di perangkat mobile. |
| **Backend & Pemisahan Folder** | Terpisah dari Frontend, di bawah `src/`, mudah di-deploy | **Cloudflare Workers (Hono + TypeScript)** di `src/backend`. Alternatif: Node.js/Fastify. | ✅ **Sangat Layak** | Cloudflare Workers satu ekosistem dengan Cloudflare Pages, gratis tier 100rb req/hari, 0ms cold start. |
| **Database Google Sheets & Drive** | Semua registrasi & artikel masuk GSheet, file ke Drive | **Google Apps Script (GAS) Web App** di `src/gas-engine` sebagai integrator resmi ke GSheet, GDocs, Drive, Gmail. | ✅ **Layak (Dengan Cache)** | GSheet memiliki limit baca/tulis (~60 req/menit). Mitigasi: Backend (Workers) menggunakan **Cloudflare KV** sebagai cache layer untuk `GET` artikel & statistik. |
| **Typeform Carousel & Avatar** | Pertanyaan besar, carousel ke bawah, animasi orang & avatar | Framer Motion / CSS Snap Scroll + SVG/Lottie Avatar dinamis berdasarkan nama/pilihan. | ✅ **Sangat Layak** | Animasi ringan menggunakan GPU-accelerated CSS (`transform`, `opacity`). |
| **HUD Map Navigator Daerah** | Dropdown daerah (filter) + peta navigator gaya HUD | Data JSON Provinsi/Kota Indonesia + koordinat `lat/lng` dipetakan ke **Custom SVG Peta Indonesia bergaya HUD** (tanpa biaya Google Maps API). | ✅ **Sangat Layak** | 100% client-side, super cepat, tampilan futuristik sesuai tema HUD. |
| **Doodle Canvas -> WebP -> Drive** | Canvas gambar ekspresi + teks, simpan sebagai `.webp` ke Drive | HTML5 `<canvas>` + `canvas.toDataURL('image/webp', 0.85)` -> kirim base64 ke Backend -> GAS simpan ke Drive. | ✅ **Sangat Layak** | Ukuran WebP doodle rata-rata 30–100 KB, sangat ringan untuk dikirim via API. |
| **Voice Recording 2 Menit + Waveform + Transcribe** | Rekam suara maks 2 menit, tampilkan waveform, simpan ke Drive, transkripsi ke GSheet | `MediaRecorder API` (`audio/webm;codecs=opus`) + `Web Audio API` (Waveform). Transkripsi via **Cloudflare Workers AI (`@cf/openai/whisper`)** atau **Gemini API**. | ✅ **Sangat Layak** | Audio 2 menit Opus ~480 KB. Workers AI Whisper mendukung Bahasa Indonesia secara native dengan biaya sangat rendah/gratis di kuota harian. |
| **Kartu Persona & Share WA** | Output kartu anggota (Nama, QR, Daerah, WA, Inquiry) + Share WA | Render komponen HTML/CSS Glassmorphism + `qrcode.react` -> export PNG via `html-to-image` + Deep link `https://wa.me/?text=...`. | ✅ **Sangat Layak** | QR Code dapat mengarah ke URL profil publik atau vCard/Inquiry WhatsApp. |
| **Artikel -> Tayang & Save GDocs** | Submit artikel -> langsung tayang + tersimpan sebagai Google Docs (3 foto + Livery) | Backend simpan metadata ke KV/GSheet -> trigger GAS Engine untuk `DocumentApp.create()` + insert gambar dari Drive. | ✅ **Sangat Layak** | Proses pembuatan GDocs berjalan asynchronous agar admin tidak menunggu lama saat klik Publish. |

### 2.3 Fitur & Konfigurasi Utama
1. **Main Page (`/`)**:
   - Header navigasi bersih ala portal Dispora (Logo Toporoso/Serawung, Beranda, Artikel, Join Serawung, Rosofunding, Login Admin).
   - Hero section dengan CTA utama ("Mulai Journey Roso" & "Donasi Rosofunding").
   - Highlight Artikel & Blog terbaru (Thumbnail, `#Tagging`, Nama Penulis, Tanggal).
   - Widget **Statistik Pengunjung** (Online saat ini, Hari ini, Bulan ini, Total Akses).
2. **Modul Rosofunding (`/Rosofunding`)**:
   - Halaman/tombol terdedikasi dengan ikon/ilustrasi donasi menuju App Rosofunding atau detail kampanye donasi komunitas.
3. **Modul Journey Roso — Pendaftaran Sahabat Roso (`/JoinSerawung`)**:
   - **Section 1: Saling Kenal Saling Sapa**
     - Nama Lengkap, Nama Panggilan (dengan animasi karakter/avatar interaktif), Usia (angka), Asal Daerah (dropdown berfilter + HUD Map Navigator), Nomor WhatsApp (`+62`), **Email** (untuk auto-send data & kartu keanggotaan), Instagram, X, Facebook, Threads, Web/Karya lain.
   - **Section 2: Journey on Serawung Roso**
     - Sumber kenal Serawung Roso (Dropdown: IG, FB, YT, WA, Teman/Sanak Saudara, Referal/Diajak Siapa, Tahun bergabung Toporoso).
     - Kesan mengenai Serawung Roso & Topo Roso (Rich Text Editor: Bold, Italic, Underline, Numbering) + **Instant Doodle Canvas** (ekspor WebP ke Drive).
     - Perjalanan Spiritualmu (Mode tulis Long Text Box **ATAU** Voice Recording maks 2 menit dengan Waveform visual -> simpan ke Drive + Auto-Transcribe ke GSheet).
     - "Ke TopoRoso Apa Yang Kamu Cari?" (Canvas Doodle + Teks).
     - Interest Tagger ("Hal yang paling kamu tertarik" — multi-tag input).
   - **Section 3: Share Kegiatan Produktivitasmu**
     - Dropdown Kegiatan: Bisnis/Berwirausaha, Bekerja, Berkarya, Freelance, Artisan, Pelajar.
     - Nama Wadah Kegiatan, Tujuan & Goals, Sosial Media Usaha/Karya (Instagram, Tokopedia, Shopee, Website, Alamat Toko).
   - **Output: Kartu Persona & Kartu Anggota Digital**
     - Nama, QR Code, Asal Daerah, Nomor WhatsApp, Inquiry, tombol Download & Share ke WhatsApp.
4. **Modul Artikel & Blog (`/Artikel` & `/Artikel/[slug]`)**:
   - Daftar artikel dengan filter `#Tag`, pencarian, dan info penulis.
   - Detail artikel dengan Header/Livery, isi artikel, dan galeri hingga 3 foto.
5. **Modul Admin Dashboard (`/Admin`)**:
   - Dilindungi **Login Guard** (Username & Password -> JWT Session).
   - **Menu 1: Pendaftaran Sahabat Roso** (Tabel data dari GSheet, preview/play audio rekaman, lihat hasil transkrip, lihat doodle WebP, export/filter).
   - **Menu 2: CMS Content** (Buat/Edit/Hapus artikel, upload 3 foto + Livery, tagging `#`, auto-publish & auto-save ke Google Docs).

---

## 3. System Blueprint & Arsitektur Teknis

### 3.1 Rekomendasi Deployment (Frontend & Backend)
- **Frontend (`src/frontend`) -> Cloudflare Pages**
  - Cocok untuk Next.js dengan aset statis cepat, CDN global (LiteSpeed-equivalent edge caching), SSL otomatis, dan gratis bandwidth unlimited.
- **Backend (`src/backend`) -> Cloudflare Workers (Framework: Hono)**
  - **Mengapa Cloudflare Workers?**
    1. Satu dashboard & jaringan edge dengan Cloudflare Pages (latensi < 20ms).
    2. Memiliki **Cloudflare KV** (untuk cache artikel & counter statistik) dan **Workers AI** (untuk transkripsi audio Whisper tanpa server terpisah).
    3. Memisahkan logika sensitif (API Key, JWT Secret, GAS Webhook Secret) dari browser.
- **Integrator (`src/gas-engine`) -> Google Apps Script (GAS)**
  - Di-deploy sebagai *Web App* (`Execute as: Me`, `Who has access: Anyone` dengan validasi `X-GAS-SECRET` token dari Backend).
  - Bertindak sebagai jembatan resmi ke akun Google Toporoso (Gmail, Sheets, Docs, Drive).

### 3.2 Diagram Alur Arsitektur

```mermaid
flowchart LR
    User["User / Admin Browser"] -->|"HTTPS"| CF_Pages["Frontend: Next.js (Cloudflare Pages)"]
    CF_Pages -->|"REST API + JWT"| CF_Workers["Backend: Hono API (Cloudflare Workers)"]
    
    CF_Workers <-->|"Read/Write Cache & Stats"| CF_KV["Cloudflare KV (Cache & Visitor Stats)"]
    CF_Workers -->|"Audio Buffer"| Workers_AI["Workers AI (Whisper Transcribe)"]
    
    CF_Workers -->|"POST + X-GAS-SECRET"| GAS["Google Apps Script Engine"]
    
    GAS -->|"Append / Read"| GSheet["Google Sheets (Database)"]
    GAS -->|"Save WebP & Audio"| GDrive["Google Drive (Storage)"]
    GAS -->|"Create & Format"| GDocs["Google Docs (Arsip Artikel)"]
    GAS -->|"Send Notif"| Gmail["Gmail Toporoso"]
```

---

## 4. Google Drive Folder Tree (Database & Storage)

Target Root Folder: `https://drive.google.com/drive/folders/1882EqqJfcLGak43Swdsifz7ASPcEdQ9y`

Struktur folder yang **harus disiapkan** di dalam folder root Google Drive tersebut agar GAS Engine dapat menyimpan file secara terorganisir:

```text
📁 Serawung_Roso_Space_DB/  (Root ID: 1882EqqJfcLGak43Swdsifz7ASPcEdQ9y)
├── 📊 00_Master_Database_SerawungRoso   (Google Sheets Utama - Multi Tab)
├── 📁 01_Registrasi_Media/
│   ├── 📁 01a_Doodle_Kesan_WebP/        (Menyimpan file .webp doodle kesan)
│   ├── 📁 01b_Doodle_Tujuan_WebP/       (Menyimpan file .webp doodle "Apa yang dicari")
│   ├── 📁 01c_Voice_Spiritual_Audio/    (Menyimpan file .webm/.mp3 rekaman suara 2 menit)
│   └── 📁 01d_Kartu_Anggota_Export/     (Opsional: arsip kartu persona jika disimpan)
├── 📁 02_Artikel_dan_Blog/
│   ├── 📁 02a_GDocs_Artikel_Archive/    (File Google Docs hasil auto-generate setiap artikel)
│   ├── 📁 02b_Livery_Headers/           (Gambar Header / Livery artikel)
│   └── 📁 02c_Foto_Konten_Artikel/      (Maksimal 3 foto lampiran per artikel)
├── 📁 03_Rosofunding_Assets/            (Banner, QRIS/Asset donasi jika ada)
└── 📁 04_System_Backups/                (Backup otomatis bulanan GSheet oleh GAS)
```

> [!TIP]
> Setelah folder-folder di atas dibuat di Google Drive, catat masing-masing **Folder ID** dari URL-nya untuk dimasukkan ke `ScriptProperties` pada Google Apps Script Engine.

---

## 5. Project Folder Tree (Frontend, Backend & GAS Engine)

Sesuai permintaan, seluruh kode berada di bawah folder `src/` dengan pemisahan jelas antara **Frontend**, **Backend**, dan **GAS Engine**:

```text
AppSrc/
├── Documentation.md                  # Dokumen induk proyek (PRD, ERD, Blueprint, dll.)
├── .gitignore
├── README.md
└── src/
    ├── frontend/                     # [Deploy: Cloudflare Pages] Next.js App Router
    │   ├── package.json
    │   ├── next.config.mjs
    │   ├── tailwind.config.ts
    │   ├── tsconfig.json
    │   ├── .env.local.example
    │   ├── public/
    │   │   ├── images/               # Logo Toporoso, Livery default, ikon Rosofunding
    │   │   └── data/
    │   │       └── indonesia-regions.json  # Data Provinsi/Kota + koordinat HUD Map
    │   └── src/
    │       ├── app/
    │       │   ├── layout.tsx        # Root layout + Lenis Smooth Scroll + Glassmorphism theme
    │       │   ├── page.tsx          # Main Landing Page (Dispora-inspired + CTA + Stats)
    │       │   ├── JoinSerawung/
    │       │   │   └── page.tsx      # Modul Journey Roso (Typeform Carousel)
    │       │   ├── Rosofunding/
    │       │   │   └── page.tsx      # Modul Donasi Rosofunding
    │       │   ├── Artikel/
    │       │   │   ├── page.tsx      # Daftar Artikel & Filter #Tag
    │       │   │   └── [slug]/page.tsx # Detail Artikel (Livery + 3 Foto + Penulis)
    │       │   └── Admin/
    │       │       ├── login/page.tsx # Login Guard Admin
    │       │       └── dashboard/page.tsx # CMS Content & Data Sahabat Roso
    │       ├── components/
    │       │   ├── ui/               # GlassCard, GlassButton, Modal, TagBadge
    │       │   ├── layout/           # Navbar, Footer, VisitorStatsWidget
    │       │   ├── join/             # AvatarPreview, HudMapNavigator, DoodleCanvas,
    │       │   │                     # VoiceRecorderWaveform, RichTextEditor, PersonaCard
    │       │   └── article/          # ArticleCard, ArticleReader
    │       └── lib/
    │           ├── api.ts            # Fetch wrapper ke Backend Cloudflare Workers
    │           └── utils.ts
    │
    ├── backend/                      # [Deploy: Cloudflare Workers] Hono TypeScript API
    │   ├── package.json
    │   ├── wrangler.toml             # Konfigurasi KV, Workers AI, Env Vars
    │   ├── tsconfig.json
    │   └── src/
    │       ├── index.ts              # Entry point Hono + CORS + Rate Limiter
    │       ├── middleware/
    │       │   └── authGuard.ts      # Validasi JWT untuk route /api/admin/*
    │       ├── routes/
    │       │   ├── auth.ts           # POST /api/auth/login
    │       │   ├── registration.ts   # POST /api/join (handle media + forward ke GAS)
    │       │   ├── articles.ts       # GET /api/articles (KV cached) & POST /api/admin/articles
    │       │   ├── transcribe.ts     # POST /api/transcribe (Workers AI Whisper)
    │       │   └── stats.ts          # GET/POST /api/stats (Visitor counter KV + sync GAS)
    │       └── services/
    │           └── gasClient.ts      # Client HTTP ke GAS Web App dengan X-GAS-SECRET
    │
    └── gas-engine/                   # [Deploy: Google Apps Script] Integrator Workspace
        ├── .clasp.json               # Script ID: 1sEWFYEq_33C0-MbeCZPRXF__edvVH5cvn77_2_4DVJsiTUkhctvW5OsG
        ├── appsscript.json
        ├── Constants.gs              # Konstanta global, Folder ID, & Skema GSheet
        ├── Config.gs                 # Setup Drive Folders, Master DB, & ScriptProperties
        ├── Code.gs                   # Router doGet / doPost + Validasi Secret Token
        ├── DriveService.gs           # Upload WebP, Audio, Foto ke folder ID masing-masing
        ├── SheetService.gs           # CRUD ke Tab Members, Articles, Stats
        ├── DocsService.gs            # Generate Google Docs otomatis dari Artikel
        └── MailService.gs            # Kirim notifikasi email via Gmail Toporoso
```

---

## 6. Entity Relationship Diagram (ERD) & Skema Google Sheets

Karena database utama menggunakan **Google Sheets** (`00_Master_Database_SerawungRoso`), setiap entitas direpresentasikan sebagai **Tab (Sheet)** dengan relasi menggunakan `id` unik (UUID).

### 6.1 ERD Diagram

```mermaid
erDiagram
    MEMBERS ||--o{ MEMBER_INTERESTS : has
    MEMBERS ||--o{ MEMBER_MEDIA : owns
    ADMIN_USERS ||--o{ ARTICLES : writes
    ARTICLES ||--o{ ARTICLE_TAGS : tagged_with

    MEMBERS {
        string id PK
        string nama_lengkap
        string nama_panggilan
        int usia
        string asal_daerah
        string koordinat_hud
        string no_whatsapp
        string sosmed_ig
        string sosmed_x
        string sosmed_fb
        string sosmed_threads
        string web_karya
        string sumber_kenal
        string referal_oleh
        int tahun_gabung
        text kesan_html
        text perjalanan_spiritual_teks
        text transkrip_audio
        string kategori_kegiatan
        string nama_wadah
        text tujuan_goals
        string usaha_sosmed_json
        string qr_code_url
        datetime created_at
    }

    MEMBER_MEDIA {
        string id PK
        string member_id FK
        string tipe_media
        string drive_file_id
        string drive_url
        int durasi_detik
        datetime created_at
    }

    MEMBER_INTERESTS {
        string id PK
        string member_id FK
        string interest_tag
    }

    ARTICLES {
        string id PK
        string slug
        string judul
        string penulis
        string tags_csv
        string livery_url
        string foto_1_url
        string foto_2_url
        string foto_3_url
        text konten_html
        string gdocs_id
        string gdocs_url
        string status
        datetime published_at
    }

    VISITOR_STATS {
        string tanggal PK
        int page_views
        int unique_visitors
        datetime updated_at
    }
```

### 6.2 Daftar Tab di Google Sheets (`00_Master_Database_SerawungRoso`)
1. **`Members`**: Menyimpan seluruh data formulir *Journey Roso* + link file Drive + hasil transkrip audio.
2. **`Articles`**: Menyimpan daftar artikel/blog, tags (`#`), penulis, URL 3 foto, URL Livery, dan URL Google Docs.
3. **`Visitor_Stats`**: Rekap statistik harian/bulanan/tahunan jumlah akses halaman.
4. **`Admin_Config`**: Konfigurasi ringan (misal status maintenance, teks pengumuman banner, daftar dropdown dinamis).
5. **`Changelog`**: Mencatat riwayat versi dan perubahan sistem langsung di Google Sheets (`version`, `tanggal`, `modul`, `perubahan`, `oleh`).

---

## 7. User Journey

### 7.1 Pengunjung Umum (Public Visitor)
1. Masuk ke `/` (**Landing Page**) -> Melihat identitas Serawung Roso Space, statistik akses aktif, dan artikel terbaru.
2. Dapat membaca artikel di `/Artikel/[slug]` (melihat foto, tags `#`, penulis).
3. Dapat mengklik tombol **Rosofunding** (`/Rosofunding`) untuk berdonasi.
4. Mengklik CTA **"Gabung Sahabat Roso"** -> diarahkan ke `/JoinSerawung`.

### 7.2 Calon Sahabat Roso (`/JoinSerawung`)
1. Disambut antarmuka *Typeform-style* (1 pertanyaan fokus per layar, scroll halus ke bawah).
2. Mengisi **Saling Kenal**: Nama, Panggilan (avatar bereaksi), Usia, Asal Daerah (HUD Map menyorot kota secara real-time), WhatsApp & Sosmed.
3. Mengisi **Journey Roso**: Sumber kenal, Kesan (Rich Text) + **Doodle WebP**, Perjalanan Spiritual (Ketik atau **Rekam Suara 2 menit** dengan waveform), Tujuan di Toporoso (**Doodle + Teks**), dan Interest Tagger.
4. Mengisi **Produktivitas**: Kategori kegiatan, nama wadah, goals, dan link usaha/karya.
5. Klik **Submit** -> Sistem mengunggah doodle & audio ke Drive, mentranskripsi audio, menyimpan ke GSheet -> Menampilkan **Kartu Persona / Kartu Anggota Digital** lengkap dengan QR Code -> User mengunduh atau **Share ke WhatsApp**.

### 7.3 Admin Komunitas (`/Admin`)
1. Mengakses `/Admin/login` -> Memasukkan Username & Password (Login Guard).
2. Masuk ke `/Admin/dashboard`:
   - **Tab Sahabat Roso**: Melihat pendaftar baru, memutar audio perjalanan spiritual, membaca transkrip otomatis, dan melihat gambar doodle.
   - **Tab CMS Content**: Menulis artikel baru, upload Livery + 3 foto, tambah `#Tag`, klik **Publish** -> Artikel langsung tayang di website DAN otomatis dibuatkan file **Google Docs** di Drive.

---

## 8. List Modul & Rencana Pengerjaan Bertahap

Pengerjaan dilakukan per modul agar terukur, mudah diuji, dan minim bug:

| No | Kode Modul | Nama Modul | Route / Lokasi | Scope Pekerjaan |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `MOD-01` | **Core Setup & GAS Engine** | `src/backend`, `src/gas-engine` | Setup Hono Workers, KV, Workers AI, dan deploy GAS Engine (Sheets, Drive, Docs, Gmail). |
| 2 | `MOD-02` | **Landing Page & Layout Shell** | `/` (`src/frontend`) | Setup Next.js, Tailwind, Glassmorphism UI, Lenis smooth scroll, Navbar, Footer, & **Visitor Stats**. |
| 3 | `MOD-03` | **Auth Guard & Admin Dashboard** | `/Admin/login`, `/Admin/dashboard` | Login Guard (Username/Pass + JWT), kerangka dashboard admin. |
| 4 | `MOD-04` | **Journey Roso (Form Carousel)** | `/JoinSerawung` | Typeform carousel, Avatar dinamis, HUD Map Navigator Indonesia, Rich Text, Interest Tagger. |
| 5 | `MOD-05` | **Media Engine (Doodle & Voice)** | `/JoinSerawung` + `backend` | Canvas Doodle -> WebP ke Drive, Voice Recorder 2 menit + Waveform + AI Transcribe ke GSheet. |
| 6 | `MOD-06` | **Persona Card & WA Share** | `/JoinSerawung` (Result) | Generate Kartu Anggota (Nama, QR, Daerah, WA, Inquiry), Export PNG, Share WhatsApp. |
| 7 | `MOD-07` | **CMS Artikel & Auto-GDocs** | `/Artikel`, `/Admin/dashboard` | Form CMS (3 Foto + Livery + `#Tag` + Penulis), halaman baca artikel, & auto-create Google Docs. |
| 8 | `MOD-08` | **Rosofunding Integration** | `/Rosofunding` | Halaman/tombol donasi dengan ikon representatif & link ke App Rosofunding. |

---

## 9. Daftar Inventaris Masalah (Risk & Issue Register)

| ID | Risiko / Masalah Potensial | Dampak | Mitigasi |
| :--- | :--- | :--- | :--- |
| `RISK-01` | **Rate Limit Google Sheets & GAS** (maks ~30 eksekusi bersamaan) | Halaman lambat atau gagal load jika traffic tinggi | Gunakan **Cloudflare KV** di Backend sebagai cache untuk seluruh request `GET` (Artikel, Statistik). GAS hanya dipanggil saat `POST` atau sync berkala. |
| `RISK-02` | **Ukuran Payload Audio & Gambar** | Request timeout atau gagal kirim ke GAS | Kompresi Doodle ke `WebP` (< 150 KB). Audio dibatasi ketat **2 menit** dengan codec `Opus` (~500 KB). |
| `RISK-03` | **Performa Glassmorphism (`backdrop-blur`) + Lenis** | Lag/stutter saat scroll di HP spesifikasi rendah | Batasi elemen `backdrop-blur` bertumpuk pada viewport yang sama; gunakan `will-change: transform` secara bijak. |
| `RISK-04` | **Akurasi Transkripsi Bahasa Daerah / Istilah Toporoso** | Kata seperti "Serawung" atau "Toporoso" salah eja saat transkripsi | Gunakan prompt/context hint pada model Whisper/Gemini, dan sediakan fitur edit transkrip manual di Dashboard Admin. |
| `RISK-05` | **Konektivitas/CORS antara Cloudflare Pages & Workers** | API diblokir browser | Konfigurasi `CORS` eksplisit di Hono (`origin: ['https://serawungrosospace.dev', 'http://localhost:3000']`). |

---

## 10. BugFix Log

*Belum ada bug tercatat karena proyek masih dalam fase Planning (`v0.1.0-plan`). Setiap bug yang ditemukan selama fase Development akan dicatat di tabel berikut:*

| ID Bug | Tanggal | Modul | Deskripsi Masalah | Solusi / Fix | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BUG-000` | - | - | *Template log siap digunakan saat implementasi.* | - | - |

---

## 11. Antigravity & Coding Settings (Standards & Konfigurasi)

Bagian ini menjadi pedoman wajib bagi developer maupun AI Coding Agent (Antigravity) saat mengerjakan modul-modul berikutnya:

### 11.1 Aturan Arsitektur & Kode
- **Bahasa Kode:** TypeScript strict mode (`"strict": true`) untuk `src/frontend` dan `src/backend`.
- **Pemisahan Tanggung Jawab:**
  - Frontend **dilarang** memanggil Google Apps Script URL secara langsung (mencegah eksposur `GAS_WEBHOOK_URL` dan `X-GAS-SECRET`). Semua request wajib melalui `src/backend`.
- **Styling & UI:**
  - Wajib menggunakan Tailwind CSS dengan token warna konsisten (Glassmorphism: `bg-white/10 backdrop-blur-md border border-white/20`).
  - Ikon hanya menggunakan `lucide-react`.
  - Smooth scrolling menggunakan `lenis` pada root wrapper.
- **Modularitas:** Setiap modul (`MOD-01` s/d `MOD-08`) dikerjakan tuntas dengan verifikasi build (`npm run build` / `tsc --noEmit`) sebelum lanjut ke modul berikutnya.

### 11.2 Environment Variables Wajib

**Frontend (`src/frontend/.env.local`):**
```env
NEXT_PUBLIC_API_BASE_URL=https://api.serawungrosospace.dev
NEXT_PUBLIC_ROSOFUNDING_URL=https://rosofunding.serawungrosospace.dev
```

**Backend (`src/backend/wrangler.toml` / Secrets):**
```env
JWT_SECRET=...
ADMIN_USERNAME=...
ADMIN_PASSWORD_HASH=...
GAS_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
GAS_SECRET_TOKEN=...
ALLOWED_ORIGIN=https://serawungrosospace.dev
```

**GAS Engine (`ScriptProperties` di Google Apps Script):**
- `GAS_SECRET_TOKEN` (sama dengan backend)
- `MASTER_SHEET_ID`
- `FOLDER_DOODLE_KESAN_ID`
- `FOLDER_DOODLE_TUJUAN_ID`
- `FOLDER_VOICE_AUDIO_ID`
- `FOLDER_KARTU_ANGGOTA_ID`
- `FOLDER_ARTIKEL_GDOCS_ID`
- `FOLDER_ARTIKEL_LIVERY_ID`
- `FOLDER_ARTIKEL_FOTO_ID`
- `ADMIN_NOTIFY_EMAIL` (Gmail Toporoso)
