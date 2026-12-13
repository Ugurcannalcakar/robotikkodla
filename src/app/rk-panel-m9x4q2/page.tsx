"use client";

import { useEffect, useState } from "react";
import {
  GraduationCap,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  PlatformData,
  StudentAccount,
  TeacherAccount,
  loadPlatformData,
  savePlatformData,
} from "@/lib/platformStore";

export default function PrivateAdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [data, setData] = useState<PlatformData>({
    teachers: [],
    students: [],
    summerSchool: { enabled: false, defaultWeeks: 4 },
    weekAccess: { lockEnabled: false, maxUnlockedWeek: 37 },
    weeklyScores: [],
  });
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"teachers" | "students">("teachers");

  // Teacher form
  const [tName, setTName] = useState("");
  const [tSchool, setTSchool] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tPassword, setTPassword] = useState("");

  // Student form
  const [sName, setSName] = useState("");
  const [sClass, setSClass] = useState("");
  const [sUsername, setSUsername] = useState("");
  const [sPassword, setSPassword] = useState("");
  const [sLevel, setSLevel] = useState<StudentAccount["level"]>("Okul Öncesi");
  const [sTeacherId, setSTeacherId] = useState("");

  useEffect(() => {
    fetch("/api/rk-auth")
      .then((r) => r.json())
      .then((res: { authenticated?: boolean; configured?: boolean }) => {
        setConfigured(res.configured !== false);
        setAuthenticated(Boolean(res.authenticated));
        if (res.authenticated) {
          const loaded = loadPlatformData();
          setData(loaded);
          if (loaded.teachers.length > 0) {
            setSTeacherId(loaded.teachers[0].id);
          }
        }
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, []);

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
      const loaded = loadPlatformData();
      setData(loaded);
      if (loaded.teachers.length > 0) {
        setSTeacherId(loaded.teachers[0].id);
      }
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

  function handleAddTeacher(e: React.FormEvent) {
    e.preventDefault();
    if (!tName.trim() || !tEmail.trim() || !tPassword.trim()) return;
    const newTeacher: TeacherAccount = {
      id: `t-${Date.now()}`,
      name: tName.trim(),
      school: tSchool.trim() || "Belirtilmedi",
      email: tEmail.trim(),
      password: tPassword.trim(),
      credits: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = { ...data, teachers: [newTeacher, ...data.teachers] };
    updateStore(next);
    if (!sTeacherId) setSTeacherId(newTeacher.id);
    setTName("");
    setTSchool("");
    setTEmail("");
    setTPassword("");
  }

  function handleDeleteTeacher(id: string) {
    if (!window.confirm("Bu öğretmeni silmek istediğinize emin misiniz?")) return;
    const next: PlatformData = {
      ...data,
      teachers: data.teachers.filter((t) => t.id !== id),
    };
    updateStore(next);
  }

  function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!sName.trim() || !sUsername.trim() || !sPassword.trim()) return;
    const newStudent: StudentAccount = {
      id: `s-${Date.now()}`,
      teacherId: sTeacherId || data.teachers[0]?.id || "t-demo",
      name: sName.trim(),
      className: sClass.trim() || "Genel",
      username: sUsername.trim().toLowerCase(),
      password: sPassword.trim(),
      level: sLevel,
      stars: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const next = { ...data, students: [newStudent, ...data.students] };
    updateStore(next);
    setSName("");
    setSClass("");
    setSUsername("");
    setSPassword("");
  }

  function handleDeleteStudent(id: string) {
    if (!window.confirm("Bu öğrenciyi silmek istediğinize emin misiniz?")) return;
    const next: PlatformData = {
      ...data,
      students: data.students.filter((s) => s.id !== id),
    };
    updateStore(next);
  }

  if (!authChecked) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
        <p className="text-sm font-medium text-slate-500">Doğrulanıyor...</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-7 shadow-lg">
          <div className="mb-5 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">Özel Yönetim Girişi</h1>
            <p className="mt-1 text-xs text-slate-500">
              Bu sayfa yalnızca site yöneticisine açıktır.
            </p>
          </div>

          {!configured && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <strong>Kurulum gerekli:</strong> Vercel panelinde{" "}
              <code>Settings → Environment Variables</code> bölümüne{" "}
              <code>ADMIN_PASSWORD</code> ekleyip yeniden deploy edin.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Yönetici Şifresi
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Şifrenizi girin"
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                required
              />
            </div>

            {authError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const filteredTeachers = data.teachers.filter(
    (t) =>
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.school.toLowerCase().includes(q)
  );
  const filteredStudents = data.students.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.username.toLowerCase().includes(q) ||
      s.className.toLowerCase().includes(q)
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Güvenli Yönetici Paneli
          </div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            robotikkodla.com Kontrol Merkezi
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Öğretmen ve öğrenci ekleyin, silin veya arayın. (Veriler Supabase bağlanana kadar tarayıcı yerel belleğinde saklanır.)
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          <LogOut className="h-4 w-4" />
          Çıkış Yap
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Kayıtlı Öğretmen</p>
          <p className="mt-1 flex items-center gap-2 text-3xl font-extrabold text-slate-900">
            <GraduationCap className="h-6 w-6 text-indigo-600" /> {data.teachers.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Kayıtlı Öğrenci</p>
          <p className="mt-1 flex items-center gap-2 text-3xl font-extrabold text-slate-900">
            <Users className="h-6 w-6 text-emerald-600" /> {data.students.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Aktif Oyun / Görev</p>
          <p className="mt-1 text-3xl font-extrabold text-indigo-600">525</p>
        </div>
      </div>

      {/* Yaz Okulu Kontrolü */}
      <div className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900">
            ☀️ Yaz Okulu Modülü (İsteğe Bağlı)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Aktif edildiğinde <code>/haftalik-plan</code> sayfasında <strong>Yaz Okulu (3–8 Hafta)</strong> seçeneği görünür ve öğretmenler kendi hafta sayısını seçebilir.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={data.summerSchool.defaultWeeks}
            onChange={(e) =>
              updateStore({
                ...data,
                summerSchool: {
                  ...data.summerSchool,
                  defaultWeeks: Number(e.target.value),
                },
              })
            }
            className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          >
            {[3, 4, 5, 6, 7, 8].map((w) => (
              <option key={w} value={w}>
                Varsayılan: {w} Hafta
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              updateStore({
                ...data,
                summerSchool: {
                  ...data.summerSchool,
                  enabled: !data.summerSchool.enabled,
                },
              })
            }
            className={`rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-sm transition ${
              data.summerSchool.enabled
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-slate-700 hover:bg-slate-800"
            }`}
          >
            {data.summerSchool.enabled ? "Aktif (Kapat)" : "Pasif (Aktif Et)"}
          </button>
        </div>
      </div>

      {/* Hafta Erişim Kilidi */}
      <div className="flex flex-col gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-extrabold text-slate-900">
            🔒 Hafta Erişim Kilidi (İsteğe Bağlı)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Aktif edildiğinde öğrenciler yalnızca seçtiğiniz haftaya kadar olan görevleri çözebilir; sonraki haftalar kilitli görünür.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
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
            className="rounded-xl border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
          >
            {Array.from({ length: 37 }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>
                Açık: 1 – {w}. Hafta
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              updateStore({
                ...data,
                weekAccess: {
                  ...data.weekAccess,
                  lockEnabled: !data.weekAccess.lockEnabled,
                },
              })
            }
            className={`rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-sm transition ${
              data.weekAccess.lockEnabled
                ? "bg-indigo-600 hover:bg-indigo-700"
                : "bg-slate-700 hover:bg-slate-800"
            }`}
          >
            {data.weekAccess.lockEnabled ? "Kilit Aktif (Kapat)" : "Tüm Haftalar Açık"}
          </button>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            onClick={() => setActiveTab("teachers")}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              activeTab === "teachers"
                ? "bg-indigo-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Öğretmenler ({data.teachers.length})
          </button>
          <button
            onClick={() => setActiveTab("students")}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
              activeTab === "students"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Öğrenciler ({data.students.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="İsim, okul veya kullanıcı adı ara..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {activeTab === "teachers" ? (
        <div className="space-y-6">
          {/* Add Teacher Form */}
          <form
            onSubmit={handleAddTeacher}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
              <UserPlus className="h-4 w-4 text-indigo-600" />
              Yeni Öğretmen Ekle
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="Ad Soyad *"
                required
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <input
                value={tSchool}
                onChange={(e) => setTSchool(e.target.value)}
                placeholder="Okul / Kurum"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <input
                type="email"
                value={tEmail}
                onChange={(e) => setTEmail(e.target.value)}
                placeholder="E-posta *"
                required
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <input
                type="text"
                value={tPassword}
                onChange={(e) => setTPassword(e.target.value)}
                placeholder="Şifre *"
                required
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Ekle
              </button>
            </div>
          </form>

          {/* Teachers Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Öğretmen</th>
                    <th className="px-5 py-3">Okul / Kurum</th>
                    <th className="px-5 py-3">E-posta</th>
                    <th className="px-5 py-3">Kayıt Tarihi</th>
                    <th className="px-5 py-3 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredTeachers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                        Öğretmen bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    filteredTeachers.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-bold text-slate-900">{t.name}</td>
                        <td className="px-5 py-3 text-slate-600">{t.school}</td>
                        <td className="px-5 py-3 text-slate-600">{t.email}</td>
                        <td className="px-5 py-3 text-slate-500">{t.createdAt}</td>
                        <td className="px-5 py-3 text-right">
                          <button
                            onClick={() => handleDeleteTeacher(t.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Sil
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Add Student Form */}
          <form
            onSubmit={handleAddStudent}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
              <UserPlus className="h-4 w-4 text-emerald-600" />
              Yeni Öğrenci Ekle
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <input
                value={sName}
                onChange={(e) => setSName(e.target.value)}
                placeholder="Ad Soyad *"
                required
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <input
                value={sClass}
                onChange={(e) => setSClass(e.target.value)}
                placeholder="Sınıf (örn. 3-A)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <input
                value={sUsername}
                onChange={(e) => setSUsername(e.target.value)}
                placeholder="Kullanıcı adı *"
                required
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <input
                value={sPassword}
                onChange={(e) => setSPassword(e.target.value)}
                placeholder="Şifre *"
                required
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <select
                value={sLevel}
                onChange={(e) => setSLevel(e.target.value as StudentAccount["level"])}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
              >
                <option value="Okul Öncesi">Okul Öncesi</option>
                <option value="İlkokul">İlkokul</option>
                <option value="Ortaokul">Ortaokul</option>
                <option value="Lise">Lise</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                Ekle
              </button>
            </div>
          </form>

          {/* Students Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Öğrenci</th>
                    <th className="px-5 py-3">Kademe / Sınıf</th>
                    <th className="px-5 py-3">Kullanıcı Adı</th>
                    <th className="px-5 py-3">Yıldız</th>
                    <th className="px-5 py-3 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                        Öğrenci bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-bold text-slate-900">{s.name}</td>
                        <td className="px-5 py-3 text-slate-600">
                          {s.level} • {s.className}
                        </td>
                        <td className="px-5 py-3 font-mono text-indigo-700">{s.username}</td>
                        <td className="px-5 py-3 font-bold text-amber-600">⭐ {s.stars}</td>
                        <td className="px-5 py-3 text-right">
                          <button
                            onClick={() => handleDeleteStudent(s.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Sil
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
