# 🏗️ Blueprint.md — Arsitektur & Status Sistem Serawung Roso Space (KSI)

> **Versi:** `v1.0.0-rc` (Production Live)  
> **Tanggal Update:** 2026-12-07  
> **Identitas Brand:** Komunitas Serawung Indonesia (KSI) — *Connect. Grow. Belong.*

---

## 1. Peta Infrastruktur Live

| Komponen | Platform | URL / Identifier |
| :--- | :--- | :--- |
| **Frontend Portal** | Cloudflare Pages (`Next.js 15` + `@cloudflare/next-on-pages`) | `https://s-roso-space.pages.dev` |
| **Backend API Gateway** | Cloudflare Workers (`Hono` + `TypeScript`) | `https://serawung-roso-backend.toporoso-jabodetabek-hq.workers.dev` |
| **Cache & Stats Store** | Cloudflare KV (`SERAWUNG_KV`) | `5087dbb5205b46519af4c8c198ce6380` |
| **AI Transcribe Engine** | Cloudflare Workers AI | `@cf/openai/whisper` |
| **Workspace Integrator** | Google Apps Script (`@9` + `Dashboard.html`) | `1sEWFYEq_33C0-MbeCZPRXF__edvVH5cvn77_2_4DVJsiTUkhctvW5OsG` |
| **Master Database** | Google Sheets (`6 Tabs`) | `1b21BteQ4g6hZwMY8BWo0SfNomzgSsSxSVwHaHA_Cdbs` |
| **Rosofunding Database** | Google Sheets (`Cashflow` & `Main_Journal`) | `1SI8ZrOj9gdY5qrhTohzu0kyFb6VO5k4c5KpTxhWV7YM` |
| **Drive Storage Root** | Google Drive (`Storage_Toporoso_Space`) | `1882EqqJfcLGak43Swdsifz7ASPcEdQ9y` |
| **GitHub Repository** | GitHub (`main` auto-deploy) | `https://github.com/TopoRosoJabodetabek/SerawungRosoSpace` |

---

## 2. Arsitektur Aliran Data

```mermaid
flowchart LR
    Browser["Browser (Desktop / Mobile-First, Light / Dark)"] -->|"HTTPS"| Pages["Cloudflare Pages (Next.js Edge)"]
    Pages -->|"REST + JWT"| Workers["Cloudflare Workers (Hono API)"]

    Workers <-->|"Cache 5m + Stats"| KV["Cloudflare KV (SERAWUNG_KV)"]
    Workers -->|"Audio Buffer"| AI["Workers AI (Whisper)"]
    Workers -->|"POST/GET + Secret"| GAS["GAS Engine Web App"]

    GAS -->|"CRUD 6 Tabs"| MasterDB["Master GSheet"]
    GAS -->|"Read KPI"| RosoDB["Rosofunding GSheet"]
    GAS -->|"WebP, Audio, GDocs"| Drive["Google Drive Storage"]
    GAS -->|"Auto-Welcome + PNG"| Gmail["Gmail Toporoso"]
```

---

## 3. Daftar Modul & Fitur Terpasang

1. **Design System KSI (`src/frontend/tailwind.config.ts`, `globals.css`)**:
   - Gradien resmi: `ksi-ocean`, `ksi-horizon`, `ksi-gold-grad`, `ksi-midnight`, `ksi-ambient`.
   - *Frosted Glassmorphism* (`backdrop-blur-lg`), animasi `framer-motion` (menghormati `prefers-reduced-motion`), Lenis smooth scroll, tombol **Light/Dark Mode**, dan tombol **Desktop/Mobile-First** preview di Navbar.
2. **Landing Page (`/`)**:
   - Hero *Primary Ocean Gradient*, tombol CTA **Jadi Sahabat Roso** & **Donasi Rosofunding**, highlight 3 artikel terbaru, dan **Visitor Stats Live**.
3. **Journey Roso (`/JoinSerawung`)**:
   - 12 langkah *Typeform Carousel* (`AnimatePresence`) dalam 3 Section.
   - Pilihan besar **Laki-laki / Perempuan** (3D PNG Vecteezy) + **Avataaars Studio** (`@dicebear/avataaars`) dengan **5 Skin Tone Picker** & auto-export **`.webp`** ke Google Drive.
   - **HUD Map Navigator** (39 wilayah Indonesia), **Rich Text Editor**, **Doodle Canvas** (default warna dasar **Krem** `#FFF9ED`, 5 pilihan warna dasar, export `.webp`), **Voice Recorder 2 Menit** dengan Waveform + AI Transcribe, **Interest Tagger**, dan **Kartu Anggota Digital** (QR Code Inquiry WA, Download PNG, Share WhatsApp, & Auto-Email lampiran PNG).
4. **Artikel & Blog (`/Artikel`, `/Artikel/[slug]`)**:
   - Filter `#Tag`, pencarian, galeri 3 foto, Livery header, tautan arsip **Google Docs**, dan **View Counter** otomatis.
5. **Rosofunding (`/Rosofunding`)**:
   - Animasi `DonationCharityIcon`, tombol menuju `https://rosofunding.toporoso-jabodetabek-hq.workers.dev/`, dan **3 Live KPI Cards** (*Jumlah Donasi*, *Saldo Kas Saat Ini*, *Jumlah Donatur*) langsung dari Google Sheets `Rosofunding_Dbase`.
6. **Admin Portal (`/Admin/login`, `/Admin/dashboard`)**:
   - Login Guard gradasi rata tengah terhubung ke `Admin_Users` Google Sheets.
   - **Tab Sahabat Roso**: Pencarian, transkrip suara, pemutar audio, & preview doodle.
   - **Tab CMS Artikel & GDocs**: WordPress-style CRUD (*Jumlah Artikel*, *Tayang*, *Di-Hide*, *Total Klik*, *Daftar Tag*, Edit, Toggle Tayang/Hide, Import 3 Artikel Dummy, Hapus, & Auto-Deploy Google Docs).
   - **Tab Role & Policy Manager**: Add/Update/Delete User, Add Role, dan Policy Matrix hak akses CRUD.
   - **Tab Monitor Rosofunding**: KPI & riwayat baris transaksi terbaru dari GSheet Rosofunding.
7. **GAS Diagnostic Back Panel (`Dashboard.html` pada URL `/exec`)**:
   - Login dengan akun `Admin_Users`, tes latency GAS → Workers/Pages, cek status 6 tab GSheet & Script Properties, serta catat backlog langsung ke tab `Changelog`.

---

## 4. Audit Bottleneck & Mitigasi

| Area | Potensi Bottleneck | Mitigasi Terpasang | Status |
| :--- | :--- | :--- | :---: |
| **Google Sheets Rate Limit** | Banyak pengunjung membaca Artikel / Rosofunding KPI bersamaan | Cache **Cloudflare KV** (`TTL 300s`) untuk `/api/articles` dan `/api/rosofunding/kpi`. | ✅ Aman |
| **Visitor Counter Latency** | Penulisan setiap page hit ke GSheet lambat | Hit dicatat di **Cloudflare KV** (<10ms) dan disinkronkan ke GSheet via `waitUntil` setiap kelipatan 10 hit. | ✅ Aman |
| **Email Pendaftar Typo / Kuota** | `MailApp.sendEmail` melempar error setelah data tersimpan | Dibungkus `try/catch` terpisah di `Code.gs` sehingga registrasi tetap sukses meski email gagal. | ✅ Aman |
| **Ukuran Payload Media** | Upload doodle, avatar, kartu, & audio sekaligus ke GAS | Gambar dikompres ke `.webp` (<150 KB), audio dibatasi 2 menit `Opus` (~480 KB). | ✅ Aman |
| **CORS Preview Cloudflare Pages** | Subdomain preview `https://<hash>.s-roso-space.pages.dev` terblokir | Regex dinamis di `src/backend/src/index.ts` mengizinkan `*.s-roso-space.pages.dev`. | ✅ Aman |
| **Env Var Frontend Terpotong** | `NEXT_PUBLIC_API_BASE_URL` salah ketik di dashboard | Guard validasi URL di `src/frontend/src/lib/api.ts` otomatis fallback ke URL Workers produksi. | ✅ Aman |
