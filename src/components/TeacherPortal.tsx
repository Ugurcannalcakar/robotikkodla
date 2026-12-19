"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, Check, Gauge, GraduationCap, Lock, LogOut, Mail, Pencil, Printer, ShieldCheck, Star, Trash2, Trophy, UserCheck, UserPlus, Users, X } from "lucide-react";
import {
  PlatformData,
  StudentAccount,
  TeacherAccount,
  containsProfanity,
  getActiveStudent,
  getActiveTeacher,
  loadPlatformData,
  saveBestWeeklyAttempt,
  savePlatformData,
  setActiveStudent,
  setActiveTeacher,
} from "@/lib/platformStore";
import { TOTAL_WEEKS } from "@/lib/proceduralEngine";

export function TeacherPortal() {
  const [data, setData] = useState<PlatformData>({
    teachers: [],
    students: [],
    summerSchool: { enabled: false, defaultWeeks: 4 },
    weekAccess: { lockEnabled: false, maxUnlockedWeek: TOTAL_WEEKS },
    weeklyScores: [],
  });
  const [mode, setMode] = useState<"teacher" | "student">("teacher");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const [currentTeacher, setCurrentTeacher] = useState<TeacherAccount | null>(null);
  const [currentStudent, setCurrentStudent] = useState<StudentAccount | null>(null);
  const [msg, setMsg] = useState("");

  // Teacher auth forms
  const [tName, setTName] = useState("");
  const [tSchool, setTSchool] = useState("");
  const [tEmail, setTEmail] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tPass, setTPass] = useState("");

  // Add student form
  const [sName, setSName] = useState("");
  const [sSchool, setSSchool] = useState("");
  const [sPhone, setSPhone] = useState("");
  const [sClass, setSClass] = useState("3-A");
  const [sLevel, setSLevel] = useState<StudentAccount["level"]>("İlkokul");
  const [sUser, setSUser] = useState("");
  const [sPass, setSPass] = useState("1234");
  const [classFilter, setClassFilter] = useState<string>("all");

  // Student login & self-register form
  const [studentAuthMode, setStudentAuthMode] = useState<"login" | "register">("login");
  const [slUser, setSlUser] = useState("");
  const [slPass, setSlPass] = useState("");
  const [srName, setSrName] = useState("");
  const [srSchool, setSrSchool] = useState("");
  const [srPhone, setSrPhone] = useState("");
  const [srClass, setSrClass] = useState("3-A");
  const [srLevel, setSrLevel] = useState<StudentAccount["level"]>("İlkokul");
  const [srUser, setSrUser] = useState("");
  const [srPass, setSrPass] = useState("");
  const [pendingMsg, setPendingMsg] = useState("");

  useEffect(() => {
    const loaded = loadPlatformData();
    setData(loaded);
    const active = getActiveStudent();
    const activeT = getActiveTeacher();
    if (active) {
      const freshS = loaded.students.find((s) => s.id === active.id) ?? active;
      setCurrentStudent(freshS);
    } else if (activeT) {
      const freshT = loaded.teachers.find((t) => t.id === activeT.id) ?? activeT;
      setCurrentTeacher(freshT);
    }
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("mode") === "student") setMode("student");
    } catch {
      // ignore
    }
  }, []);

  const claimPendingScore = (student: StudentAccount) => {
    try {
      const raw = localStorage.getItem("rk_pending_score_v1");
      if (!raw) return;
      const p = JSON.parse(raw) as {
        week: number;
        attemptPoints: number;
        completedCount: number;
        totalTimeMs: number;
      };
      if (p && p.attemptPoints > 0) {
        saveBestWeeklyAttempt({
          student,
          week: p.week,
          attemptPoints: p.attemptPoints,
          completedCount: p.completedCount,
          totalTimeMs: p.totalTimeMs,
        });
        setData(loadPlatformData());
        setPendingMsg(
          `🎉 ${p.attemptPoints.toLocaleString("tr-TR")} puanın ${p.week}. Haftanın En İyileri tablosuna kaydedildi!`
        );
      }
      localStorage.removeItem("rk_pending_score_v1");
    } catch {
      // ignore
    }
  };

  const persist = (next: PlatformData) => {
    setData(next);
    savePlatformData(next);
  };

  const handleTeacherLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const fresh = loadPlatformData();
    setData(fresh);
    const found = fresh.teachers.find(
      (t) => t.email.toLowerCase() === tEmail.trim().toLowerCase() && t.password === tPass
    );
    if (!found) {
      setMsg("Hatalı e-posta veya şifre. Henüz hesabınız yoksa Kayıt Ol sekmesinden yeni üyelik oluşturabilirsiniz.");
      return;
    }
    setActiveStudent(null);
    setCurrentStudent(null);
    setCurrentTeacher(found);
    setActiveTeacher(found);
    setMsg("");
  };

  const handleTeacherRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const fresh = loadPlatformData();
    if (!tName.trim() || !tEmail.trim() || !tPhone.trim() || !tPass.trim()) {
      setMsg("Lütfen ad soyad, e-posta, telefon ve şifre alanlarını doldurun.");
      return;
    }
    if (fresh.teachers.some((t) => t.email.toLowerCase() === tEmail.trim().toLowerCase())) {
      setMsg("Bu e-posta zaten kayıtlı.");
      return;
    }
    const newT: TeacherAccount = {
      id: `t-${Date.now()}`,
      name: tName.trim(),
      school: tSchool.trim() || "Bağımsız Öğretmen",
      email: tEmail.trim().toLowerCase(),
      phone: tPhone.trim(),
      password: tPass,
      credits: 50,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persist({ ...fresh, teachers: [...fresh.teachers, newT] });
    setActiveStudent(null);
    setCurrentStudent(null);
    setCurrentTeacher(newT);
    setActiveTeacher(newT);
    setMsg("");
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeacher || !sName.trim()) return;
    const fresh = loadPlatformData();
    const generatedFromName = sName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9çğıöşü]+/g, ".")
      .replace(/^\.+|\.+$/g, "");
    const autoUser = (
      sUser.trim().toLowerCase().replace(/\s+/g, ".") ||
      generatedFromName ||
      `ogrenci.${Date.now().toString().slice(-4)}`
    );
    if (containsProfanity(autoUser)) {
      setMsg("Bu kullanıcı adı uygunsuz ifadeler içeriyor. Lütfen başka bir kullanıcı adı seçin.");
      return;
    }
    if (fresh.students.some((s) => s.username.toLowerCase() === autoUser)) {
      setMsg(`"${autoUser}" kullanıcı adı zaten kayıtlı. Lütfen farklı bir kullanıcı adı girin.`);
      return;
    }
    const newS: StudentAccount = {
      id: `s-${Date.now()}`,
      teacherId: currentTeacher.id,
      name: sName.trim(),
      school: sSchool.trim() || currentTeacher.school,
      phone: sPhone.trim() || undefined,
      className: sClass.trim() || "1-A",
      username: autoUser,
      password: sPass.trim() || "1234",
      level: sLevel,
      stars: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persist({ ...fresh, students: [...fresh.students, newS] });
    setSName("");
    setSSchool("");
    setSPhone("");
    setSUser("");
    setSPass("1234");
    setMsg("");
  };

  const removeStudent = (id: string) => {
    const target = data.students.find((s) => s.id === id);
    if (target && !window.confirm(`${target.name} adlı öğrenciyi silmek istediğinize emin misiniz?`)) {
      return;
    }
    const fresh = loadPlatformData();
    persist({ ...fresh, students: fresh.students.filter((s) => s.id !== id) });
    if (getActiveStudent()?.id === id) {
      setActiveStudent(null);
    }
  };

  const [editingStudent, setEditingStudent] = useState<StudentAccount | null>(null);

  const saveEditedStudent = () => {
    if (!editingStudent || !editingStudent.name.trim() || !editingStudent.username.trim()) return;
    const cleanUser = editingStudent.username.trim().toLowerCase().replace(/\s+/g, ".");
    if (containsProfanity(cleanUser)) {
      setMsg("Bu kullanıcı adı uygunsuz ifadeler içeriyor. Lütfen başka bir kullanıcı adı seçin.");
      return;
    }
    const fresh = loadPlatformData();
    if (
      fresh.students.some(
        (s) => s.id !== editingStudent.id && s.username.toLowerCase() === cleanUser
      )
    ) {
      setMsg(`"${cleanUser}" kullanıcı adı başka bir öğrenciye ait.`);
      return;
    }
    let updatedAccount: StudentAccount | null = null;
    const updated = fresh.students.map((s) => {
      if (s.id !== editingStudent.id) return s;
      updatedAccount = {
        ...editingStudent,
        name: editingStudent.name.trim(),
        school: editingStudent.school?.trim() || s.school,
        className: editingStudent.className.trim() || "1-A",
        username: cleanUser,
        password: editingStudent.password.trim() || s.password,
      };
      return updatedAccount;
    });
    persist({ ...fresh, students: updated });
    if (updatedAccount && getActiveStudent()?.id === editingStudent.id) {
      setActiveStudent(updatedAccount);
    }
    setEditingStudent(null);
    setMsg("");
  };

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const fresh = loadPlatformData();
    setData(fresh);
    const found = fresh.students.find(
      (s) => s.username.toLowerCase() === slUser.trim().toLowerCase() && s.password === slPass
    );
    if (!found) {
      setMsg("Kullanıcı adı veya şifre hatalı. Hesabın yoksa Kayıt Ol sekmesinden hemen üye olabilirsin.");
      return;
    }
    setActiveTeacher(null);
    setCurrentTeacher(null);
    setCurrentStudent(found);
    setActiveStudent(found);
    claimPendingScore(found);
    setMsg("");
    try {
      const rt = new URLSearchParams(window.location.search).get("returnTo");
      if (rt && rt.startsWith("/") && !rt.startsWith("//")) {
        window.location.href = rt;
      }
    } catch {
      // ignore
    }
  };

  const handleStudentRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const fresh = loadPlatformData();
    if (!srName.trim() || !srUser.trim() || !srPass.trim()) {
      setMsg("Lütfen ad soyad, kullanıcı adı ve şifre girin.");
      return;
    }
    const cleanUser = srUser.trim().toLowerCase().replace(/\s+/g, ".");
    if (containsProfanity(cleanUser)) {
      setMsg("Bu kullanıcı adı uygunsuz ifadeler içeriyor. Lütfen başka bir kullanıcı adı seçin.");
      return;
    }
    if (fresh.students.some((s) => s.username.toLowerCase() === cleanUser)) {
      setMsg("Bu kullanıcı adı zaten alınmış. Başka bir tane deneyin.");
      return;
    }
    const newS: StudentAccount = {
      id: `s-${Date.now()}`,
      teacherId: "self",
      name: srName.trim(),
      school: srSchool.trim() || "Bağımsız",
      phone: srPhone.trim() || undefined,
      className: srClass.trim() || "Bağımsız",
      username: cleanUser,
      password: srPass.trim(),
      level: srLevel,
      stars: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persist({ ...fresh, students: [...fresh.students, newS] });
    setActiveTeacher(null);
    setCurrentTeacher(null);
    setCurrentStudent(newS);
    setActiveStudent(newS);
    claimPendingScore(newS);
    setMsg("");
    try {
      const rt = new URLSearchParams(window.location.search).get("returnTo");
      if (rt && rt.startsWith("/") && !rt.startsWith("//")) {
        window.location.href = rt;
      }
    } catch {
      // ignore
    }
  };

  const levelHref = (lvl: StudentAccount["level"]) =>
    lvl === "Okul Öncesi" ? "/okul-oncesi" : lvl === "İlkokul" ? "/ilkokul" : lvl === "Ortaokul" ? "/ortaokul" : "/lise";

  const myStudents = currentTeacher
    ? data.students.filter((s) => s.teacherId === currentTeacher.id)
    : [];
  const myClasses = Array.from(new Set(myStudents.map((s) => s.className))).sort();
  const filteredMyStudents =
    classFilter === "all"
      ? myStudents
      : myStudents.filter((s) => s.className === classFilter);

  return (
    <div className="space-y-6">
      {/* Split-Screen Auth View (when not logged in) */}
      {!currentTeacher && !currentStudent && (
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-12">
          {/* Left Brand & Features Column */}
          <div className="lg:col-span-6 flex flex-col justify-between bg-gradient-to-br from-[#eef5ff] via-[#f7faff] to-white p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-slate-200/70 space-y-6">
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f2942] leading-tight">
                Türkiye&apos;nin <br />
                <span className="text-sky-600">ROBOTİK KODLAMA</span> <br />
                Platformu
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Maarif Modeli ile uyumlu, K-12 arası öğrenciler için eğlenceli, etkileşimli ve güçlü bir kodlama deneyimi.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
              <div className="sm:col-span-7 space-y-2.5">
                {[
                  {
                    icon: GraduationCap,
                    title: "Haftalık Kodlama Ligi",
                    desc: "Müfredata tam uyumlu içerikler",
                    color: "text-sky-600 bg-sky-50",
                  },
                  {
                    icon: Star,
                    title: "Seviye Seviye Gelişim",
                    desc: "Okul öncesinden liseye 4 kademe",
                    color: "text-amber-500 bg-amber-50",
                  },
                  {
                    icon: BarChart3,
                    title: "Otomatik Gelişim Karnesi",
                    desc: "Performans takibi ve raporlama",
                    color: "text-emerald-600 bg-emerald-50",
                  },
                  {
                    icon: Users,
                    title: "Öğretmen & Öğrenci Paneli",
                    desc: "Kolay sınıf yönetimi ve takip",
                    color: "text-violet-600 bg-violet-50",
                  },
                ].map((feat) => {
                  const FIcon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-sm"
                    >
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${feat.color}`}>
                        <FIcon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-slate-900">{feat.title}</div>
                        <div className="text-[11px] text-slate-500">{feat.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden sm:flex sm:col-span-5 justify-center items-center">
                <img
                  src="/images/hero-robot.png"
                  alt="RobotikKodla Maskot"
                  className="h-auto w-full max-w-[190px] object-contain drop-shadow-[0_12px_20px_rgba(15,41,66,0.14)]"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-sky-200/80 bg-white/90 px-4 py-3 shadow-sm">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-[#0f2942]">
                  Güvenli • Reklamsız • Her Yerden Erişim
                </div>
                <div className="text-[11px] text-slate-500">
                  Tarayıcı üzerinden, hiçbir kurulum gerektirmez.
                </div>
              </div>
            </div>
          </div>

          {/* Right Auth Form Column */}
          <div className="lg:col-span-6 flex flex-col justify-center bg-white p-6 sm:p-10 space-y-5">
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-extrabold text-[#0f2942]">
                Öğretmen &amp; Öğrenci <span className="text-sky-600">Paneli</span>
              </h1>
              <p className="text-xs text-slate-500">
                Hesabınıza giriş yaparak platforma devam edin.
              </p>
            </div>

            {/* Segmented Mode Switch */}
            <div className="grid grid-cols-2 rounded-2xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => { setMode("teacher"); setMsg(""); }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition ${
                  mode === "teacher" ? "bg-sky-600 text-white shadow" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <GraduationCap className="h-4 w-4" /> Öğretmen Girişi
              </button>
              <button
                type="button"
                onClick={() => { setMode("student"); setMsg(""); }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition ${
                  mode === "student" ? "bg-sky-600 text-white shadow" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <UserCheck className="h-4 w-4" /> Öğrenci Girişi
              </button>
            </div>

            {msg && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
                {msg}
              </p>
            )}

            {/* Teacher Auth */}
            {mode === "teacher" && (
              <div className="space-y-4">
                {authMode === "login" ? (
                  <form onSubmit={handleTeacherLogin} className="space-y-3.5">
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={tEmail}
                        onChange={(e) => setTEmail(e.target.value)}
                        placeholder="E-posta adresiniz"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        value={tPass}
                        onChange={(e) => setTPass(e.target.value)}
                        placeholder="Şifreniz"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-sky-600 py-3 text-sm font-extrabold text-white shadow-md shadow-sky-600/20 hover:bg-sky-700 transition"
                    >
                      Giriş Yap
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleTeacherRegister} className="space-y-3">
                    <input value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Ad Soyad *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                    <input value={tSchool} onChange={(e) => setTSchool(e.target.value)} placeholder="Okul / Kurum Adı *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                    <input type="email" value={tEmail} onChange={(e) => setTEmail(e.target.value)} placeholder="E-posta *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                    <input type="tel" value={tPhone} onChange={(e) => setTPhone(e.target.value)} placeholder="Telefon Numarası (05xx...) *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                    <input type="password" value={tPass} onChange={(e) => setTPass(e.target.value)} placeholder="Şifre *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                    <button type="submit" className="w-full rounded-xl bg-sky-600 py-3 text-sm font-extrabold text-white shadow-md hover:bg-sky-700 transition">
                      Kayıt Ol ve Başla
                    </button>
                  </form>
                )}
                <div className="border-t border-slate-100 pt-3 text-center text-xs text-slate-500">
                  {authMode === "login" ? (
                    <>
                      Hesabınız yok mu?{" "}
                      <button type="button" onClick={() => { setAuthMode("register"); setMsg(""); }} className="font-bold text-sky-600 hover:underline">
                        Kayıt Olun
                      </button>
                    </>
                  ) : (
                    <>
                      Zaten hesabınız var mı?{" "}
                      <button type="button" onClick={() => { setAuthMode("login"); setMsg(""); }} className="font-bold text-sky-600 hover:underline">
                        Giriş Yapın
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Student Auth */}
            {mode === "student" && (
              <div className="space-y-4">
                <form
                  onSubmit={studentAuthMode === "login" ? handleStudentLogin : handleStudentRegister}
                  className="space-y-3.5"
                >
                  {studentAuthMode === "login" ? (
                    <>
                      <div className="relative">
                        <UserCheck className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          value={slUser}
                          onChange={(e) => setSlUser(e.target.value)}
                          placeholder="Kullanıcı adınız"
                          required
                          className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="password"
                          value={slPass}
                          onChange={(e) => setSlPass(e.target.value)}
                          placeholder="Şifreniz"
                          required
                          className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-sky-600 py-3 text-sm font-extrabold text-white shadow-md shadow-sky-600/20 hover:bg-sky-700 transition"
                      >
                        Giriş Yap &amp; Başla
                      </button>
                    </>
                  ) : (
                    <>
                      <input value={srName} onChange={(e) => setSrName(e.target.value)} placeholder="Ad Soyad *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                      <div className="grid grid-cols-2 gap-2">
                        <input value={srSchool} onChange={(e) => setSrSchool(e.target.value)} placeholder="Okul Adı" className="rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3 py-2.5 text-sm" />
                        <input type="tel" value={srPhone} onChange={(e) => setSrPhone(e.target.value)} placeholder="Telefon (İsteğe bağlı)" className="rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3 py-2.5 text-sm" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input value={srClass} onChange={(e) => setSrClass(e.target.value)} placeholder="Sınıf (örn. 3-A)" className="rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3 py-2.5 text-sm" />
                        <select value={srLevel} onChange={(e) => setSrLevel(e.target.value as StudentAccount["level"])} className="rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 px-3 py-2.5 text-sm">
                          <option>Okul Öncesi</option>
                          <option>İlkokul</option>
                          <option>Ortaokul</option>
                          <option>Lise</option>
                        </select>
                      </div>
                      <input value={srUser} onChange={(e) => setSrUser(e.target.value)} placeholder="Kullanıcı adı (örn. ali.yilmaz) *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                      <input type="password" value={srPass} onChange={(e) => setSrPass(e.target.value)} placeholder="Şifre *" required className="w-full rounded-xl border border-slate-300 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 text-sm" />
                      <button type="submit" className="w-full rounded-xl bg-sky-600 py-3 text-sm font-extrabold text-white shadow-md hover:bg-sky-700 transition">
                        Kayıt Ol &amp; Puanı Kaydet
                      </button>
                    </>
                  )}
                </form>
                <div className="border-t border-slate-100 pt-3 text-center text-xs text-slate-500">
                  {studentAuthMode === "login" ? (
                    <>
                      Hesabınız yok mu?{" "}
                      <button type="button" onClick={() => { setStudentAuthMode("register"); setMsg(""); }} className="font-bold text-sky-600 hover:underline">
                        Yeni Öğrenci Kayıt
                      </button>
                    </>
                  ) : (
                    <>
                      Zaten hesabınız var mı?{" "}
                      <button type="button" onClick={() => { setStudentAuthMode("login"); setMsg(""); }} className="font-bold text-sky-600 hover:underline">
                        Giriş Yapın
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Logged-in Student Welcome */}
      {currentStudent && (
        <div className="rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-6 space-y-4">
          {pendingMsg && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-extrabold text-amber-900">
              {pendingMsg}
            </div>
          )}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-emerald-950">Hoş geldin, {currentStudent.name}!</h2>
              <p className="text-sm text-emerald-800">{currentStudent.className} • {currentStudent.level} • ⭐ {currentStudent.stars} Yıldız</p>
            </div>
            <button onClick={() => { setCurrentStudent(null); setActiveStudent(null); }} className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-700 border border-slate-200">
              <LogOut className="h-3.5 w-3.5" /> Çıkış
            </button>
          </div>
          {(() => {
            const myWeeks = data.weeklyScores
              .filter((w) => w.studentId === currentStudent.id)
              .sort((a, b) => a.week - b.week);
            const myTotalPoints = myWeeks.reduce((acc, s) => acc + s.points, 0);
            const myProgressPct = Math.min(100, Math.round((myWeeks.length / TOTAL_WEEKS) * 100));
            const myAvgSec =
              myWeeks.length > 0
                ? Math.round(myWeeks.reduce((acc, s) => acc + s.totalTimeMs, 0) / myWeeks.length / 1000)
                : 0;
            return (
              <div className="rounded-2xl border border-emerald-200 bg-white p-4 space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-indigo-50 px-2 py-2">
                    <div className="text-[11px] font-bold text-indigo-700">İlerleme</div>
                    <div className="text-base font-extrabold text-indigo-950">%{myProgressPct}</div>
                  </div>
                  <div className="rounded-xl bg-amber-50 px-2 py-2">
                    <div className="text-[11px] font-bold text-amber-700">Toplam Puan</div>
                    <div className="text-base font-extrabold text-amber-950">{myTotalPoints.toLocaleString("tr-TR")}</div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 px-2 py-2">
                    <div className="text-[11px] font-bold text-emerald-700">Ort. Hız</div>
                    <div className="text-base font-extrabold text-emerald-950">{myWeeks.length > 0 ? `${myAvgSec} sn` : "—"}</div>
                  </div>
                </div>
                {myWeeks.length > 0 && (
                  <>
                    <h3 className="text-sm font-extrabold text-slate-900">Haftalık Derecelerim</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {myWeeks.map((mw) => {
                        const ranked = data.weeklyScores
                          .filter((s) => s.week === mw.week)
                          .sort((a, b) => b.points - a.points || a.totalTimeMs - b.totalTimeMs);
                        const rank = ranked.findIndex((s) => s.studentId === currentStudent.id) + 1;
                        return (
                          <div key={mw.week} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                            <span className="font-bold text-slate-800">{mw.week}. Hafta • {mw.completedCount} görev</span>
                            <span className="font-extrabold text-indigo-700">
                              {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`} • {mw.points.toLocaleString("tr-TR")} p
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            );
          })()}
          <div className="flex flex-wrap gap-3">
            <Link
              href="/profil"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"
            >
              Detaylı Gelişim Panelim &amp; PDF Rapor <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/haftalik-plan?track=${currentStudent.level === "Okul Öncesi" ? "okul-oncesi" : currentStudent.level === "İlkokul" ? "ilkokul" : "ortaokul"}`}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
            >
              Haftalık Plan &amp; Puan Topla <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={levelHref(currentStudent.level)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700">
              {currentStudent.level} Oyunları <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Logged-in Teacher Dashboard */}
      {currentTeacher && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-900 p-6 text-white">
            <div>
              <h2 className="text-xl font-bold">{currentTeacher.name} — {currentTeacher.school}</h2>
              <p className="text-xs text-slate-300 mt-1">{currentTeacher.email} • Öğretmen Hesabı</p>
            </div>
            <button onClick={() => { setCurrentTeacher(null); setActiveTeacher(null); }} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold hover:bg-slate-700">
              <LogOut className="h-4 w-4" /> Çıkış Yap
            </button>
          </div>

          {msg && (
            <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
              {msg}
            </p>
          )}

          {/* Add Student Form */}
          <form onSubmit={handleAddStudent} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-indigo-600" /> Sınıfa Yeni Öğrenci Ekle
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
              <input value={sName} onChange={(e) => setSName(e.target.value)} placeholder="Öğrenci Ad Soyad *" required className="rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 px-3 py-2 text-xs" />
              <input value={sSchool} onChange={(e) => setSSchool(e.target.value)} placeholder="Okul Adı" className="rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 px-3 py-2 text-xs" />
              <input type="tel" value={sPhone} onChange={(e) => setSPhone(e.target.value)} placeholder="Telefon (İsteğe bağlı)" className="rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 px-3 py-2 text-xs" />
              <input value={sClass} onChange={(e) => setSClass(e.target.value)} placeholder="Sınıf (örn. 3-A)" className="rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 px-3 py-2 text-xs" />
              <select value={sLevel} onChange={(e) => setSLevel(e.target.value as StudentAccount["level"])} className="rounded-xl border border-slate-300 bg-white text-slate-900 px-3 py-2 text-xs">
                <option>Okul Öncesi</option>
                <option>İlkokul</option>
                <option>Ortaokul</option>
                <option>Lise</option>
              </select>
              <input value={sUser} onChange={(e) => setSUser(e.target.value)} placeholder="Kullanıcı adı (boş=oto)" className="rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 px-3 py-2 text-xs" />
              <input value={sPass} onChange={(e) => setSPass(e.target.value)} placeholder="Şifre" className="rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 px-3 py-2 text-xs" />
            </div>
            <button type="submit" className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700">
              + Öğrenci Ekle
            </button>
          </form>

          {/* Student List with Multi-Class Tabs */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-600" /> Öğrencilerim ({filteredMyStudents.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setClassFilter("all")}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    classFilter === "all"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Tüm Sınıflar ({myStudents.length})
                </button>
                {myClasses.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassFilter(cls)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      classFilter === cls
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {cls} ({myStudents.filter((s) => s.className === cls).length})
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr className="bg-slate-50 text-[11px] uppercase text-slate-500">
                    <th className="px-4 py-3">Ad Soyad</th>
                    <th className="px-4 py-3">Sınıf / Kademe</th>
                    <th className="px-4 py-3">Kullanıcı Adı</th>
                    <th className="px-4 py-3">Şifre</th>
                    <th className="px-4 py-3">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredMyStudents.map((s) => {
                    const isEditing = editingStudent?.id === s.id;
                    if (isEditing && editingStudent) {
                      return (
                        <tr key={s.id} className="bg-indigo-50/70">
                          <td className="px-3 py-2">
                            <input
                              value={editingStudent.name}
                              onChange={(e) =>
                                setEditingStudent({ ...editingStudent, name: e.target.value })
                              }
                              className="w-full rounded-lg border border-indigo-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex gap-1">
                              <input
                                value={editingStudent.className}
                                onChange={(e) =>
                                  setEditingStudent({ ...editingStudent, className: e.target.value })
                                }
                                className="w-16 rounded-lg border border-indigo-300 bg-white px-2 py-1 text-xs text-slate-900"
                              />
                              <select
                                value={editingStudent.level}
                                onChange={(e) =>
                                  setEditingStudent({
                                    ...editingStudent,
                                    level: e.target.value as StudentAccount["level"],
                                  })
                                }
                                className="rounded-lg border border-indigo-300 bg-white px-1.5 py-1 text-xs text-slate-900"
                              >
                                <option>Okul Öncesi</option>
                                <option>İlkokul</option>
                                <option>Ortaokul</option>
                                <option>Lise</option>
                              </select>
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <input
                              value={editingStudent.username}
                              onChange={(e) =>
                                setEditingStudent({ ...editingStudent, username: e.target.value })
                              }
                              className="w-full rounded-lg border border-indigo-300 bg-white px-2 py-1 text-xs font-mono text-indigo-700"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input
                              value={editingStudent.password}
                              onChange={(e) =>
                                setEditingStudent({ ...editingStudent, password: e.target.value })
                              }
                              className="w-24 rounded-lg border border-indigo-300 bg-white px-2 py-1 text-xs font-mono text-slate-800"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={saveEditedStudent}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-500"
                                title="Kaydet"
                              >
                                <Check className="h-3.5 w-3.5" /> Kaydet
                              </button>
                              <button
                                onClick={() => setEditingStudent(null)}
                                className="inline-flex items-center rounded-lg bg-slate-200 px-2 py-1 text-xs font-bold text-slate-700 hover:bg-slate-300"
                                title="İptal"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                    return (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-900">{s.name}</td>
                        <td className="px-4 py-3 text-slate-600">{s.className} • {s.level}</td>
                        <td className="px-4 py-3 font-mono text-indigo-700">{s.username}</td>
                        <td className="px-4 py-3 font-mono text-slate-700">{s.password}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingStudent({ ...s })}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                              title="Düzenle"
                            >
                              <Pencil className="h-3.5 w-3.5" /> Düzenle
                            </button>
                            <button onClick={() => removeStudent(s.id)} className="text-rose-600 hover:text-rose-800" title="Sil">
                              <Trash2 className="h-4 w-4" />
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

          {/* Detailed Visual Class Analytics & PDF Export */}
          {(() => {
            const studentMetrics = filteredMyStudents.map((st) => {
              const stScores = data.weeklyScores.filter(
                (ws) => ws.studentId === st.id
              );
              const weeksDone = stScores.length;
              const progressPct = Math.min(100, Math.round((weeksDone / TOTAL_WEEKS) * 100));
              const totalPoints = stScores.reduce((acc, s) => acc + s.points, 0);
              const totalTasks = stScores.reduce(
                (acc, s) => acc + s.completedCount,
                0
              );
              const avgSec =
                weeksDone > 0
                  ? Math.round(
                      stScores.reduce((acc, s) => acc + s.totalTimeMs, 0) /
                        weeksDone /
                        1000
                    )
                  : 0;
              const latestWeek =
                weeksDone > 0 ? Math.max(...stScores.map((s) => s.week)) : 0;
              return {
                student: st,
                weeksDone,
                progressPct,
                totalPoints,
                totalTasks,
                avgSec,
                latestWeek,
              };
            });

            const avgProgressPct =
              studentMetrics.length > 0
                ? Math.round(
                    studentMetrics.reduce((a, b) => a + b.progressPct, 0) /
                      studentMetrics.length
                  )
                : 0;
            const activeSpeedList = studentMetrics.filter((m) => m.avgSec > 0);
            const classAvgSec =
              activeSpeedList.length > 0
                ? Math.round(
                    activeSpeedList.reduce((a, b) => a + b.avgSec, 0) /
                      activeSpeedList.length
                  )
                : 0;
            const totalClassTasks = studentMetrics.reduce(
              (a, b) => a + b.totalTasks,
              0
            );
            const topStudent = [...studentMetrics].sort(
              (a, b) => b.totalPoints - a.totalPoints
            )[0];

            return (
              <div className="rounded-3xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
                {/* Print-only Header */}
                <div className="hidden print:block border-b border-slate-300 pb-3 mb-3">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    robotikkodla.com — Sınıf &amp; Öğrenci Gelişim Analiz Raporu
                  </h2>
                  <p className="text-xs text-slate-600">
                    Öğretmen: {currentTeacher.name} ({currentTeacher.school}) •
                    Sınıf: {classFilter === "all" ? "Tüm Sınıflar" : classFilter} •
                    Tarih: {new Date().toLocaleDateString("tr-TR")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                      <BarChart3 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Detaylı Sınıf &amp; Öğrenci Gelişim Analizi
                      </h3>
                      <p className="text-xs text-slate-500">
                        Tamamlama yüzdeleri, haftalık aşamalar, çözüm hızı ve puan karşılaştırması
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="print:hidden inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-600 transition shadow-sm"
                  >
                    <Printer className="h-4 w-4" />
                    Analizi PDF Olarak Kaydet / Yazdır
                  </button>
                </div>

                {/* 4 Visual Summary Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5">
                    <div className="text-[11px] font-bold text-indigo-700">
                      Sınıf Müfredat İlerlemesi
                    </div>
                    <div className="mt-1 text-2xl font-extrabold text-slate-900">
                      %{avgProgressPct}
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-indigo-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${Math.max(4, avgProgressPct)}%` }}
                      />
                    </div>
                  </div>
                  <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-sky-700">
                      <Gauge className="h-3.5 w-3.5" />
                      Ortalama Çözüm Hızı
                    </div>
                    <div className="mt-1 text-2xl font-extrabold text-slate-900">
                      {classAvgSec > 0 ? `${classAvgSec} sn` : "—"}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Haftalık ortalama süre
                    </div>
                  </div>
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5">
                    <div className="text-[11px] font-bold text-emerald-700">
                      Tamamlanan Görevler
                    </div>
                    <div className="mt-1 text-2xl font-extrabold text-slate-900">
                      {totalClassTasks}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {filteredMyStudents.length} öğrenci toplamı
                    </div>
                  </div>
                  <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-3.5">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                      <Trophy className="h-3.5 w-3.5" />
                      Sınıf Lideri
                    </div>
                    <div className="mt-1 text-sm font-extrabold text-slate-900 truncate">
                      {topStudent && topStudent.totalPoints > 0
                        ? topStudent.student.name
                        : "Henüz veri yok"}
                    </div>
                    <div className="text-[11px] font-bold text-amber-700 mt-0.5">
                      {topStudent && topStudent.totalPoints > 0
                        ? `${topStudent.totalPoints.toLocaleString("tr-TR")} Puan`
                        : "—"}
                    </div>
                  </div>
                </div>

                {/* Per-Student Visual Progress Bars */}
                <div className="space-y-2.5">
                  <div className="text-xs font-extrabold text-slate-700">
                    Öğrenci Bazlı Aşama, Hız ve Başarı Grafiği
                  </div>
                  {studentMetrics.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                      Bu sınıfta henüz öğrenci bulunmuyor.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {studentMetrics.map((m) => (
                        <div
                          key={m.student.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                                {m.student.name}
                              </span>
                              <span className="ml-2 rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                {m.student.className} • {m.student.level}
                              </span>
                            </div>
                            <span className="text-xs font-extrabold text-indigo-700">
                              {m.totalPoints.toLocaleString("tr-TR")} p
                            </span>
                          </div>

                          {/* Progress bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-bold text-slate-600">
                              <span>
                                Aşama:{" "}
                                {m.latestWeek > 0
                                  ? `${m.latestWeek}. Hafta (${m.weeksDone} hafta)`
                                  : "Başlangıç"}
                              </span>
                              <span>%{m.progressPct}</span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all"
                                style={{
                                  width: `${Math.max(4, m.progressPct)}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                            <span>Görev: {m.totalTasks}</span>
                            <span>
                              Ort. Hız:{" "}
                              <strong className="text-slate-700">
                                {m.avgSec > 0 ? `${m.avgSec} sn` : "—"}
                              </strong>
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Teacher Weekly Rankings View */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-3">
              <h3 className="text-sm font-bold text-slate-900">Öğrencilerimin Haftalık Dereceleri</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Hafta</th>
                    <th className="px-4 py-2.5">Öğrenci</th>
                    <th className="px-4 py-2.5">Sıra</th>
                    <th className="px-4 py-2.5">Tamamlanan</th>
                    <th className="px-4 py-2.5">En Yüksek Puan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const rows = data.weeklyScores
                      .filter((ws) => filteredMyStudents.some((ms) => ms.id === ws.studentId))
                      .sort((a, b) => a.week - b.week || b.points - a.points);
                    if (rows.length === 0) {
                      return (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-500">
                            Henüz öğrencilerinize ait haftalık derece kaydı bulunmuyor.
                          </td>
                        </tr>
                      );
                    }
                    return rows.map((ws) => {
                      const ranked = data.weeklyScores
                        .filter((s) => s.week === ws.week)
                        .sort((a, b) => b.points - a.points || a.totalTimeMs - b.totalTimeMs);
                      const rank = ranked.findIndex((s) => s.studentId === ws.studentId) + 1;
                      return (
                        <tr key={`${ws.studentId}-${ws.week}`} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-bold text-slate-700">{ws.week}. Hafta</td>
                          <td className="px-4 py-2.5 font-semibold text-slate-900">{ws.name}</td>
                          <td className="px-4 py-2.5 font-bold">{rank === 1 ? "🥇 1." : rank === 2 ? "🥈 2." : rank === 3 ? "🥉 3." : `#${rank}`}</td>
                          <td className="px-4 py-2.5 text-slate-600">{ws.completedCount} görev</td>
                          <td className="px-4 py-2.5 font-extrabold text-indigo-700">{ws.points.toLocaleString("tr-TR")} p</td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
