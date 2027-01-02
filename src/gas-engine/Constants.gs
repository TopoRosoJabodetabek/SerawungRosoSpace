/**
 * Constants.gs — Konstanta Global, ID Referensi, Nama Folder, & Skema Master Sheets
 * Seluruh file .gs di Google Apps Script berbagi global scope yang sama.
 */

var DEFAULT_MASTER_SHEET_ID = '1b21BteQ4g6hZwMY8BWo0SfNomzgSsSxSVwHaHA_Cdbs';
var DEFAULT_ROOT_DRIVE_FOLDER_ID = '1882EqqJfcLGak43Swdsifz7ASPcEdQ9y';

var PROP_KEYS = {
  GAS_SECRET_TOKEN: 'GAS_SECRET_TOKEN',
  MASTER_SHEET_ID: 'MASTER_SHEET_ID',
  ROOT_DRIVE_FOLDER_ID: 'ROOT_DRIVE_FOLDER_ID',
  FOLDER_DOODLE_KESAN_ID: 'FOLDER_DOODLE_KESAN_ID',
  FOLDER_DOODLE_TUJUAN_ID: 'FOLDER_DOODLE_TUJUAN_ID',
  FOLDER_VOICE_AUDIO_ID: 'FOLDER_VOICE_AUDIO_ID',
  FOLDER_KARTU_ANGGOTA_ID: 'FOLDER_KARTU_ANGGOTA_ID',
  FOLDER_TEMPLATE_KARTU_ID: 'FOLDER_TEMPLATE_KARTU_ID',
  FOLDER_ARTIKEL_GDOCS_ID: 'FOLDER_ARTIKEL_GDOCS_ID',
  FOLDER_ARTIKEL_LIVERY_ID: 'FOLDER_ARTIKEL_LIVERY_ID',
  FOLDER_ARTIKEL_FOTO_ID: 'FOLDER_ARTIKEL_FOTO_ID',
  FOLDER_ROSOFUNDING_ID: 'FOLDER_ROSOFUNDING_ID',
  FOLDER_BACKUPS_ID: 'FOLDER_BACKUPS_ID',
  ADMIN_NOTIFY_EMAIL: 'ADMIN_NOTIFY_EMAIL'
};

var FOLDER_NAMES = {
  REGISTRASI_ROOT: '01_Registrasi_Media',
  DOODLE_KESAN: '01a_Doodle_Kesan_WebP',
  DOODLE_TUJUAN: '01b_Doodle_Tujuan_WebP',
  VOICE_AUDIO: '01c_Voice_Spiritual_Audio',
  KARTU_ANGGOTA: '01d_Kartu_Anggota_Export',
  TEMPLATE_KARTU: '01e_Template_Kartu_ID',
  ARTIKEL_ROOT: '02_Artikel_dan_Blog',
  ARTIKEL_GDOCS: '02a_GDocs_Artikel_Archive',
  ARTIKEL_LIVERY: '02b_Livery_Headers',
  ARTIKEL_FOTO: '02c_Foto_Konten_Artikel',
  ROSOFUNDING: '03_Rosofunding_Assets',
  BACKUPS: '04_System_Backups'
};

var SHEET_SCHEMAS = {
  Members: [
    'id',
    'nama_lengkap',
    'nama_panggilan',
    'avatar_seed',
    'usia',
    'asal_daerah',
    'koordinat_hud',
    'no_whatsapp',
    'email',
    'sosmed_ig',
    'sosmed_x',
    'sosmed_fb',
    'sosmed_threads',
    'web_karya',
    'sumber_kenal',
    'referal_oleh',
    'tahun_gabung',
    'kesan_html',
    'doodle_kesan_url',
    'perjalanan_spiritual_teks',
    'voice_audio_url',
    'voice_durasi_detik',
    'transkrip_audio',
    'doodle_tujuan_url',
    'doodle_tujuan_teks',
    'interest_tags_csv',
    'kategori_kegiatan',
    'nama_wadah',
    'tujuan_goals',
    'usaha_ig',
    'usaha_tokped',
    'usaha_shopee',
    'usaha_web',
    'usaha_alamat_toko',
    'qr_code_url',
    'kartu_anggota_url',
    'status_verifikasi',
    'created_at',
    'tanggal_lahir',
    'weton',
    'hero_tibo',
    'hero_archetype',
    'numerologi_core',
    'numerologi_surface',
    'relic_name',
    'fortune_avatar_url',
    'fortune_relic_url',
    'jenis_kelamin',
    'hero_nama',
    'hero_title',
    'hero_persona_deskripsi',
    'hero_kemampuan_utama',
    'hero_peran_rekomendasi',
    'core_archetype',
    'core_relic_title',
    'surface_character',
    'surface_manifestation',
    'relic_form',
    'relic_energy_type',
    'relic_evolution',
    'attr_leadership',
    'attr_empathy',
    'attr_creativity',
    'attr_strategy',
    'attr_resilience',
    'kekuatan_utama',
    'potensi_bayangan',
    'arah_pengembangan',
    'warna_palet',
    'simbol_persona',
    'hero_prompt',
    'jam_lahir',
    'hari_lahir_efektif',
    'swot_ringkasan'
  ],
  Articles: [
    'id',
    'slug',
    'judul',
    'ringkasan',
    'penulis',
    'tags_csv',
    'livery_url',
    'foto_1_url',
    'foto_2_url',
    'foto_3_url',
    'konten_html',
    'gdocs_id',
    'gdocs_url',
    'views_count',
    'status',
    'published_at',
    'updated_at'
  ],
  Visitor_Stats: [
    'tanggal',
    'page_views',
    'unique_visitors',
    'top_route',
    'updated_at'
  ],
  Admin_Config: [
    'config_key',
    'config_value',
    'description',
    'updated_at'
  ],
  Admin_Users: [
    'id',
    'username',
    'password',
    'nama_lengkap',
    'role',
    'status',
    'created_at'
  ],
  Role_Policies: [
    'role',
    'can_view_members',
    'can_publish_articles',
    'can_manage_roles',
    'can_view_rosofunding',
    'updated_at'
  ],
  Changelog: [
    'version',
    'tanggal',
    'modul',
    'perubahan',
    'oleh'
  ]
};

var DEFAULT_ADMIN_USERS = [
  ['USR-001', 'RosoAdmin', 'SirHyang99', 'Super Admin Toporoso', 'super_admin', 'active', '2026-12-07']
];

var DEFAULT_ROLE_POLICIES = [
  ['super_admin', 'true', 'true', 'true', 'true', '2026-12-07'],
  ['editor', 'true', 'true', 'false', 'false', '2026-12-07'],
  ['moderator', 'true', 'false', 'false', 'false', '2026-12-07'],
  ['bendahara', 'false', 'false', 'false', 'true', '2026-12-07']
];

var DEFAULT_CHANGELOG = [
  ['v0.1.0-plan', '2026-12-07', 'PLANNING', 'Inisiasi PRD, Feasibility Study, Blueprint, ERD, dan Folder Tree.', 'Antigravity'],
  ['v0.9.0-beta', '2026-12-07', 'MOD-01..08', 'Implementasi Backend Hono, GAS Engine, Frontend Next.js (Landing, Admin, Journey Roso, Doodle WebP, Voice 2m, Persona Card, Artikel GDocs, Rosofunding).', 'Antigravity'],
  ['v0.9.1-gas', '2026-12-07', 'GAS-ENGINE', 'Penambahan Constants.gs, setupDriveFolders(), setupAll(), auto-email kartu anggota, dan tab Changelog di GSheet.', 'Antigravity']
];

var DEFAULT_ADMIN_CONFIG = [
  ['site_title', 'Serawung Roso Space', 'Judul utama portal'],
  ['site_tagline', 'Ruang Unifikasi Para Pejalan Komunitas Serawung Indonesia / Toporoso', 'Tagline hero landing page'],
  ['rosofunding_url', 'https://rosofunding.toporoso-jabodetabek-hq.workers.dev/', 'URL tujuan tombol donasi Rosofunding'],
  ['Rosofunding_Dbase', 'https://docs.google.com/spreadsheets/d/1SI8ZrOj9gdY5qrhTohzu0kyFb6VO5k4c5KpTxhWV7YM/edit?gid=1740867194#gid=1740867194', 'URL Google Sheets Database Rosofunding'],
  ['GEMINI_API_KEY', '', 'API Key Gemini untuk transkripsi audio Bahasa Indonesia (isi di GSheet)'],
  ['admin_whatsapp', '6285772653454', 'Nomor WhatsApp Admin Serawung Roso untuk tombol Hubungi Admin'],
  ['admin_pin', '2026', 'PIN Keamanan untuk edit dan hapus artikel di CMS'],
  ['fortune_drive_folder_id', '161VsLRMB9YrZWphF8Dl8Iaaxu95ff4Jp', 'Folder ID Google Drive untuk aset WebP & JSON Fortune Avatars'],
  ['card_template_url', '', 'URL gambar template Kartu ID Membership KSI di Google Drive'],
  ['card_template_layout', '', 'Konstanta JSON posisi, ukuran (w/h/fontSize), jenis font, & warna variabel Kartu ID Membership'],
  ['maintenance_mode', 'false', 'Aktifkan mode maintenance (true/false)'],
  ['banner_announcement', 'Selamat datang di Serawung Roso Space — Mari bertumbuh dan berbagi rasa bersama.', 'Teks pengumuman top bar'],
  ['sumber_kenal_options', 'Instagram,Facebook,YouTube,WhatsApp,Teman dan Sanak Saudara,Referal / Diajak', 'Opsi dropdown sumber kenal'],
  ['kategori_kegiatan_options', 'Bisnis / Berwirausaha,Bekerja,Berkarya,Freelance,Artisan,Pelajar', 'Opsi dropdown kegiatan produktif'],
  ['interest_suggestions', 'Spiritualitas,Seni & Budaya,Kewirausahaan,Lingkungan,Literasi,Sosial Kemanusiaan,Teknologi', 'Saran tag untuk Interest Tagger']
];
