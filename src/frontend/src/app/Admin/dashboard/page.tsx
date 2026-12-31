'use client';

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Hash,
  HeartHandshake,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Phone,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import {
  AdminConfigItem,
  AdminUserItem,
  API_BASE,
  ArticleItem,
  deleteAdminArticle,
  deleteAdminUser,
  FALLBACK_ARTICLES,
  fetchAdminArticles,
  fetchAdminConfig,
  fetchAdminMembers,
  fetchRolesData,
  fetchRosofundingSummary,
  MemberRecord,
  publishAdminArticle,
  RolePolicyItem,
  RosofundingSummary,
  saveAdminUser,
  saveRolePolicy,
  seedDummyArticles,
  toggleArticleStatus,
  uploadAdminCardTemplate,
  upsertAdminConfig,
  verifyAdminPin,
} from '@/lib/api';
import {
  ArticleEditorModal,
  convertFileToHighResWebp,
} from '@/components/admin/ArticleEditorModal';
import { swalConfirm, swalError, swalSuccess, swalToast, swalWarning } from '@/lib/swal';
import { MembersDirectoryTab } from '@/components/admin/MembersDirectoryTab';
import { CardLayoutEditor } from '@/components/admin/CardLayoutEditor';
import { CardTemplateLayout, DEFAULT_CARD_LAYOUT, mergeCardLayout } from '@/lib/cardLayout';

const TOKEN_KEY = 'serawung_admin_token';

function parseJwtRole(token: string): string {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return '';
    const json = JSON.parse(atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'))) as {
      role?: string;
    };
    return String(json.role || '').toLowerCase();
  } catch {
    return '';
  }
}

function resolveMediaThumb(rawUrl?: string): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('data:')) return rawUrl;
  const match = rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/) || rawUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `${API_BASE}/api/media/drive/${match[1]}`;
  }
  return rawUrl;
}

function isTrue(val: string | boolean | undefined): boolean {
  return val === true || String(val).toLowerCase() === 'true';
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'members' | 'cms' | 'roles' | 'rosofunding' | 'settings'>('members');

  // Data Sahabat Roso
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingMembers, setLoadingMembers] = useState(true);

  // CMS Artikel (WordPress-style)
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [articleFilter, setArticleFilter] = useState<'all' | 'published' | 'hidden'>('all');
  const [articleSearch, setArticleSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string>('');
  const [editingGdocsUrl, setEditingGdocsUrl] = useState<string>('');
  const [editingImages, setEditingImages] = useState<{
    livery?: string;
    fotos: [string, string, string];
  }>({ livery: '', fotos: ['', '', ''] });
  const [togglingArticleId, setTogglingArticleId] = useState<string | null>(null);
  const [judul, setJudul] = useState('');
  const [penulis, setPenulis] = useState('Admin Toporoso');
  const [ringkasan, setRingkasan] = useState('');
  const [tagsCsv, setTagsCsv] = useState('#SerawungRoso, #Toporoso');
  const [articleStatus, setArticleStatus] = useState<'published' | 'hidden'>('published');
  const [kontenHtml, setKontenHtml] = useState('');
  const [liveryB64, setLiveryB64] = useState('');
  const [fotosB64, setFotosB64] = useState<[string, string, string]>(['', '', '']);
  const [publishing, setPublishing] = useState(false);
  const [seedingDummy, setSeedingDummy] = useState(false);
  const [publishResult, setPublishResult] = useState<{ ok: boolean; msg: string; gdocsUrl?: string } | null>(null);

  // Role & Policy Manager
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [policies, setPolicies] = useState<RolePolicyItem[]>([]);
  const [newUser, setNewUser] = useState({ username: '', password: '', nama_lengkap: '', role: 'editor', status: 'active' });
  const [newRoleName, setNewRoleName] = useState('');
  const [roleMsg, setRoleMsg] = useState('');

  // Monitor Rosofunding
  const [rosoSummary, setRosoSummary] = useState<RosofundingSummary | null>(null);

  // Pengaturan Global (GSheet Admin_Config)
  const [adminWaInput, setAdminWaInput] = useState('6285772653454');
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [adminPinInput, setAdminPinInput] = useState('2026');
  const [cardTemplateUrl, setCardTemplateUrl] = useState('');
  const [cardLayout, setCardLayout] = useState<CardTemplateLayout>(DEFAULT_CARD_LAYOUT);
  const [uploadingTemplate, setUploadingTemplate] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState('');

  // Pop-up Editor + Verifikasi PIN Keamanan
  const [popupEditArticle, setPopupEditArticle] = useState<ArticleItem | null>(null);
  const [pinChallenge, setPinChallenge] = useState<{
    action: 'edit' | 'delete';
    article: ArticleItem;
  } | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) {
      router.replace('/Admin/login');
      return;
    }
    setToken(saved);
    setUserRole(parseJwtRole(saved));

    fetchAdminMembers(saved).then((res) => {
      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        router.replace('/Admin/login');
        return;
      }
      if (res.ok && res.data) {
        setMembers(res.data);
      }
      setLoadingMembers(false);
    });
  }, [router]);

  async function loadArticles(tk: string) {
    setLoadingArticles(true);
    const res = await fetchAdminArticles(tk);
    if (res.ok && Array.isArray(res.data)) {
      setArticles(res.data.length > 0 ? res.data : FALLBACK_ARTICLES);
    } else {
      setArticles(FALLBACK_ARTICLES);
    }
    setLoadingArticles(false);
  }

  async function loadRoles(tk: string) {
    const res = await fetchRolesData(tk);
    if (res.ok && res.data) {
      setUsers(res.data.users || []);
      setPolicies(res.data.policies || []);
    }
  }

  async function loadRosofunding(tk: string) {
    const res = await fetchRosofundingSummary(tk);
    if (res.ok && res.data) {
      setRosoSummary(res.data);
    }
  }

  async function loadConfig(tk: string) {
    setLoadingConfig(true);
    const items: AdminConfigItem[] = await fetchAdminConfig(tk);
    const waItem = items.find((i) => i.config_key === 'admin_whatsapp');
    const geminiItem = items.find((i) => i.config_key === 'GEMINI_API_KEY');
    const pinItem = items.find((i) => i.config_key === 'admin_pin');
    const tplItem = items.find((i) => i.config_key === 'card_template_url');
    const layoutItem = items.find((i) => i.config_key === 'card_template_layout');
    if (waItem?.config_value) setAdminWaInput(String(waItem.config_value));
    if (geminiItem?.config_value !== undefined) setGeminiKeyInput(String(geminiItem.config_value));
    if (pinItem?.config_value) setAdminPinInput(String(pinItem.config_value));
    if (tplItem?.config_value) setCardTemplateUrl(String(tplItem.config_value));
    if (layoutItem?.config_value) {
      try {
        setCardLayout(mergeCardLayout(JSON.parse(String(layoutItem.config_value))));
      } catch {
        setCardLayout(DEFAULT_CARD_LAYOUT);
      }
    }
    setLoadingConfig(false);
  }

  function switchTab(tab: 'members' | 'cms' | 'roles' | 'rosofunding' | 'settings') {
    setActiveTab(tab);
    if (tab === 'cms' && token) loadArticles(token);
    if (tab === 'roles' && token) loadRoles(token);
    if (tab === 'rosofunding' && token) loadRosofunding(token);
    if (tab === 'settings' && token) loadConfig(token);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    router.push('/Admin/login');
  }

  async function handleImagePick(e: ChangeEvent<HTMLInputElement>, target: 'livery' | 0 | 1 | 2) {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await convertFileToHighResWebp(file);
    if (target === 'livery') {
      setLiveryB64(b64);
    } else {
      setFotosB64((prev) => {
        const next: [string, string, string] = [...prev] as [string, string, string];
        next[target] = b64;
        return next;
      });
    }
  }

  function resetArticleForm() {
    setEditingId(null);
    setEditingSlug('');
    setEditingGdocsUrl('');
    setEditingImages({ livery: '', fotos: ['', '', ''] });
    setJudul('');
    setPenulis('Admin Toporoso');
    setRingkasan('');
    setTagsCsv('#SerawungRoso, #Toporoso');
    setArticleStatus('published');
    setKontenHtml('');
    setLiveryB64('');
    setFotosB64(['', '', '']);
  }

  function startEditArticle(art: ArticleItem) {
    setEditingId(art.id.startsWith('demo-') ? null : art.id);
    setEditingSlug(art.id.startsWith('demo-') ? '' : art.slug || '');
    setEditingGdocsUrl(art.gdocs_url || '');
    setEditingImages({
      livery: art.livery_url || '',
      fotos: [art.foto_1_url || '', art.foto_2_url || '', art.foto_3_url || ''],
    });
    setLiveryB64('');
    setFotosB64(['', '', '']);
    setJudul(art.judul);
    setPenulis(art.penulis || 'Admin Toporoso');
    setRingkasan(art.ringkasan || '');
    setTagsCsv(art.tags_csv || '');
    setArticleStatus(art.status === 'hidden' ? 'hidden' : 'published');
    setKontenHtml(art.konten_html || art.ringkasan || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handlePublishArticle(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setPublishing(true);
    setPublishResult(null);

    const slug = judul
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

    const res = await publishAdminArticle(token, {
      article: {
        id: editingId || undefined,
        slug: editingId && editingSlug ? editingSlug : `${slug}-${Date.now().toString(36)}`,
        judul,
        ringkasan,
        penulis,
        tags_csv: tagsCsv,
        status: articleStatus,
        konten_html: kontenHtml,
        gdocs_url: editingGdocsUrl || undefined,
      },
      livery_base64: liveryB64 || undefined,
      foto_1_base64: fotosB64[0] || undefined,
      foto_2_base64: fotosB64[1] || undefined,
      foto_3_base64: fotosB64[2] || undefined,
    });

    setPublishing(false);
    if (res.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      router.replace('/Admin/login');
      return;
    }

    if (res.ok && res.data) {
      const msg = editingId
        ? 'Artikel berhasil diperbarui & tersinkron ke Google Docs!'
        : 'Artikel berhasil tayang dan tersimpan ke Google Docs!';
      setPublishResult({
        ok: true,
        msg,
        gdocsUrl: res.data.gdocs_url,
      });
      resetArticleForm();
      loadArticles(token);
      await swalSuccess('Artikel Tersimpan', msg);
    } else {
      const msg = res.error || 'Gagal mempublikasikan artikel.';
      setPublishResult({
        ok: false,
        msg,
      });
      await swalError('Gagal Publikasi', msg);
    }
  }

  async function handleToggleArticle(art: ArticleItem) {
    if (!token || !isSuperAdmin) return;
    const nextStatus = art.status === 'hidden' ? 'published' : 'hidden';
    setTogglingArticleId(art.id);

    // Jika masih item dummy preview, simpan ke Google Sheets sekaligus set statusnya
    if (art.id.startsWith('demo-')) {
      const res = await publishAdminArticle(token, {
        article: {
          slug: art.slug,
          judul: art.judul,
          ringkasan: art.ringkasan,
          penulis: art.penulis,
          tags_csv: art.tags_csv,
          status: nextStatus,
          konten_html: art.konten_html || art.ringkasan,
        },
      });
      setTogglingArticleId(null);
      if (res.ok) {
        const msg = `"${art.judul}" disimpan ke GSheet dengan status ${nextStatus === 'published' ? 'LIVE Publish' : 'Hide / Unpublish'}.`;
        setPublishResult({ ok: true, msg });
        loadArticles(token);
        await swalToast('success', msg);
      } else {
        const msg = res.error || 'Gagal menyimpan status artikel.';
        setPublishResult({ ok: false, msg });
        await swalError('Gagal Mengubah Status', msg);
      }
      return;
    }

    const res = await toggleArticleStatus(token, art.id, nextStatus);
    setTogglingArticleId(null);
    if (res.ok) {
      setArticles((prev) =>
        prev.map((item) => (item.id === art.id ? { ...item, status: nextStatus } : item))
      );
      const msg = `Status "${art.judul}" diubah menjadi ${nextStatus === 'published' ? 'LIVE Publish' : 'Hide / Unpublish'}.`;
      setPublishResult({ ok: true, msg });
      await swalToast('success', msg);
    } else {
      const msg = res.error || 'Gagal mengubah status artikel.';
      setPublishResult({ ok: false, msg });
      await swalError('Gagal Mengubah Status', msg);
    }
  }

  async function handleDeleteArticle(art: ArticleItem) {
    if (!token || !isSuperAdmin) return;
    if (art.id.startsWith('demo-')) {
      setArticles((prev) => prev.filter((item) => item.id !== art.id));
      const msg = `Artikel preview "${art.judul}" dihapus dari daftar.`;
      setPublishResult({ ok: true, msg });
      await swalToast('success', msg);
      return;
    }
    const res = await deleteAdminArticle(token, art.id);
    if (res.ok) {
      if (editingId === art.id) resetArticleForm();
      const msg = `Artikel "${art.judul}" berhasil dihapus.`;
      setPublishResult({ ok: true, msg });
      loadArticles(token);
      await swalSuccess('Artikel Dihapus', msg);
    } else {
      const msg = res.error || 'Gagal menghapus artikel.';
      setPublishResult({ ok: false, msg });
      await swalError('Gagal Menghapus', msg);
    }
  }

  function requestPinForArticle(action: 'edit' | 'delete', article: ArticleItem) {
    setPinInput('');
    setPinError('');
    setPinChallenge({ action, article });
  }

  async function handlePinSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token || !pinChallenge) return;
    setVerifyingPin(true);
    setPinError('');
    const res = await verifyAdminPin(token, pinInput);
    setVerifyingPin(false);
    if (!res.ok) {
      const msg = res.error || 'PIN salah.';
      setPinError(msg);
      await swalError('Verifikasi PIN Gagal', msg);
      return;
    }
    const target = pinChallenge;
    setPinChallenge(null);
    setPinInput('');
    if (target.action === 'edit') {
      setPopupEditArticle(target.article);
    } else {
      await handleDeleteArticle(target.article);
    }
  }

  async function handleSeedDummy() {
    if (!token) return;
    setSeedingDummy(true);
    const res = await seedDummyArticles(token);
    setSeedingDummy(false);
    if (res.ok) {
      const msg = '3 Artikel Dummy berhasil diimpor ke Google Sheets & dibuatkan Google Docs!';
      setPublishResult({ ok: true, msg });
      loadArticles(token);
      await swalSuccess('Import Berhasil', msg);
    }
  }

  async function handleAddUser(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setRoleMsg('Menyimpan user...');
    const res = await saveAdminUser(token, newUser);
    if (res.ok) {
      setNewUser({ username: '', password: '', nama_lengkap: '', role: 'editor', status: 'active' });
      const msg = 'User berhasil disimpan ke Google Sheets.';
      setRoleMsg(msg);
      loadRoles(token);
      await swalSuccess('User Disimpan', msg);
    } else {
      const msg = res.error || 'Gagal menyimpan user.';
      setRoleMsg(msg);
      await swalError('Gagal Menyimpan User', msg);
    }
  }

  async function handleDeleteUser(id: string) {
    if (!token) return;
    const confirmed = await swalConfirm({
      title: 'Hapus User Admin?',
      text: 'Akun admin ini akan dihapus dari Google Sheets.',
      confirmText: 'Ya, Hapus',
      danger: true,
    });
    if (!confirmed) return;
    const res = await deleteAdminUser(token, id);
    if (res.ok) {
      loadRoles(token);
      await swalToast('success', 'User admin berhasil dihapus.');
    }
  }

  async function handleTogglePolicy(pol: RolePolicyItem, field: keyof RolePolicyItem) {
    if (!token) return;
    const updated: RolePolicyItem = {
      ...pol,
      [field]: !isTrue(pol[field] as string | boolean),
    };
    await saveRolePolicy(token, updated);
    loadRoles(token);
  }

  async function handleAddRole(e: FormEvent) {
    e.preventDefault();
    if (!token || !newRoleName.trim()) return;
    await saveRolePolicy(token, {
      role: newRoleName.trim().toLowerCase(),
      can_view_members: true,
      can_publish_articles: false,
      can_manage_roles: false,
      can_view_rosofunding: false,
    });
    setNewRoleName('');
    loadRoles(token);
  }

  const filteredMembers = members.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      (m.nama_lengkap || '').toLowerCase().includes(q) ||
      (m.asal_daerah || '').toLowerCase().includes(q) ||
      (m.kategori_kegiatan || '').toLowerCase().includes(q)
    );
  });

  // Statistik CMS Artikel
  const articleStats = useMemo(() => {
    let published = 0;
    let hidden = 0;
    let totalViews = 0;
    const tagCount: Record<string, number> = {};

    articles.forEach((a) => {
      if (a.status === 'hidden') hidden++;
      else published++;
      totalViews += Number(a.views_count || 0);
      (a.tags_csv || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => {
          const clean = t.startsWith('#') ? t : `#${t}`;
          tagCount[clean] = (tagCount[clean] || 0) + 1;
        });
    });

    return { total: articles.length, published, hidden, totalViews, tagCount };
  }, [articles]);

  const isSuperAdmin = userRole === 'super_admin' || userRole === 'superadmin';

  const filteredArticles = useMemo(() => {
    const q = articleSearch.toLowerCase();
    return articles.filter((a) => {
      const st = a.status === 'hidden' ? 'hidden' : 'published';
      const matchFilter = articleFilter === 'all' || st === articleFilter;
      const matchSearch =
        !q ||
        a.judul.toLowerCase().includes(q) ||
        (a.penulis || '').toLowerCase().includes(q) ||
        (a.tags_csv || '').toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
  }, [articles, articleFilter, articleSearch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ksi-navy dark:text-white sm:text-3xl">
            Dashboard Admin KSI
          </h1>
          <p className="mt-1 text-sm text-ksi-slate dark:text-slate-300">
            Kelola Sahabat Roso, CMS Artikel + Google Docs, Role &amp; Policy, serta Monitor Rosofunding.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="mb-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => switchTab('members')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            activeTab === 'members'
              ? 'ksi-btn-ocean dark:bg-ksi-gold-grad dark:text-ksi-deep'
              : 'ksi-card text-ksi-charcoal hover:bg-ksi-softBlue dark:text-slate-200'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Sahabat Roso ({members.length})</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('cms')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            activeTab === 'cms'
              ? 'ksi-btn-ocean dark:bg-ksi-gold-grad dark:text-ksi-deep'
              : 'ksi-card text-ksi-charcoal hover:bg-ksi-softBlue dark:text-slate-200'
          }`}
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>CMS Artikel &amp; GDocs</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('roles')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            activeTab === 'roles'
              ? 'ksi-btn-ocean dark:bg-ksi-gold-grad dark:text-ksi-deep'
              : 'ksi-card text-ksi-charcoal hover:bg-ksi-softBlue dark:text-slate-200'
          }`}
        >
          <Shield className="h-4 w-4" aria-hidden="true" />
          <span>Role &amp; Policy Manager</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('rosofunding')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            activeTab === 'rosofunding'
              ? 'ksi-btn-gold'
              : 'ksi-card text-ksi-charcoal hover:bg-ksi-softGold/40 dark:text-slate-200'
          }`}
        >
          <HeartHandshake className="h-4 w-4" aria-hidden="true" />
          <span>Monitor Rosofunding</span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('settings')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
            activeTab === 'settings'
              ? 'ksi-btn-ocean dark:bg-ksi-gold-grad dark:text-ksi-deep'
              : 'ksi-card text-ksi-charcoal hover:bg-ksi-softBlue dark:text-slate-200'
          }`}
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          <span>Pengaturan</span>
        </button>
      </div>

      {/* TAB 1: Sahabat Roso */}
      {activeTab === 'members' && (
        <MembersDirectoryTab
          members={members}
          loading={loadingMembers}
          token={token}
          isSuperAdmin={userRole === 'super_admin' || userRole === 'superadmin'}
          onMemberTranscriptUpdated={(memberId, newTranscript) => {
            setMembers((prev) =>
              prev.map((item) =>
                item.id === memberId ? { ...item, transkrip_audio: newTranscript } : item
              )
            );
          }}
          onMemberSaved={(savedMember) => {
            setMembers((prev) => {
              const exists = prev.some((m) => m.id === savedMember.id);
              return exists
                ? prev.map((m) => (m.id === savedMember.id ? { ...m, ...savedMember } : m))
                : [savedMember, ...prev];
            });
          }}
          onMemberDeleted={(memberId) => {
            setMembers((prev) => prev.filter((m) => m.id !== memberId));
          }}
        />
      )}

      {/* TAB 2: CMS Content WordPress-Style */}
      {activeTab === 'cms' && (
        <div className="space-y-6">
          {/* 4 KPI Monitor Artikel + Daftar Tag */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="ksi-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-ksi-slate dark:text-slate-300">
                <FileText className="h-4 w-4 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                <span>Jumlah Artikel</span>
              </div>
              <p className="mt-2 font-heading text-2xl font-extrabold text-ksi-navy dark:text-white">
                {articleStats.total}
              </p>
            </div>

            <div className="ksi-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-ksi-teal dark:text-emerald-300">
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Artikel Tayang</span>
              </div>
              <p className="mt-2 font-heading text-2xl font-extrabold text-ksi-teal dark:text-emerald-300">
                {articleStats.published}
              </p>
            </div>

            <div className="ksi-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-ksi-gold">
                <EyeOff className="h-4 w-4" aria-hidden="true" />
                <span>Artikel Di-Hide</span>
              </div>
              <p className="mt-2 font-heading text-2xl font-extrabold text-amber-600 dark:text-ksi-gold">
                {articleStats.hidden}
              </p>
            </div>

            <div className="ksi-card p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-ksi-royal dark:text-sky-300">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                <span>Total Klik / Views</span>
              </div>
              <p className="mt-2 font-heading text-2xl font-extrabold text-ksi-navy dark:text-white">
                {articleStats.totalViews.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          {/* Daftar Tag */}
          <div className="ksi-soft-section p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ksi-navy dark:text-ksi-gold">
              <Hash className="h-4 w-4" aria-hidden="true" />
              <span>Daftar Tag Aktif ({Object.keys(articleStats.tagCount).length})</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(articleStats.tagCount).map(([tag, count]) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ksi-navy shadow-sm dark:bg-ksi-deep/80 dark:text-ksi-gold"
                >
                  <span>{tag}</span>
                  <span className="rounded-full bg-ksi-softGold px-1.5 py-0.5 text-[10px] text-ksi-deep">
                    {count}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Form Create / Edit Artikel (Khusus Superadmin) */}
          {isSuperAdmin ? (
          <section className="ksi-card p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                <h2 className="font-heading text-lg font-bold text-ksi-navy dark:text-white">
                  {editingId ? 'Edit Artikel (Auto-Sync Google Docs)' : 'Buat Artikel Baru (Auto-Tayang & Deploy Google Docs)'}
                </h2>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetArticleForm}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ksi-slate hover:bg-slate-100 dark:border-white/15 dark:text-slate-300"
                >
                  Batal Edit (Buat Baru)
                </button>
              )}
            </div>

            {publishResult && (
              <div
                role="status"
                className={`mb-5 rounded-xl border p-4 text-sm ${
                  publishResult.ok
                    ? 'border-ksi-teal/30 bg-ksi-teal/10 text-ksi-teal dark:text-emerald-200'
                    : 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200'
                }`}
              >
                <p>{publishResult.msg}</p>
                {publishResult.gdocsUrl && (
                  <a
                    href={publishResult.gdocsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 font-semibold underline"
                  >
                    <span>Buka File Google Docs</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            <form onSubmit={handlePublishArticle} className="space-y-5">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                    Judul Artikel
                  </label>
                  <input
                    type="text"
                    required
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    placeholder="Contoh: Gathering Serawung Roso Nusantara"
                    className="ksi-input"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                    Status Tayang
                  </span>
                  <div className="flex h-[42px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 dark:border-white/15 dark:bg-ksi-deep/80">
                    <span
                      className={`text-xs font-bold ${
                        articleStatus === 'published'
                          ? 'text-ksi-teal dark:text-emerald-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {articleStatus === 'published' ? 'LIVE Publish' : 'Hide / Unpublish'}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={articleStatus === 'published'}
                      onClick={() =>
                        setArticleStatus((prev) => (prev === 'published' ? 'hidden' : 'published'))
                      }
                      aria-label="Toggle Status Tayang Artikel"
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 ${
                        articleStatus === 'published'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-sm shadow-emerald-500/40'
                          : 'bg-slate-300 dark:bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                          articleStatus === 'published' ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                    Nama Penulis
                  </label>
                  <input
                    type="text"
                    required
                    value={penulis}
                    onChange={(e) => setPenulis(e.target.value)}
                    className="ksi-input"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                    Tagging (#) — pisahkan koma
                  </label>
                  <input
                    type="text"
                    value={tagsCsv}
                    onChange={(e) => setTagsCsv(e.target.value)}
                    placeholder="#SerawungRoso, #Toporoso"
                    className="ksi-input"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                    Ringkasan Singkat
                  </label>
                  <input
                    type="text"
                    required
                    value={ringkasan}
                    onChange={(e) => setRingkasan(e.target.value)}
                    placeholder="1-2 kalimat ringkasan"
                    className="ksi-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ksi-charcoal dark:text-slate-300">
                  Isi Artikel
                </label>
                <textarea
                  required
                  rows={6}
                  value={kontenHtml}
                  onChange={(e) => setKontenHtml(e.target.value)}
                  placeholder="Tuliskan isi artikel lengkap di sini..."
                  className="ksi-input"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-ksi-navy/30 bg-ksi-ivory p-4 text-center hover:bg-ksi-softGold/40 dark:border-white/25 dark:bg-white/5">
                  {(liveryB64 || editingImages.livery) ? (
                    <img
                      src={resolveMediaThumb(liveryB64 || editingImages.livery)}
                      alt="Preview Livery"
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-full rounded-lg object-cover shadow-sm"
                    />
                  ) : (
                    <ImagePlus className="h-6 w-6 text-ksi-gold" aria-hidden="true" />
                  )}
                  <span className="mt-2 text-xs font-semibold text-ksi-navy dark:text-slate-200">
                    {liveryB64
                      ? 'Livery Baru Terpilih ✓'
                      : editingImages.livery
                        ? 'Ganti Header / Livery'
                        : 'Upload Header / Livery'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImagePick(e, 'livery')}
                  />
                </label>

                {[0, 1, 2].map((idx) => {
                  const previewSrc = fotosB64[idx] || editingImages.fotos[idx];
                  return (
                    <label
                      key={idx}
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-ksi-navy/30 bg-ksi-softBlue/50 p-4 text-center hover:bg-ksi-softBlue dark:border-white/25 dark:bg-white/5"
                    >
                      {previewSrc ? (
                        <img
                          src={resolveMediaThumb(previewSrc)}
                          alt={`Preview Foto ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="h-16 w-full rounded-lg object-cover shadow-sm"
                        />
                      ) : (
                        <ImagePlus className="h-6 w-6 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                      )}
                      <span className="mt-2 text-xs font-semibold text-ksi-navy dark:text-slate-200">
                        {fotosB64[idx]
                          ? `Foto ${idx + 1} Baru Terpilih ✓`
                          : editingImages.fotos[idx]
                            ? `Ganti Foto ${idx + 1}`
                            : `Upload Foto ${idx + 1}`}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImagePick(e, idx as 0 | 1 | 2)}
                      />
                    </label>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={publishing}
                className="ksi-btn-ocean inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60 dark:bg-ksi-gold-grad dark:text-ksi-deep"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {publishing
                    ? 'Menyimpan & Deploy Google Docs...'
                    : editingId
                      ? 'Simpan Perubahan Artikel'
                      : 'Publish & Deploy Google Docs'}
                </span>
              </button>
            </form>
          </section>
          ) : (
            <div className="ksi-soft-section border border-amber-300/60 px-5 py-4 text-xs font-semibold text-amber-800 dark:border-ksi-gold/30 dark:text-ksi-gold">
              Mode Baca: Fitur tambah, edit berita/gambar, switch publikasi/hide, dan hapus artikel hanya tersedia untuk role <strong>Superadmin</strong>.
            </div>
          )}

          {/* Tabel CRUD Daftar Artikel */}
          <section className="ksi-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-ksi-navy dark:text-white">
                  Daftar Artikel ({filteredArticles.length})
                </h2>
                <p className="text-xs text-ksi-slate dark:text-slate-300">
                  Kelola status tayang/hide, edit, lihat arsip Google Docs, atau hapus artikel.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={handleSeedDummy}
                    disabled={seedingDummy}
                    className="ksi-btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{seedingDummy ? 'Mengimpor...' : 'Import 3 Artikel Dummy ke GSheet & GDocs'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {(['all', 'published', 'hidden'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setArticleFilter(f)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      articleFilter === f
                        ? 'bg-ksi-navy text-white dark:bg-ksi-gold dark:text-ksi-deep'
                        : 'bg-ksi-softBlue/60 text-ksi-charcoal dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {f === 'all' ? 'Semua' : f === 'published' ? 'Tayang' : 'Di-Hide'}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ksi-slate"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder="Cari artikel / tag..."
                  className="ksi-input py-1.5 pl-8 text-xs"
                />
              </div>
            </div>

            {loadingArticles ? (
              <p className="py-6 text-center text-sm text-ksi-slate">Memuat daftar artikel...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-ksi-slate dark:border-white/10">
                      <th className="py-2.5 pr-3">Judul &amp; Tag</th>
                      <th className="py-2.5 pr-3">Penulis</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 pr-3 text-center">Klik</th>
                      <th className="py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredArticles.map((art) => {
                      const isDemo = art.id.startsWith('demo-');
                      const isHidden = art.status === 'hidden';
                      return (
                        <tr key={art.id} className="border-b border-slate-100 dark:border-white/5">
                          <td className="py-3 pr-3">
                            <p className="font-bold text-ksi-navy dark:text-white">{art.judul}</p>
                            <p className="mt-0.5 text-[11px] text-ksi-slate dark:text-slate-400">
                              {art.tags_csv}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-xs">{art.penulis || 'Admin Toporoso'}</td>
                          <td className="py-3 pr-3">
                            {isSuperAdmin ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={!isHidden}
                                  disabled={togglingArticleId === art.id}
                                  onClick={() => handleToggleArticle(art)}
                                  title={isHidden ? 'Klik untuk LIVE Publish' : 'Klik untuk Hide / Unpublish'}
                                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 disabled:opacity-50 ${
                                    !isHidden
                                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-sm shadow-emerald-500/40'
                                      : 'bg-slate-300 dark:bg-white/20'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                                      !isHidden ? 'translate-x-5' : 'translate-x-0'
                                    }`}
                                  />
                                </button>
                                <span
                                  className={`text-[11px] font-bold whitespace-nowrap ${
                                    isHidden
                                      ? 'text-amber-700 dark:text-amber-300'
                                      : 'text-ksi-teal dark:text-emerald-300'
                                  }`}
                                >
                                  {togglingArticleId === art.id
                                    ? 'Proses...'
                                    : isHidden
                                      ? 'Hide / Unpublish'
                                      : 'LIVE Publish'}
                                </span>
                              </div>
                            ) : (
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  isDemo
                                    ? 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                                    : isHidden
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                      : 'bg-ksi-teal/15 text-ksi-teal dark:bg-emerald-500/20 dark:text-emerald-300'
                                }`}
                              >
                                {isDemo ? 'Dummy Preview' : isHidden ? 'Hide / Unpublish' : 'LIVE Publish'}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-3 text-center font-mono text-xs font-bold">
                            {Number(art.views_count || 0)}
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              {isSuperAdmin && (
                                <button
                                  type="button"
                                  onClick={() => requestPinForArticle('edit', art)}
                                  title="Edit Artikel & Live Preview (Wajib PIN)"
                                  className="inline-flex items-center gap-1 rounded-lg bg-ksi-softBlue px-2.5 py-1 text-xs font-semibold text-ksi-navy hover:bg-ksi-softBlue/80 dark:bg-white/10 dark:text-white"
                                >
                                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                              )}

                              {!isDemo && art.gdocs_url && (
                                <a
                                  href={art.gdocs_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-ksi-royal hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-sky-300"
                                >
                                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>GDocs</span>
                                </a>
                              )}

                              {isSuperAdmin && (
                                <button
                                  type="button"
                                  onClick={() => requestPinForArticle('delete', art)}
                                  title="Hapus Artikel (Wajib PIN)"
                                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-200"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Hapus</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: Role & Policy Manager */}
      {activeTab === 'roles' && (
        <div className="space-y-6">
          {roleMsg && (
            <div className="rounded-xl border border-ksi-gold/40 bg-ksi-ivory px-4 py-3 text-sm font-medium text-ksi-navy dark:bg-ksi-navy/70 dark:text-ksi-gold">
              {roleMsg}
            </div>
          )}

          <section className="ksi-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-ksi-navy dark:text-white">
                Add / Update User Admin
              </h2>
            </div>

            <form onSubmit={handleAddUser} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                required
                placeholder="Username"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                className="ksi-input"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="ksi-input"
              />
              <input
                type="text"
                required
                placeholder="Nama Lengkap"
                value={newUser.nama_lengkap}
                onChange={(e) => setNewUser({ ...newUser, nama_lengkap: e.target.value })}
                className="ksi-input"
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="ksi-input"
              >
                {(policies.length > 0 ? policies.map((p) => p.role) : ['super_admin', 'editor', 'moderator', 'bendahara']).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="ksi-btn-ocean inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-bold dark:bg-ksi-gold-grad dark:text-ksi-deep"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Simpan User</span>
              </button>
            </form>

            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-ksi-slate dark:border-white/10">
                    <th className="py-2">ID</th>
                    <th className="py-2">Username</th>
                    <th className="py-2">Nama</th>
                    <th className="py-2">Role</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100 dark:border-white/5">
                      <td className="py-2.5 font-mono text-xs">{u.id}</td>
                      <td className="py-2.5 font-semibold text-ksi-navy dark:text-white">{u.username}</td>
                      <td className="py-2.5">{u.nama_lengkap}</td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-ksi-softGold px-2.5 py-0.5 text-xs font-bold text-ksi-navy dark:bg-ksi-gold/20 dark:text-ksi-gold">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 text-xs">{u.status}</td>
                      <td className="py-2.5 text-right">
                        {u.id !== 'USR-001' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="ksi-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-heading text-lg font-bold text-ksi-navy dark:text-white">
                Policy &amp; Hak Akses Per Role
              </h2>
              <form onSubmit={handleAddRole} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nama role baru (mis. humas)"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="ksi-input py-2"
                />
                <button
                  type="submit"
                  className="ksi-btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Role</span>
                </button>
              </form>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-ksi-slate dark:border-white/10">
                    <th className="py-2">Role</th>
                    <th className="py-2 text-center">Lihat Sahabat Roso</th>
                    <th className="py-2 text-center">Publish Artikel</th>
                    <th className="py-2 text-center">Kelola Role &amp; User</th>
                    <th className="py-2 text-center">Monitor Rosofunding</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.map((pol) => (
                    <tr key={pol.role} className="border-b border-slate-100 dark:border-white/5">
                      <td className="py-3 font-bold text-ksi-navy dark:text-ksi-gold">{pol.role}</td>
                      {(['can_view_members', 'can_publish_articles', 'can_manage_roles', 'can_view_rosofunding'] as const).map((field) => (
                        <td key={field} className="py-3 text-center">
                          <input
                            type="checkbox"
                            checked={isTrue(pol[field])}
                            onChange={() => handleTogglePolicy(pol, field)}
                            className="h-4 w-4 accent-ksi-navy cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Monitor Rosofunding */}
      {activeTab === 'rosofunding' && (
        <section className="ksi-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-ksi-navy dark:text-white">
                Monitor Rosofunding Toporoso
              </h2>
              <p className="text-xs text-ksi-slate dark:text-slate-300">
                Terhubung ke Google Sheets Rosofunding via GAS Engine.
              </p>
            </div>
            <a
              href="https://rosofunding.toporoso-jabodetabek-hq.workers.dev/"
              target="_blank"
              rel="noreferrer"
              className="ksi-btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs"
            >
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              <span>Buka App Rosofunding</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {!rosoSummary ? (
            <p className="py-6 text-sm text-ksi-slate dark:text-slate-300">Memuat data Rosofunding...</p>
          ) : !rosoSummary.connected ? (
            <div className="ksi-soft-section p-5 space-y-2 text-sm">
              <p className="font-bold text-ksi-navy dark:text-ksi-gold">
                Siap Dihubungkan ke Google Sheets Rosofunding!
              </p>
              <p className="text-xs text-ksi-charcoal dark:text-slate-300">
                Tambahkan property <code>ROSOFUNDING_SHEET_ID</code> berisi ID Google Sheets Rosofunding di{' '}
                <strong>Apps Script → Project Settings → Script Properties</strong>, maka saldo &amp; data transaksi terbaru langsung tampil otomatis di panel ini.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="ksi-soft-section p-4">
                  <p className="text-xs text-ksi-slate dark:text-slate-300">Jumlah Donasi</p>
                  <p className="mt-1 font-heading text-xl font-bold text-ksi-navy dark:text-white">
                    Rp {Number(rosoSummary.totalDonasi || 0).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="ksi-soft-section bg-ksi-ivory p-4">
                  <p className="text-xs text-ksi-goldDeep dark:text-ksi-gold">Saldo Kas Saat Ini</p>
                  <p className="mt-1 font-heading text-xl font-bold text-ksi-navy dark:text-ksi-gold">
                    Rp {Number(rosoSummary.saldoKas || 0).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="ksi-soft-section p-4">
                  <p className="text-xs text-ksi-slate dark:text-slate-300">Jumlah Donatur</p>
                  <p className="mt-1 font-heading text-xl font-bold text-ksi-teal dark:text-emerald-300">
                    {rosoSummary.jumlahDonatur || 0} Orang
                  </p>
                </div>
              </div>

              {rosoSummary.recentRows && rosoSummary.recentRows.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-ksi-slate dark:border-white/10">
                        {Object.keys(rosoSummary.recentRows[0]).map((col) => (
                          <th key={col} className="py-2 pr-4 uppercase">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rosoSummary.recentRows.map((row, i) => (
                        <tr key={i} className="border-b border-slate-100 dark:border-white/5">
                          {Object.values(row).map((val, j) => (
                            <td key={j} className="py-2 pr-4">{String(val)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Pengaturan Global (GSheet Admin_Config) */}
      {activeTab === 'settings' && (
        <section className="ksi-card p-6 space-y-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-ksi-navy dark:text-white">
              Pengaturan Variabel Google Sheets (Admin_Config)
            </h2>
            <p className="text-xs text-ksi-slate dark:text-slate-300">
              Seluruh variabel ini disimpan langsung ke tab <code>Admin_Config</code> di Google Sheets tanpa hardcode di kode aplikasi.
            </p>
          </div>

          {configMsg && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              {configMsg}
            </div>
          )}

          {loadingConfig ? (
            <p className="text-sm text-ksi-slate dark:text-slate-300">Memuat variabel dari Google Sheets...</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="ksi-soft-section p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <h3 className="font-heading text-sm font-bold text-ksi-navy dark:text-white">
                    Nomor WhatsApp Admin Serawung Roso
                  </h3>
                </div>
                <p className="text-xs text-ksi-slate dark:text-slate-300">
                  Digunakan oleh tombol <strong>Hubungi Admin Serawung Roso</strong>. Masukkan format internasional (misal: <code>6285772653454</code>).
                </p>
                <input
                  type="text"
                  value={adminWaInput}
                  onChange={(e) => setAdminWaInput(e.target.value)}
                  placeholder="6285772653454"
                  className="ksi-input"
                />
                <p className="text-[11px] text-ksi-slate dark:text-slate-400">
                  Preview link: <code>https://wa.me/{adminWaInput.replace(/\D/g, '') || '6285772653454'}</code>
                </p>
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={async () => {
                    const cleanDigits = adminWaInput.replace(/\D/g, '');
                    const normalized = cleanDigits.startsWith('0')
                      ? `62${cleanDigits.slice(1)}`
                      : cleanDigits;
                    if (!normalized) {
                      const msg = 'Nomor WhatsApp Admin tidak boleh kosong.';
                      setConfigMsg(msg);
                      await swalWarning('Input Tidak Valid', msg);
                      return;
                    }
                    setSavingConfig(true);
                    setConfigMsg('');
                    const res = await upsertAdminConfig(token, {
                      config_key: 'admin_whatsapp',
                      config_value: normalized,
                      description: 'Nomor WhatsApp Admin Serawung Roso untuk tombol Hubungi Admin',
                    });
                    setSavingConfig(false);
                    if (res.ok) {
                      setAdminWaInput(normalized);
                      const msg = 'Nomor WhatsApp Admin berhasil disimpan ke Google Sheets!';
                      setConfigMsg(msg);
                      await swalSuccess('Tersimpan', msg);
                    } else {
                      const msg = res.error || 'Gagal menyimpan nomor WhatsApp Admin.';
                      setConfigMsg(msg);
                      await swalError('Gagal Menyimpan', msg);
                    }
                  }}
                  className="ksi-btn-ocean inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{savingConfig ? 'Menyimpan...' : 'Simpan Nomor Admin'}</span>
                </button>
              </div>

              <div className="ksi-soft-section p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-ksi-goldDeep dark:text-ksi-gold" aria-hidden="true" />
                  <h3 className="font-heading text-sm font-bold text-ksi-navy dark:text-white">
                    API Key Gemini (Transkripsi Audio)
                  </h3>
                </div>
                <p className="text-xs text-ksi-slate dark:text-slate-300">
                  Kunci API Gemini yang tersimpan di tab <code>Admin_Config</code> untuk transkripsi rekaman suara Sahabat Roso.
                </p>
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder="AIza... / AQ..."
                  className="ksi-input"
                />
                <button
                  type="button"
                  disabled={savingConfig}
                  onClick={async () => {
                    setSavingConfig(true);
                    setConfigMsg('');
                    const res = await upsertAdminConfig(token, {
                      config_key: 'GEMINI_API_KEY',
                      config_value: geminiKeyInput.trim(),
                      description: 'API Key Gemini untuk transkripsi audio Bahasa Indonesia (isi di GSheet)',
                    });
                    setSavingConfig(false);
                    const msg = res.ok
                      ? 'GEMINI_API_KEY berhasil diperbarui di Google Sheets!'
                      : res.error || 'Gagal menyimpan GEMINI_API_KEY.';
                    setConfigMsg(msg);
                    if (res.ok) await swalSuccess('Tersimpan', msg);
                    else await swalError('Gagal Menyimpan', msg);
                  }}
                  className="ksi-btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{savingConfig ? 'Menyimpan...' : 'Simpan API Key'}</span>
                </button>
              </div>

              <div className="ksi-soft-section p-5 space-y-3 md:col-span-2">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                  <h3 className="font-heading text-sm font-bold text-ksi-navy dark:text-white">
                    PIN Keamanan Edit &amp; Hapus Artikel CMS
                  </h3>
                </div>
                <p className="text-xs text-ksi-slate dark:text-slate-300">
                  Wajib dimasukkan Superadmin sebelum membuka Pop-up Editor atau menghapus artikel (tersimpan di GSheet <code>admin_pin</code>).
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="password"
                    value={adminPinInput}
                    onChange={(e) => setAdminPinInput(e.target.value)}
                    placeholder="2026"
                    className="ksi-input max-w-xs"
                  />
                  <button
                    type="button"
                    disabled={savingConfig}
                    onClick={async () => {
                      const cleanPin = adminPinInput.trim();
                      if (!cleanPin) {
                        const msg = 'PIN tidak boleh kosong.';
                        setConfigMsg(msg);
                        await swalWarning('Input Tidak Valid', msg);
                        return;
                      }
                      setSavingConfig(true);
                      setConfigMsg('');
                      const res = await upsertAdminConfig(token, {
                        config_key: 'admin_pin',
                        config_value: cleanPin,
                        description: 'PIN Keamanan untuk edit dan hapus artikel di CMS',
                      });
                      setSavingConfig(false);
                      const msg = res.ok
                        ? 'PIN Keamanan CMS berhasil diperbarui di Google Sheets!'
                        : res.error || 'Gagal menyimpan PIN Keamanan.';
                      setConfigMsg(msg);
                      if (res.ok) await swalSuccess('Tersimpan', msg);
                      else await swalError('Gagal Menyimpan', msg);
                    }}
                    className="ksi-btn-ocean inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{savingConfig ? 'Menyimpan...' : 'Simpan PIN Keamanan'}</span>
                  </button>
                </div>
              </div>

              {/* Upload Template Kartu ID Membership (Drive 01e_Template_Kartu_ID) */}
              <div className="ksi-soft-section p-5 space-y-3 md:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ImagePlus className="h-4 w-4 text-ksi-navy dark:text-ksi-gold" aria-hidden="true" />
                    <h3 className="font-heading text-sm font-bold text-ksi-navy dark:text-white">
                      Template Background Kartu ID Membership (Landscape 16:9)
                    </h3>
                  </div>
                  <span className="rounded-full bg-ksi-softBlue px-2.5 py-0.5 text-[10px] font-bold text-ksi-navy dark:bg-white/10 dark:text-ksi-gold">
                    Drive: 01_Registrasi_Media / 01e_Template_Kartu_ID
                  </span>
                </div>
                <p className="text-xs text-ksi-slate dark:text-slate-300">
                  Upload desain background kartu kosong (`.png`/`.jpg`/`.webp`). Engine akan otomatis menempelkan Avatar, Nama, Weton, QR Code berlogo KSI, Hero/Relic, Hashtag, dan Tanggal Daftar langsung di atas template ini.
                </p>
                {cardTemplateUrl && (
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    ✓ Template kustom aktif. Atur posisi &amp; ukuran semua variabel langsung di editor di bawah:
                  </p>
                )}
                <CardLayoutEditor
                  templateUrl={cardTemplateUrl ? resolveMediaThumb(cardTemplateUrl) : ''}
                  layout={cardLayout}
                  saving={savingConfig}
                  onReset={() => setCardLayout(DEFAULT_CARD_LAYOUT)}
                  onSave={async (nextLayout) => {
                    setCardLayout(nextLayout);
                    setSavingConfig(true);
                    const res = await upsertAdminConfig(token, {
                      config_key: 'card_template_layout',
                      config_value: JSON.stringify(nextLayout),
                      description: 'Konstanta posisi & ukuran variabel Kartu ID Membership (x%, y%, w%, h%, fontSize)',
                    });
                    setSavingConfig(false);
                    if (res.ok) {
                      await swalSuccess('Layout Tersimpan', 'Konstanta posisi & ukuran Kartu ID berhasil disimpan ke Google Sheets!');
                    } else {
                      await swalError('Gagal Menyimpan', res.error || 'Gagal menyimpan layout kartu.');
                    }
                  }}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <label className="ksi-btn-gold inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>{uploadingTemplate ? 'Mengunggah ke Drive...' : 'Upload Template Kartu ID (.WebP)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingTemplate}
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file || !token) return;
                        setUploadingTemplate(true);
                        try {
                          const dataUrl = await new Promise<string>((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = () => {
                              const img = new Image();
                              img.onload = () => {
                                const c = document.createElement('canvas');
                                c.width = 1200;
                                c.height = 675;
                                const ctx = c.getContext('2d');
                                if (!ctx) return reject(new Error('Canvas error'));
                                ctx.drawImage(img, 0, 0, 1200, 675);
                                resolve(c.toDataURL('image/webp', 0.92));
                              };
                              img.onerror = () => reject(new Error('Gagal membaca gambar'));
                              img.src = String(reader.result || '');
                            };
                            reader.onerror = () => reject(new Error('Gagal membaca file'));
                            reader.readAsDataURL(file);
                          });
                          const res = await uploadAdminCardTemplate(token, dataUrl, 'image/webp');
                          if (res.ok && res.data?.url) {
                            setCardTemplateUrl(res.data.proxy_url || res.data.url);
                            await swalSuccess('Template Tersimpan', 'Template Kartu ID berhasil diunggah ke Drive & diaktifkan!');
                          } else {
                            await swalError('Gagal Upload', res.error || 'Gagal mengunggah template.');
                          }
                        } catch {
                          await swalError('Gagal Memproses', 'Pastikan file berupa gambar yang valid.');
                        } finally {
                          setUploadingTemplate(false);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                  {cardTemplateUrl && (
                    <button
                      type="button"
                      onClick={async () => {
                        setSavingConfig(true);
                        const res = await upsertAdminConfig(token, {
                          config_key: 'card_template_url',
                          config_value: '',
                          description: 'URL gambar template Kartu ID Membership KSI di Google Drive',
                        });
                        setSavingConfig(false);
                        if (res.ok) {
                          setCardTemplateUrl('');
                          await swalSuccess('Direset', 'Template kustom dihapus, kembali ke background default.');
                        }
                      }}
                      className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200"
                    >
                      Reset ke Default
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Pop-up Verifikasi PIN Keamanan */}
      {pinChallenge && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Verifikasi PIN Keamanan"
        >
          <form onSubmit={handlePinSubmit} className="ksi-card w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-ksi-navy dark:text-ksi-gold">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-heading text-base font-extrabold">
                Masukkan PIN Keamanan
              </h3>
            </div>
            <p className="text-xs text-ksi-slate dark:text-slate-300">
              {pinChallenge.action === 'edit'
                ? `Verifikasi PIN untuk mengedit artikel "${pinChallenge.article.judul}".`
                : `Verifikasi PIN untuk menghapus artikel "${pinChallenge.article.judul}" secara permanen.`}
            </p>
            {pinError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-200">
                {pinError}
              </p>
            )}
            <input
              type="password"
              autoFocus
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan PIN..."
              className="ksi-input text-center text-lg tracking-widest"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPinChallenge(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-ksi-slate hover:bg-slate-100 dark:border-white/15 dark:text-slate-300"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={verifyingPin}
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white ${
                  pinChallenge.action === 'delete'
                    ? 'bg-gradient-to-r from-rose-600 to-rose-500'
                    : 'ksi-btn-ocean dark:bg-ksi-gold-grad dark:text-ksi-deep'
                }`}
              >
                {verifyingPin
                  ? 'Memeriksa...'
                  : pinChallenge.action === 'delete'
                    ? 'Verifikasi & Hapus'
                    : 'Buka Editor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pop-up Split Editor & Live Preview Artikel */}
      {popupEditArticle && (
        <ArticleEditorModal
          article={popupEditArticle}
          token={token}
          onClose={() => setPopupEditArticle(null)}
          onUnauthorized={() => {
            localStorage.removeItem(TOKEN_KEY);
            router.replace('/Admin/login');
          }}
          onSaved={async (_updated, msg) => {
            setPopupEditArticle(null);
            setPublishResult({ ok: true, msg });
            loadArticles(token);
            await swalSuccess('Perubahan Tersimpan', msg);
          }}
        />
      )}
    </div>
  );
}
