"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  GraduationCap,
  Layout,
  Lock,
  LogOut,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  DEFAULT_SITE_SETTINGS,
  PlatformData,
  PrimaryThemeColor,
  SiteSettings,
  StudentAccount,
  TeacherAccount,
  containsProfanity,
  getActiveStudent,
  getActiveTeacher,
  loadPlatformData,
  loadSiteSettings,
  savePlatformData,
  saveSiteSettings,
  setActiveStudent,
  setActiveTeacher,
} from "@/lib/platformStore";
import { TOTAL_WEEKS } from "@/lib/proceduralEngine";

function isSafeUrlOrEmpty(val: string, allowDataImage = false): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,/i.test(trimmed)) {
    return true;
  }
  return false;
}

interface AnalyticsData {
  persistent?: boolean;
  totalViews: number;
  totalUniqueIps: number;
  todayViews: number;
  todayUniqueIps: number;
  last7Days: { date: string; views: number; uniqueIps: number }[];
  topPages: { page: string; count: number }[];
  recentVisitors: { time: string; ip: string; path: string; device: string }[];
}

type AdminSection =
  | "analytics"
  | "users"
  | "appearance"
  | "footer"
  | "seo"
  | "curriculum";

const THEME_COLORS: { id: PrimaryThemeColor; label: string; swatch: string }[] = [
  { id: "indigo", label: "İndigo", swatch: "bg-indigo-600" },
  { id: "violet", label: "Mor", swatch: "bg-violet-600" },
  { id: "sky", label: "Gökyüzü", swatch: "bg-sky-600" },
  { id: "emerald", label: "Zümrüt", swatch: "bg-emerald-600" },
  { id: "amber", label: "Kehribar", swatch: "bg-amber-500" },
  { id: "rose", label: "Gül", swatch: "bg-rose-600" },
];

export default function PrivateAdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [section, setSection] = useState<AdminSection>("analytics");
  const [data, setData] = useState<PlatformData>({
    teachers: [],
    students: [],
    summerSchool: { enabled: false, defaultWeeks: 4 },
    weekAccess: { lockEnabled: false, maxUnlockedWeek: TOTAL_WEEKS },
    weeklyScores: [],
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [notice, setNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [search, setSearch] = useState("");
  const [userTab, setUserTab] = useState<"teachers" | "students">("teachers");

  // Teacher form
  const [tName, setTName] = useState("");
  const [tSchool, setTSchool] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tPassword, setTPassword] = useState("");

  // Student form
  const [sName, setSName] = useState("");
  const [sSchool, setSSchool] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [sClass, setSClass] = useState("");
  const [sUsername, setSUsername] = useState("");
  const [sPassword, setSPassword] = useState("");
  const [sLevel, setSLevel] = useState<StudentAccount["level"]>("Okul Öncesi");
  const [sTeacherId, setSTeacherId] = useState("self");
  const [teacherFilter, setTeacherFilter] = useState<string>("all");
  const [editingTeacher, setEditingTeacher] = useState<TeacherAccount | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentAccount | null>(null);

  const showNotice = useCallback((text: string, type: "success" | "error" = "success") => {
    setNotice({ text, type });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const r = await fetch("/api/rk-analytics", { cache: "no-store" });
      if (r.status === 401) {
        setAuthenticated(false);
        setAuthError("Oturum süresi doldu. Lütfen tekrar giriş yapın.");
        return;
      }
      if (r.ok) {
        const json = (await r.json()) as AnalyticsData;
        setAnalytics(json);
      }
    } catch {
      // ignore
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const hydrateClientStores = useCallback(() => {
    const loaded = loadPlatformData();
    setData(loaded);
    setSTeacherId(loaded.teachers.length > 0 ? loaded.teachers[0].id : "self");
    setSiteSettings(loadSiteSettings());
    fetchAnalytics();
  }, [fetchAnalytics]);

  useEffect(() => {
    fetch("/api/rk-auth")
      .then((r) => r.json())
      .then((res: { authenticated?: boolean; configured?: boolean }) => {
        setConfigured(res.configured !== false);
        setAuthenticated(Boolean(res.authenticated));
        if (res.authenticated) {
          hydrateClientStores();
        }
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, [hydrateClientStores]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/rk-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        configured?: boolean;
      };
      if (!res.ok || !json.ok) {
        if (json.configured === false) setConfigured(false);
        setAuthError(json.error || "Giriş başarısız.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      hydrateClientStores();
    } catch {
      setAuthError("Bağlantı hatası oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/rk-auth", { method: "DELETE" });
    setAuthenticated(false);
    setPassword("");
  }

  function updateStore(next: PlatformData) {
    setData(next);
    savePlatformData(next);
  }

  function persistSiteSettings(next: SiteSettings, msg = "Site ayarları kaydedildi ve anında uygulandı!") {
    if (!isSafeUrlOrEmpty(next.customLogoUrl, true)) {
      showNotice("Geçersiz logo URL'si. Yalnızca https://, / veya yüklenen görsel kullanın.", "error");
      return;
    }
    if (!isSafeUrlOrEmpty(next.footerInstagram) || !isSafeUrlOrEmpty(next.footerYoutube)) {
      showNotice("Sosyal medya bağlantıları https:// ile başlamalıdır.", "error");
      return;
    }
    setSiteSettings(next);
    saveSiteSettings(next);
    showNotice(msg, "success");
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showNotice("Lütfen geçerli bir görsel dosyası seçin.", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showNotice("Logo dosyası en fazla 2 MB olabilir.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        persistSiteSettings(
          { ...siteSettings, customLogoUrl: reader.result },
          "Yeni logo yüklendi!"
        );
      }
    };
    reader.readAsDataURL(file);
  }

  function handleAddTeacher(e: React.FormEvent) {
    e.preventDefault();
    if (!tName.trim() || !tEmail.trim() || !tPassword.trim()) return;
    const cleanEmail = tEmail.trim().toLowerCase();
    if (data.teachers.some((t) => t.email.toLowerCase() === cleanEmail)) {
      showNotice("Bu e-posta adresi ile kayıtlı bir öğretmen zaten var.", "error");
      return;
    }
    const newTeacher: TeacherAccount = {
      id: `t-${Date.now()}`,
      name: tName.trim(),
      school: tSchool.trim() || "Belirtilmedi",
      email: cleanEmail,
      phone: tPhone.trim(),
      password: tPassword.trim(),
      credits: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateStore({ ...data, teachers: [newTeacher, ...data.teachers] });
    setTName("");
    setTSchool("");
    setTEmail("");
    setTPhone("");
    setTPassword("");
    showNotice("Yeni öğretmen eklendi.");
  }

  function handleDeleteTeacher(id: string) {
    const teacher = data.teachers.find((t) => t.id === id);
    const linkedCount = data.students.filter((s) => s.teacherId === id).length;
    const confirmText = teacher
      ? `${teacher.name} adlı öğretmeni${linkedCount > 0 ? ` ve bağlı ${linkedCount} öğrencisini` : ""} silmek istediğinize emin misiniz?`
      : "Bu öğretmeni silmek istediğinize emin misiniz?";
    if (!window.confirm(confirmText)) return;

    const removedStudentIds = new Set(
      data.students.filter((s) => s.teacherId === id).map((s) => s.id)
    );
    updateStore({
      ...data,
      teachers: data.teachers.filter((t) => t.id !== id),
      students: data.students.filter((s) => s.teacherId !== id),
    });
    if (getActiveTeacher()?.id === id) setActiveTeacher(null);
    const activeSt = getActiveStudent();
    if (activeSt && removedStudentIds.has(activeSt.id)) setActiveStudent(null);
    showNotice("Öğretmen kaydı silindi.");
  }

  function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!sName.trim() || !sUsername.trim() || !sPassword.trim()) return;
    const cleanUser = sUsername.trim().toLowerCase().replace(/\s+/g, ".");
    if (containsProfanity(cleanUser)) {
      showNotice("Bu kullanıcı adı uygunsuz ifadeler içeriyor. Lütfen başka bir kullanıcı adı seçin.", "error");
      return;
    }
    if (data.students.some((s) => s.username.toLowerCase() === cleanUser)) {
      showNotice(`"${cleanUser}" kullanıcı adı zaten kayıtlı.`, "error");
      return;
    }
    const resolvedTeacherId = sTeacherId || "self";
    const teacherObj = data.teachers.find((t) => t.id === resolvedTeacherId);
    const newStudent: StudentAccount = {
      id: `s-${Date.now()}`,
      teacherId: resolvedTeacherId,
      name: sName.trim(),
      school: sSchool.trim() || teacherObj?.school || "Bağımsız",
      phone: sPhone.trim() || undefined,
      className: sClass.trim() || "1-A",
      username: cleanUser,
      password: sPassword.trim(),
      level: sLevel,
      stars: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateStore({ ...data, students: [newStudent, ...data.students] });
    setSName("");
    setSSchool("");
    setSPhone("");
    setSClass("");
    setSUsername("");
    setSPassword("");
    showNotice("Yeni öğrenci eklendi.");
  }

  function handleDeleteStudent(id: string) {
    const student = data.students.find((s) => s.id === id);
    if (student && !window.confirm(`${student.name} adlı öğrenciyi silmek istediğinize emin misiniz?`)) {
      return;
    }
    updateStore({
      ...data,
      students: data.students.filter((s) => s.id !== id),
    });
    if (getActiveStudent()?.id === id) setActiveStudent(null);
    showNotice("Öğrenci kaydı silindi.");
  }

  function saveEditedTeacher() {
    if (!editingTeacher || !editingTeacher.name.trim() || !editingTeacher.email.trim()) return;
    const cleanEmail = editingTeacher.email.trim().toLowerCase();
    if (
      data.teachers.some(
        (t) => t.id !== editingTeacher.id && t.email.toLowerCase() === cleanEmail
      )
    ) {
      showNotice("Bu e-posta başka bir öğretmene ait.", "error");
      return;
    }
    let updatedT: TeacherAccount | null = null;
    updateStore({
      ...data,
      teachers: data.teachers.map((t) => {
        if (t.id !== editingTeacher.id) return t;
        updatedT = {
          ...editingTeacher,
          name: editingTeacher.name.trim(),
          school: editingTeacher.school.trim() || "Belirtilmedi",
          email: cleanEmail,
          phone: editingTeacher.phone?.trim() || "",
          password: editingTeacher.password.trim() || t.password,
        };
        return updatedT;
      }),
    });
    if (updatedT && getActiveTeacher()?.id === editingTeacher.id) {
      setActiveTeacher(updatedT);
    }
    setEditingTeacher(null);
    showNotice("Öğretmen bilgileri güncellendi.");
  }

  function saveEditedStudent() {
    if (!editingStudent || !editingStudent.name.trim() || !editingStudent.username.trim()) return;
    const cleanUser = editingStudent.username.trim().toLowerCase().replace(/\s+/g, ".");
    if (containsProfanity(cleanUser)) {
      showNotice("Bu kullanıcı adı uygunsuz ifadeler içeriyor. Lütfen başka bir kullanıcı adı seçin.", "error");
      return;
    }
    if (
      data.students.some(
        (s) => s.id !== editingStudent.id && s.username.toLowerCase() === cleanUser
      )
    ) {
      showNotice(`"${cleanUser}" kullanıcı adı başka bir öğrenciye ait.`, "error");
      return;
    }
    let updatedS: StudentAccount | null = null;
    updateStore({
      ...data,
      students: data.students.map((s) => {
        if (s.id !== editingStudent.id) return s;
        updatedS = {
          ...editingStudent,
          name: editingStudent.name.trim(),
          school: editingStudent.school?.trim() || s.school,
          className: editingStudent.className.trim() || "1-A",
          username: cleanUser,
          password: editingStudent.password.trim() || s.password,
        };
        return updatedS;
      }),
    });
    if (updatedS && getActiveStudent()?.id === editingStudent.id) {
      setActiveStudent(updatedS);
    }
    setEditingStudent(null);
    showNotice("Öğrenci bilgileri güncellendi.");
  }

  function exportAllJson() {
    const payload = JSON.stringify(
      { exportedAt: new Date().toISOString(), platformData: data, siteSettings },
      null,
      2
    );
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `robotikkodla-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function importAllJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          platformData?: Partial<PlatformData>;
          siteSettings?: Partial<SiteSettings>;
        };
        if (!parsed || typeof parsed !== "object" || (!parsed.platformData && !parsed.siteSettings)) {
          showNotice("Geçersiz yedek dosyası: beklenen veri alanları bulunamadı.", "error");
          return;
        }
        if (parsed.platformData && typeof parsed.platformData === "object") {
          const pd = parsed.platformData;
          const sanitized: PlatformData = {
            teachers: Array.isArray(pd.teachers) ? pd.teachers : data.teachers,
            students: Array.isArray(pd.students) ? pd.students : data.students,
            weeklyScores: Array.isArray(pd.weeklyScores) ? pd.weeklyScores : data.weeklyScores,
            summerSchool:
              pd.summerSchool && typeof pd.summerSchool.enabled === "boolean"
                ? {
                    enabled: pd.summerSchool.enabled,
                    defaultWeeks:
                      typeof pd.summerSchool.defaultWeeks === "number"
                        ? Math.min(8, Math.max(3, Math.round(pd.summerSchool.defaultWeeks)))
                        : 4,
                  }
                : data.summerSchool,
            weekAccess:
              pd.weekAccess && typeof pd.weekAccess.lockEnabled === "boolean"
                ? {
                    lockEnabled: pd.weekAccess.lockEnabled,
                    maxUnlockedWeek:
                      typeof pd.weekAccess.maxUnlockedWeek === "number"
                        ? Math.min(TOTAL_WEEKS, Math.max(1, Math.round(pd.weekAccess.maxUnlockedWeek)))
                        : TOTAL_WEEKS,
                  }
                : data.weekAccess,
          };
          updateStore(sanitized);
        }
        if (parsed.siteSettings && typeof parsed.siteSettings === "object") {
          persistSiteSettings(
            { ...DEFAULT_SITE_SETTINGS, ...parsed.siteSettings },
            "Yedekten başarıyla geri yüklendi!"
          );
        } else {
          showNotice("Platform verileri yedekten başarıyla geri yüklendi!");
        }
      } catch {
        showNotice("Geçersiz yedek dosyası.", "error");
      }
    };
    reader.readAsText(file);
  }

  const filteredTeachers = data.teachers.filter((t) =>
    `${t.name} ${t.school} ${t.email} ${t.phone ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredStudents = data.students.filter((s) => {
    const matchesTeacher =
      teacherFilter === "all" ? true : s.teacherId === teacherFilter;
    const matchesSearch = `${s.name} ${s.school ?? ""} ${s.className} ${s.username} ${s.level}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesTeacher && matchesSearch;
  });

  if (!authChecked) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-950 text-slate-300 text-sm">
        Oturum doğrulanıyor...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="relative min-h-[82vh] flex items-center justify-center bg-[#060b16] px-4 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />

        <form
          onSubmit={handleLogin}
          className="relative z-10 w-full max-w-md rounded-3xl border border-slate-800/90 bg-slate-900/90 backdrop-blur-xl p-8 shadow-2xl space-y-6"
        >
          <div className="text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/30">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold text-emerald-300">
                <Lock className="h-3 w-3" /> Şifreli Yönetim Oturumu
              </span>
              <h1 className="mt-2 text-2xl font-extrabold text-white tracking-tight">
                robotikkodla.com
              </h1>
              <p className="text-xs text-slate-400">
                Yönetici Kontrol Merkezine Giriş Yapın
              </p>
            </div>
          </div>

          {!configured && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
              <strong>Kurulum Gerekli:</strong> Sunucuda{" "}
              <code>ADMIN_PASSWORD</code> ortam değişkeni tanımlanmamış.
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Yönetici Şifresi
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoFocus
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          {authError && (
            <p className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3 py-2 text-xs font-semibold text-rose-300">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !configured}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/25 hover:from-indigo-500 hover:to-sky-500 disabled:opacity-50 transition"
          >
            {submitting ? "Doğrulanıyor..." : "Kontrol Paneline Gir"}
          </button>

          <div className="text-center">
            <Link href="/" className="text-xs font-semibold text-slate-400 hover:text-white transition">
              ← Ana Sayfaya Dön
            </Link>
          </div>
        </form>
      </div>
    );
  }

  const maxDayViews = Math.max(
    1,
    ...(analytics?.last7Days.map((d) => d.views) ?? [1])
  );
  const maxTopPage = Math.max(
    1,
    ...(analytics?.topPages.map((p) => p.count) ?? [1])
  );

  const navTabs: {
    id: AdminSection;
    label: string;
    sub: string;
    icon: typeof BarChart3;
  }[] = [
    { id: "analytics", label: "Ziyaretçi & IP Analizi", sub: "Canlı trafik & grafikler", icon: BarChart3 },
    { id: "users", label: "Kullanıcı Yönetimi", sub: `${data.teachers.length} öğretmen • ${data.students.length} öğrenci`, icon: Users },
    { id: "appearance", label: "Görünüm & Logo", sub: "Tema rengi ve marka", icon: Palette },
    { id: "footer", label: "Footer & İletişim", sub: "Alt bilgi ve sosyal linkler", icon: Layout },
    { id: "seo", label: "SEO & Google", sub: "Başlık, açıklama, indeks", icon: Globe },
    { id: "curriculum", label: "Müfredat & Yedek", sub: "Yaz okulu, kilit, JSON", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100 pb-16">
      <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
        {/* Executive Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-800/90 bg-gradient-to-r from-slate-900 via-[#0d172a] to-slate-900 p-5 sm:p-6 shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/25">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  robotikkodla.com • Yönetim Merkezi
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold border ${
                    analytics?.persistent
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${analytics?.persistent ? "bg-emerald-400" : "bg-amber-400"}`} />
                  {analytics?.persistent ? "Redis Canlı" : "Bellek Modu"}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Canlı ziyaretçi &amp; IP analizi, öğretmen/öğrenci hiyerarşisi, görünüm ve SEO kontrolü
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Siteyi Aç
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-600 hover:text-white transition"
            >
              <LogOut className="h-4 w-4" />
              Güvenli Çıkış
            </button>
          </div>
        </div>

        {/* Save / Error Toast */}
        {notice && (
          <div
            className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-extrabold shadow-lg ${
              notice.type === "error"
                ? "border-rose-500/40 bg-rose-950/70 text-rose-200"
                : "border-emerald-500/40 bg-emerald-950/60 text-emerald-200"
            }`}
          >
            {notice.type === "error" ? (
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* 2-Column Sidebar + Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Navigation Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-3xl border border-slate-800/90 bg-slate-900/90 p-3 space-y-1.5 shadow-lg">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const active = section === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setSection(tab.id)}
                    className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition ${
                      active
                        ? "bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-md shadow-indigo-600/20"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active ? "bg-white/15 text-white" : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate">{tab.label}</div>
                      <div className={`text-[10px] truncate ${active ? "text-sky-100" : "text-slate-500"}`}>
                        {tab.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Access Links for Admin */}
            <div className="rounded-3xl border border-slate-800/90 bg-slate-900/70 p-4 space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Hızlı Erişim Bağlantıları
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 text-xs">
                {[
                  { href: "/haftalik-plan", label: "Haftalık Kodlama Ligi" },
                  { href: "/ogretmen-paneli", label: "Öğretmen & Öğrenci Paneli" },
                  { href: "/rk-ai-studio-z4p9", label: "AI & TEKNOFEST Stüdyo" },
                  { href: "/rk-video-ders-k2w8", label: "Video Ders Önizleme" },
                ].map((lnk) => (
                  <Link
                    key={lnk.href}
                    href={lnk.href}
                    target="_blank"
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 font-semibold text-slate-300 hover:border-sky-500/40 hover:text-white transition"
                  >
                    <span className="truncate">{lnk.label}</span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-slate-500" />
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Main Content Area */}
          <div className="lg:col-span-9 space-y-6">

        {/* SECTION 1: ANALYTICS & IP TRACKING */}
        {section === "analytics" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-400" />
                Canlı Trafik, Günlük Giriş &amp; Farklı IP İstatistikleri
              </h2>
              <button
                onClick={fetchAnalytics}
                disabled={loadingAnalytics}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingAnalytics ? "animate-spin" : ""}`} />
                Verileri Yenile
              </button>
            </div>

            {/* Persistence Notice */}
            {analytics && !analytics.persistent && (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-200 leading-relaxed">
                <strong>Neden 0 Gösterebilir?</strong> Vercel sunucuları geçici (stateless) çalıştığı için farklı ziyaretçiler farklı sunucu örneklerine düşebilir ve geçici bellek sıfırlanır. Kalıcı ve %100 doğru IP/ziyaretçi sayımı için Vercel&apos;den <strong>Upstash Redis</strong> bağlayıp <code>UPSTASH_REDIS_REST_URL</code> ve <code>UPSTASH_REDIS_REST_TOKEN</code> eklemeniz yeterlidir (sistem otomatik tanır).
              </div>
            )}

            {/* Executive Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 border-t-2 border-t-sky-500">
                <div className="text-xs font-semibold text-slate-400">Bugünkü Giriş (Sayfa)</div>
                <div className="mt-1.5 text-2xl font-extrabold text-white">
                  {analytics?.todayViews ?? 0}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 border-t-2 border-t-emerald-500">
                <div className="text-xs font-semibold text-slate-400">Bugünkü Farklı IP</div>
                <div className="mt-1.5 text-2xl font-extrabold text-emerald-400">
                  {analytics?.todayUniqueIps ?? 0}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 border-t-2 border-t-indigo-500">
                <div className="text-xs font-semibold text-slate-400">Toplam Görüntülenme</div>
                <div className="mt-1.5 text-2xl font-extrabold text-sky-400">
                  {analytics?.totalViews ?? 0}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 border-t-2 border-t-violet-500">
                <div className="text-xs font-semibold text-slate-400">Toplam Benzersiz IP</div>
                <div className="mt-1.5 text-2xl font-extrabold text-violet-400">
                  {analytics?.totalUniqueIps ?? 0}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 border-t-2 border-t-amber-500">
                <div className="text-xs font-semibold text-slate-400">Kayıtlı Öğretmen</div>
                <div className="mt-1.5 text-2xl font-extrabold text-amber-400">
                  {data.teachers.length}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 border-t-2 border-t-rose-500">
                <div className="text-xs font-semibold text-slate-400">Kayıtlı Öğrenci</div>
                <div className="mt-1.5 text-2xl font-extrabold text-rose-400">
                  {data.students.length}
                </div>
              </div>
            </div>

            {/* 7-Day Bar Chart + Top Pages */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
              <div className="xl:col-span-7 rounded-3xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-white">
                    Son 7 Günlük Giriş &amp; Farklı IP Dağılımı
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">Günlük Trafik</span>
                </div>
                <div className="flex items-end justify-between gap-2 h-44 pt-4">
                  {(analytics?.last7Days ?? []).map((day) => {
                    const hPct = Math.max(
                      8,
                      Math.round((day.views / maxDayViews) * 100)
                    );
                    return (
                      <div
                        key={day.date}
                        className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                      >
                        <div className="text-[10px] font-bold text-slate-300 text-center">
                          {day.views} <span className="text-emerald-400">({day.uniqueIps})</span>
                        </div>
                        <div
                          className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-indigo-600 via-sky-500 to-cyan-400 shadow-lg shadow-sky-500/15 transition-all"
                          style={{ height: `${hPct}%` }}
                        />
                        <div className="text-[10px] text-slate-400 font-mono">
                          {day.date}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="xl:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
                <div className="text-xs font-extrabold text-white">
                  En Çok Ziyaret Edilen Sayfalar
                </div>
                <div className="space-y-2.5">
                  {(analytics?.topPages ?? []).length === 0 ? (
                    <div className="text-xs text-slate-500">
                      Henüz sayfa ziyareti kaydedilmedi.
                    </div>
                  ) : (
                    analytics?.topPages.map((p) => {
                      const pct = Math.max(10, Math.round((p.count / maxTopPage) * 100));
                      return (
                        <div
                          key={p.page}
                          className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-slate-200 truncate">
                              {p.page}
                            </span>
                            <span className="font-extrabold text-sky-400 shrink-0">
                              {p.count}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Recent IP Logs + Quick Hidden Preview Links */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                <div className="text-xs font-extrabold text-white">
                  Son Ziyaretçi IP &amp; Cihaz Kayıtları
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2 pr-3">Saat</th>
                        <th className="py-2 pr-3">IP Adresi</th>
                        <th className="py-2 pr-3">Sayfa</th>
                        <th className="py-2">Cihaz</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {(analytics?.recentVisitors ?? []).length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-4 text-slate-500">
                            Henüz ziyaret kaydı yok.
                          </td>
                        </tr>
                      ) : (
                        analytics?.recentVisitors.map((v, idx) => (
                          <tr key={idx}>
                            <td className="py-2 pr-3 font-mono text-slate-400">{v.time}</td>
                            <td className="py-2 pr-3 font-mono text-emerald-300">{v.ip}</td>
                            <td className="py-2 pr-3 font-mono text-slate-200">{v.path}</td>
                            <td className="py-2 text-slate-300">{v.device}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                <div className="text-xs font-extrabold text-white">
                  Gizli Önizleme &amp; Hızlı Kısayollar
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { href: "/rk-video-ders-k2w8", label: "İnteraktif Video Dersler (Gizli)" },
                    { href: "/rk-ai-studio-z4p9", label: "Yapay Zekâ & MEB Robot Stüdyosu (Gizli)" },
                    { href: "/rk-lise-arena-x7m2", label: "Lise Arena Önizleme" },
                    { href: "/rk-ortaokul-lab-v8k3", label: "Ortaokul Lab Önizleme" },
                    { href: "/ogretmen-paneli", label: "Öğretmen & Öğrenci Girişi" },
                    { href: "/profil", label: "Öğrenci Profil Sayfası" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5 font-bold text-slate-200 hover:border-indigo-500 transition"
                    >
                      <span className="truncate">{item.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: USERS (TEACHERS & STUDENTS) */}
        {section === "users" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setUserTab("teachers")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    userTab === "teachers"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-900 text-slate-300 border border-slate-800"
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  Öğretmenler ({data.teachers.length})
                </button>
                <button
                  onClick={() => setUserTab("students")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    userTab === "students"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-900 text-slate-300 border border-slate-800"
                  }`}
                >
                  <Users className="h-4 w-4" />
                  Öğrenciler ({data.students.length})
                </button>
              </div>

              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="İsim, okul, telefon veya e-posta ara..."
                  className="rounded-xl border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 w-72 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {userTab === "teachers" && (
              <div className="space-y-4">
                <form
                  onSubmit={handleAddTeacher}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3"
                >
                  <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <UserPlus className="h-4 w-4 text-indigo-400" />
                    Yeni Öğretmen Ekle (Okul, E-posta &amp; Telefon Dahil)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
                    <input
                      value={tName}
                      onChange={(e) => setTName(e.target.value)}
                      placeholder="Ad Soyad *"
                      required
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={tSchool}
                      onChange={(e) => setTSchool(e.target.value)}
                      placeholder="Okul Adı *"
                      required
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="email"
                      value={tEmail}
                      onChange={(e) => setTEmail(e.target.value)}
                      placeholder="E-posta *"
                      required
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="tel"
                      value={tPhone}
                      onChange={(e) => setTPhone(e.target.value)}
                      placeholder="Telefon (05xx...)"
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={tPassword}
                      onChange={(e) => setTPassword(e.target.value)}
                      placeholder="Şifre *"
                      required
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                    >
                      <Plus className="h-4 w-4" /> Ekle
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Ad Soyad</th>
                        <th className="px-4 py-3">Okul</th>
                        <th className="px-4 py-3">E-posta &amp; Telefon</th>
                        <th className="px-4 py-3">Öğrencileri</th>
                        <th className="px-4 py-3">Şifre</th>
                        <th className="px-4 py-3 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredTeachers.map((t) => {
                        const tStudentCount = data.students.filter(
                          (s) => s.teacherId === t.id
                        ).length;
                        const isEditT = editingTeacher?.id === t.id;
                        if (isEditT && editingTeacher) {
                          return (
                            <tr key={t.id} className="bg-indigo-950/40">
                              <td className="px-3 py-2">
                                <input
                                  value={editingTeacher.name}
                                  onChange={(e) =>
                                    setEditingTeacher({ ...editingTeacher, name: e.target.value })
                                  }
                                  className="w-full rounded-lg border border-indigo-500/50 bg-slate-950 px-2 py-1 text-xs text-white"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  value={editingTeacher.school}
                                  onChange={(e) =>
                                    setEditingTeacher({ ...editingTeacher, school: e.target.value })
                                  }
                                  className="w-full rounded-lg border border-indigo-500/50 bg-slate-950 px-2 py-1 text-xs text-white"
                                />
                              </td>
                              <td className="px-3 py-2 space-y-1">
                                <input
                                  value={editingTeacher.email}
                                  onChange={(e) =>
                                    setEditingTeacher({ ...editingTeacher, email: e.target.value })
                                  }
                                  className="w-full rounded-lg border border-indigo-500/50 bg-slate-950 px-2 py-1 text-xs text-white"
                                />
                                <input
                                  value={editingTeacher.phone ?? ""}
                                  onChange={(e) =>
                                    setEditingTeacher({ ...editingTeacher, phone: e.target.value })
                                  }
                                  placeholder="Telefon"
                                  className="w-full rounded-lg border border-indigo-500/50 bg-slate-950 px-2 py-1 text-xs text-sky-300"
                                />
                              </td>
                              <td className="px-3 py-2 text-slate-400">
                                {tStudentCount} öğrenci
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  value={editingTeacher.password}
                                  onChange={(e) =>
                                    setEditingTeacher({ ...editingTeacher, password: e.target.value })
                                  }
                                  className="w-24 rounded-lg border border-indigo-500/50 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                                />
                              </td>
                              <td className="px-3 py-2 text-right">
                                <div className="inline-flex gap-1">
                                  <button
                                    onClick={saveEditedTeacher}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-bold"
                                  >
                                    <Check className="h-3.5 w-3.5" /> Kaydet
                                  </button>
                                  <button
                                    onClick={() => setEditingTeacher(null)}
                                    className="rounded-lg bg-slate-700 px-2 py-1 text-slate-200"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        }
                        return (
                          <tr key={t.id} className="hover:bg-slate-800/40">
                            <td className="px-4 py-3 font-bold text-white">{t.name}</td>
                            <td className="px-4 py-3 text-slate-300">{t.school}</td>
                            <td className="px-4 py-3 text-slate-300">
                              <div>{t.email}</div>
                              <div className="text-[11px] font-mono text-sky-300">
                                {t.phone || "—"}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => {
                                  setTeacherFilter(t.id);
                                  setSTeacherId(t.id);
                                  setUserTab("students");
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-bold text-emerald-300 hover:bg-emerald-600 hover:text-white transition"
                              >
                                <Users className="h-3.5 w-3.5" />
                                Öğrencilerini Gör ({tStudentCount})
                              </button>
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-400">{t.password}</td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-1.5">
                                <button
                                  onClick={() => setEditingTeacher({ ...t })}
                                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 py-1 text-indigo-300 hover:bg-indigo-600 hover:text-white transition"
                                >
                                  <Pencil className="h-3.5 w-3.5" /> Düzenle
                                </button>
                                <button
                                  onClick={() => handleDeleteTeacher(t.id)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-rose-300 hover:bg-rose-600 hover:text-white transition"
                                >
                                  <Trash2 className="h-3.5 w-3.5" /> Sil
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {userTab === "students" && (
              <div className="space-y-4">
                {/* Teacher Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3.5 text-xs">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-emerald-400" />
                    <span className="font-bold text-slate-200">
                      Öğretmene Göre Filtrele:
                    </span>
                    <select
                      value={teacherFilter}
                      onChange={(e) => setTeacherFilter(e.target.value)}
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-bold text-white"
                    >
                      <option value="all">
                        Tüm Öğretmenler ({data.students.length} öğrenci)
                      </option>
                      <option value="self">
                        Kendi Kayıt Olanlar (
                        {data.students.filter((s) => s.teacherId === "self").length})
                      </option>
                      {data.teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.school}) —{" "}
                          {data.students.filter((s) => s.teacherId === t.id).length} öğrenci
                        </option>
                      ))}
                    </select>
                  </div>
                  {teacherFilter !== "all" && (
                    <button
                      onClick={() => setTeacherFilter("all")}
                      className="rounded-lg bg-slate-800 px-2.5 py-1 font-bold text-slate-300 hover:bg-slate-700"
                    >
                      Filtreyi Temizle
                    </button>
                  )}
                </div>

                <form
                  onSubmit={handleAddStudent}
                  className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <UserPlus className="h-4 w-4 text-emerald-400" />
                      Yeni Öğrenci Ekle (Okul &amp; Öğretmen Seçimli)
                    </span>
                    <select
                      value={sTeacherId}
                      onChange={(e) => setSTeacherId(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                    >
                      <option value="self">Bağımsız (Öğretmensiz)</option>
                      {data.teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          Öğretmen: {t.name} ({t.school})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-8 gap-2">
                    <input
                      value={sName}
                      onChange={(e) => setSName(e.target.value)}
                      placeholder="Ad Soyad *"
                      required
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={sSchool}
                      onChange={(e) => setSSchool(e.target.value)}
                      placeholder="Okul Adı"
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="tel"
                      value={sPhone}
                      onChange={(e) => setSPhone(e.target.value)}
                      placeholder="Tel (İsteğe bağlı)"
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={sClass}
                      onChange={(e) => setSClass(e.target.value)}
                      placeholder="Sınıf (3-A)"
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={sLevel}
                      onChange={(e) =>
                        setSLevel(e.target.value as StudentAccount["level"])
                      }
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    >
                      <option>Okul Öncesi</option>
                      <option>İlkokul</option>
                      <option>Ortaokul</option>
                      <option>Lise</option>
                    </select>
                    <input
                      value={sUsername}
                      onChange={(e) => setSUsername(e.target.value)}
                      placeholder="Kullanıcı adı *"
                      required
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={sPassword}
                      onChange={(e) => setSPassword(e.target.value)}
                      placeholder="Şifre *"
                      required
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <Plus className="h-4 w-4" /> Ekle
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Ad Soyad</th>
                        <th className="px-4 py-3">Okul &amp; Öğretmen</th>
                        <th className="px-4 py-3">Sınıf &amp; Kademe</th>
                        <th className="px-4 py-3">Kullanıcı Adı</th>
                        <th className="px-4 py-3">Şifre</th>
                        <th className="px-4 py-3 text-right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredStudents.map((s) => {
                        const teacherName =
                          s.teacherId === "self"
                            ? "Kendi Kayıt"
                            : data.teachers.find((t) => t.id === s.teacherId)?.name ??
                              "Bilinmiyor";
                        const isEditS = editingStudent?.id === s.id;
                        if (isEditS && editingStudent) {
                          return (
                            <tr key={s.id} className="bg-emerald-950/30">
                              <td className="px-3 py-2">
                                <input
                                  value={editingStudent.name}
                                  onChange={(e) =>
                                    setEditingStudent({ ...editingStudent, name: e.target.value })
                                  }
                                  className="w-full rounded-lg border border-emerald-500/50 bg-slate-950 px-2 py-1 text-xs text-white"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  value={editingStudent.school ?? ""}
                                  onChange={(e) =>
                                    setEditingStudent({ ...editingStudent, school: e.target.value })
                                  }
                                  placeholder="Okul"
                                  className="w-full rounded-lg border border-emerald-500/50 bg-slate-950 px-2 py-1 text-xs text-white"
                                />
                              </td>
                              <td className="px-3 py-2 flex gap-1">
                                <input
                                  value={editingStudent.className}
                                  onChange={(e) =>
                                    setEditingStudent({ ...editingStudent, className: e.target.value })
                                  }
                                  className="w-16 rounded-lg border border-emerald-500/50 bg-slate-950 px-2 py-1 text-xs text-white"
                                />
                                <select
                                  value={editingStudent.level}
                                  onChange={(e) =>
                                    setEditingStudent({
                                      ...editingStudent,
                                      level: e.target.value as StudentAccount["level"],
                                    })
                                  }
                                  className="rounded-lg border border-emerald-500/50 bg-slate-950 px-1.5 py-1 text-xs text-white"
                                >
                                  <option>Okul Öncesi</option>
                                  <option>İlkokul</option>
                                  <option>Ortaokul</option>
                                  <option>Lise</option>
                                </select>
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  value={editingStudent.username}
                                  onChange={(e) =>
                                    setEditingStudent({ ...editingStudent, username: e.target.value })
                                  }
                                  className="w-full rounded-lg border border-emerald-500/50 bg-slate-950 px-2 py-1 text-xs font-mono text-emerald-300"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  value={editingStudent.password}
                                  onChange={(e) =>
                                    setEditingStudent({ ...editingStudent, password: e.target.value })
                                  }
                                  className="w-24 rounded-lg border border-emerald-500/50 bg-slate-950 px-2 py-1 text-xs font-mono text-white"
                                />
                              </td>
                              <td className="px-3 py-2 text-right">
                                <div className="inline-flex gap-1">
                                  <button
                                    onClick={saveEditedStudent}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-bold"
                                  >
                                    <Check className="h-3.5 w-3.5" /> Kaydet
                                  </button>
                                  <button
                                    onClick={() => setEditingStudent(null)}
                                    className="rounded-lg bg-slate-700 px-2 py-1 text-slate-200"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        }
                        return (
                          <tr key={s.id} className="hover:bg-slate-800/40">
                            <td className="px-4 py-3 font-bold text-white">{s.name}</td>
                            <td className="px-4 py-3 text-slate-300">
                              <div>{s.school || "—"}</div>
                              <div className="text-[11px] text-indigo-300 font-semibold">
                                {teacherName}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-slate-300">
                              {s.className} • {s.level}
                            </td>
                            <td className="px-4 py-3 font-mono text-emerald-300">
                              {s.username}
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-400">
                              {s.password}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex gap-1.5">
                                <button
                                  onClick={() => setEditingStudent({ ...s })}
                                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 py-1 text-indigo-300 hover:bg-indigo-600 hover:text-white transition"
                                >
                                  <Pencil className="h-3.5 w-3.5" /> Düzenle
                                </button>
                                <button
                                  onClick={() => handleDeleteStudent(s.id)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-rose-300 hover:bg-rose-600 hover:text-white transition"
                                >
                                  <Trash2 className="h-3.5 w-3.5" /> Sil
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 3: APPEARANCE, THEME COLOR & LOGO */}
        {section === "appearance" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            <h2 className="text-sm font-extrabold text-white">
              Site Görünümü, Tema Rengi, Logo &amp; Üst Duyuru Bannerı
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Site Başlığı / Marka Adı
                  </label>
                  <input
                    value={siteSettings.siteName}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, siteName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">
                    Ana Tema / Banner Rengi
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {THEME_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setSiteSettings({ ...siteSettings, primaryColor: c.id })
                        }
                        className={`flex items-center gap-2 rounded-xl border p-2.5 font-bold ${
                          siteSettings.primaryColor === c.id
                            ? "border-white bg-slate-800 text-white"
                            : "border-slate-800 bg-slate-950 text-slate-400"
                        }`}
                      >
                        <span className={`h-4 w-4 rounded-full ${c.swatch}`} />
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2">
                  <label className="flex items-center justify-between font-bold text-white">
                    <span>Üst Duyuru Bannerı</span>
                    <input
                      type="checkbox"
                      checked={siteSettings.announcementEnabled}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          announcementEnabled: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-indigo-500"
                    />
                  </label>
                  <input
                    value={siteSettings.announcementText}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        announcementText: e.target.value,
                      })
                    }
                    placeholder="Site en üstünde görünecek duyuru yazısı..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                  />
                </div>
              </div>

              {/* Logo Upload / Remove */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                <div className="font-bold text-white">Logo Yönetimi (Ekle / Değiştir / Kaldır)</div>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl border border-slate-700 bg-white flex items-center justify-center overflow-hidden p-1.5">
                    {siteSettings.customLogoUrl ? (
                      <img
                        src={siteSettings.customLogoUrl}
                        alt="Logo"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-slate-500 text-center">
                        Varsayılan Robot
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl bg-indigo-600 px-3.5 py-2 font-bold text-white hover:bg-indigo-500">
                      <Upload className="h-3.5 w-3.5" />
                      Bilgisayardan Logo Yükle
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                    {siteSettings.customLogoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          persistSiteSettings(
                            { ...siteSettings, customLogoUrl: "" },
                            "Özel logo kaldırıldı, varsayılan logoya dönüldü."
                          )
                        }
                        className="ml-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        Logoyu Kaldır
                      </button>
                    )}
                  </div>
                </div>
                <input
                  value={siteSettings.customLogoUrl}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, customLogoUrl: e.target.value })
                  }
                  placeholder="Veya logo görsel URL'si yapıştır..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              onClick={() => persistSiteSettings(siteSettings)}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500"
            >
              Görünüm &amp; Logo Ayarlarını Kaydet
            </button>
          </div>
        )}

        {/* SECTION 4: FOOTER EDITOR */}
        {section === "footer" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 text-xs">
            <h2 className="text-sm font-extrabold text-white">
              Footer (Alt Bilgi) &amp; İletişim Bilgileri Düzenleyici
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-300 mb-1">
                  Footer Açıklama Metni
                </label>
                <textarea
                  rows={2}
                  value={siteSettings.footerDescription}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      footerDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  İletişim E-postası
                </label>
                <input
                  value={siteSettings.footerContactEmail}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      footerContactEmail: e.target.value,
                    })
                  }
                  placeholder="info@robotikkodla.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  İletişim Telefon / WhatsApp
                </label>
                <input
                  value={siteSettings.footerContactPhone}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      footerContactPhone: e.target.value,
                    })
                  }
                  placeholder="+90 5xx xxx xx xx"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Instagram Linki
                </label>
                <input
                  value={siteSettings.footerInstagram}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      footerInstagram: e.target.value,
                    })
                  }
                  placeholder="https://instagram.com/..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  YouTube Linki
                </label>
                <input
                  value={siteSettings.footerYoutube}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      footerYoutube: e.target.value,
                    })
                  }
                  placeholder="https://youtube.com/..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Telif Hakkı Yazısı
                </label>
                <input
                  value={siteSettings.footerCopyright}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      footerCopyright: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Sağ Alt Not
                </label>
                <input
                  value={siteSettings.footerRightNote}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      footerRightNote: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
            </div>
            <button
              onClick={() => persistSiteSettings(siteSettings, "Footer bilgileri güncellendi!")}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 font-extrabold text-white hover:bg-emerald-500"
            >
              Footer Ayarlarını Kaydet
            </button>
          </div>
        )}

        {/* SECTION 5: SEO & GOOGLE SETTINGS */}
        {section === "seo" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5 text-xs">
            <h2 className="text-sm font-extrabold text-white">
              SEO &amp; Google Arama Motoru Optimizasyonu
            </h2>

            {/* Live Google Search Preview */}
            <div className="rounded-xl border border-slate-700 bg-white p-4 space-y-1">
              <div className="text-[11px] text-slate-500">
                Google Arama Önizlemesi • https://robotikkodla.com
              </div>
              <div className="text-base font-bold text-blue-700 truncate">
                {siteSettings.seoTitle}
              </div>
              <div className="text-xs text-slate-600 line-clamp-2">
                {siteSettings.seoDescription}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Meta Başlık (Title) — {siteSettings.seoTitle.length} karakter
                </label>
                <input
                  value={siteSettings.seoTitle}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, seoTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Meta Açıklama (Description) —{" "}
                  <span
                    className={
                      siteSettings.seoDescription.length <= 165
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }
                  >
                    {siteSettings.seoDescription.length} / 160 önerilen
                  </span>
                </label>
                <textarea
                  rows={2}
                  value={siteSettings.seoDescription}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      seoDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Anahtar Kelimeler (Virgülle ayır)
                </label>
                <input
                  value={siteSettings.seoKeywords}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, seoKeywords: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Google Search Console Doğrulama Kodu (İsteğe Bağlı)
                </label>
                <input
                  value={siteSettings.googleVerificationCode}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      googleVerificationCode: e.target.value,
                    })
                  }
                  placeholder="google-site-verification=..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              onClick={() => persistSiteSettings(siteSettings, "SEO ayarları kaydedildi!")}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 font-extrabold text-white hover:bg-emerald-500"
            >
              SEO Ayarlarını Kaydet
            </button>
          </div>
        )}

        {/* SECTION 6: CURRICULUM & BACKUP */}
        {section === "curriculum" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Yaz Okulu */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-amber-400" />
                    <h2 className="text-sm font-bold text-white">
                      Yaz Okulu Modu
                    </h2>
                  </div>
                  <button
                    onClick={() =>
                      updateStore({
                        ...data,
                        summerSchool: {
                          ...data.summerSchool,
                          enabled: !data.summerSchool.enabled,
                        },
                      })
                    }
                    className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                      data.summerSchool.enabled
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {data.summerSchool.enabled ? "Aktif" : "Kapalı"}
                  </button>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span>Varsayılan Hafta:</span>
                  {[3, 4, 5, 6, 7, 8].map((w) => (
                    <button
                      key={w}
                      onClick={() =>
                        updateStore({
                          ...data,
                          summerSchool: { ...data.summerSchool, defaultWeeks: w },
                        })
                      }
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        data.summerSchool.defaultWeeks === w
                          ? "bg-amber-500 text-slate-950"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {w} Hf
                    </button>
                  ))}
                </div>
              </div>

              {/* Haftalık Erişim Kilidi */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-sky-400" />
                    <h2 className="text-sm font-bold text-white">
                      Haftalık Erişim Kilidi
                    </h2>
                  </div>
                  <button
                    onClick={() =>
                      updateStore({
                        ...data,
                        weekAccess: {
                          ...data.weekAccess,
                          lockEnabled: !data.weekAccess.lockEnabled,
                        },
                      })
                    }
                    className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                      data.weekAccess.lockEnabled
                        ? "bg-sky-500 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {data.weekAccess.lockEnabled ? "Lig Kilidi Aktif" : "Tüm Haftalar Açık"}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                  <span>Aktif Canlı Lig Haftası:</span>
                  <input
                    type="range"
                    min={1}
                    max={TOTAL_WEEKS}
                    value={data.weekAccess.maxUnlockedWeek}
                    onChange={(e) =>
                      updateStore({
                        ...data,
                        weekAccess: {
                          ...data.weekAccess,
                          maxUnlockedWeek: Number(e.target.value),
                        },
                      })
                    }
                    className="flex-1 accent-sky-400"
                  />
                  <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-extrabold text-emerald-300">
                    Canlı: {data.weekAccess.maxUnlockedWeek}. Hafta
                  </span>
                  {data.weekAccess.maxUnlockedWeek < TOTAL_WEEKS && (
                    <button
                      type="button"
                      onClick={() =>
                        updateStore({
                          ...data,
                          weekAccess: {
                            ...data.weekAccess,
                            lockEnabled: true,
                            maxUnlockedWeek: data.weekAccess.maxUnlockedWeek + 1,
                          },
                        })
                      }
                      className="rounded-lg bg-sky-600 px-2.5 py-1 font-extrabold text-white hover:bg-sky-500 transition"
                    >
                      +1 Hafta Aç
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  {data.weekAccess.maxUnlockedWeek === 1 ? (
                    <>
                      Lig Kilidi aktifken: <strong>1. hafta</strong> Canlı Lig, <strong>2. hafta ve sonrası</strong> Kilitli olur.
                    </>
                  ) : (
                    <>
                      Lig Kilidi aktifken: <strong>1–{data.weekAccess.maxUnlockedWeek - 1}. haftalar</strong> Antrenman Modu (sıralama dondurulur), <strong>{data.weekAccess.maxUnlockedWeek}. hafta</strong> Canlı Lig, sonraki haftalar Kilitli olur.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* JSON Backup & Restore */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Veri Yedeği (JSON Dışa / İçe Aktar)
                </h3>
                <p className="text-xs text-slate-400">
                  Tüm öğretmen, öğrenci, okul, puan ve site ayarlarını bilgisayarına yedekle veya geri yükle.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={exportAllJson}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  <Download className="h-4 w-4" />
                  Yedek İndir (.json)
                </button>
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700">
                  <Upload className="h-4 w-4" />
                  Yedek Yükle
                  <input
                    type="file"
                    accept="application/json"
                    onChange={importAllJson}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
}
