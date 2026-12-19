// Shared client-side store for Teacher, Student, Weekly Scores & Admin panels
// (ready to swap with Supabase Auth + Postgres later)

export interface TeacherAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  school: string;
  credits: number;
  createdAt: string;
}

export interface StudentAccount {
  id: string;
  teacherId: string;
  name: string;
  school?: string;
  phone?: string;
  className: string;
  username: string;
  password: string;
  level: "Okul Öncesi" | "İlkokul" | "Ortaokul" | "Lise";
  stars: number;
  createdAt: string;
}

export interface SummerSchoolConfig {
  enabled: boolean;
  defaultWeeks: number; // 3..8
}

export interface WeekAccessConfig {
  lockEnabled: boolean;
  maxUnlockedWeek: number; // 1..37
}

export interface WeeklyScoreEntry {
  studentId: string;
  name: string;
  className: string;
  level: "Okul Öncesi" | "İlkokul" | "Ortaokul" | "Lise";
  week: number;
  points: number;
  completedCount: number;
  totalTimeMs: number;
  updatedAt: string;
}

export interface PlatformData {
  teachers: TeacherAccount[];
  students: StudentAccount[];
  summerSchool: SummerSchoolConfig;
  weekAccess: WeekAccessConfig;
  weeklyScores: WeeklyScoreEntry[];
}

const STORE_KEY = "rk_platform_store_v1";
const ACTIVE_STUDENT_KEY = "rk_active_student_v1";

const DEFAULT_SUMMER_SCHOOL: SummerSchoolConfig = {
  enabled: false,
  defaultWeeks: 4,
};

const DEFAULT_WEEK_ACCESS: WeekAccessConfig = {
  lockEnabled: false,
  maxUnlockedWeek: 37,
};

const DEFAULT_SCORES: WeeklyScoreEntry[] = [
  {
    studentId: "s-demo-2",
    name: "Kerem Kaya",
    className: "3-A",
    level: "İlkokul",
    week: 1,
    points: 4680,
    completedCount: 5,
    totalTimeMs: 18400,
    updatedAt: "2026-12-13",
  },
  {
    studentId: "s-demo-1",
    name: "Elif Demir",
    className: "Anasınıfı A",
    level: "Okul Öncesi",
    week: 1,
    points: 4320,
    completedCount: 5,
    totalTimeMs: 24100,
    updatedAt: "2026-12-13",
  },
  {
    studentId: "s-demo-3",
    name: "Zeynep Aydın",
    className: "2-B",
    level: "İlkokul",
    week: 1,
    points: 3890,
    completedCount: 4,
    totalTimeMs: 19600,
    updatedAt: "2026-12-13",
  },
  {
    studentId: "s-demo-4",
    name: "Mert Yılmaz",
    className: "4-A",
    level: "İlkokul",
    week: 1,
    points: 3150,
    completedCount: 4,
    totalTimeMs: 27200,
    updatedAt: "2026-12-13",
  },
];

function cloneDefaultData(): PlatformData {
  return {
    summerSchool: { ...DEFAULT_SUMMER_SCHOOL },
    weekAccess: { ...DEFAULT_WEEK_ACCESS },
    weeklyScores: DEFAULT_SCORES.map((s) => ({ ...s })),
    teachers: [],
    students: [],
  };
}

export function loadPlatformData(): PlatformData {
  if (typeof window === "undefined") return cloneDefaultData();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const fresh = cloneDefaultData();
      localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<PlatformData>;
    return {
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
      students: Array.isArray(parsed.students) ? parsed.students : [],
      weeklyScores: Array.isArray(parsed.weeklyScores)
        ? parsed.weeklyScores
        : DEFAULT_SCORES.map((s) => ({ ...s })),
      summerSchool:
        parsed.summerSchool && typeof parsed.summerSchool.enabled === "boolean"
          ? {
              enabled: parsed.summerSchool.enabled,
              defaultWeeks:
                typeof parsed.summerSchool.defaultWeeks === "number" &&
                Number.isFinite(parsed.summerSchool.defaultWeeks)
                  ? Math.min(8, Math.max(3, Math.round(parsed.summerSchool.defaultWeeks)))
                  : 4,
            }
          : { ...DEFAULT_SUMMER_SCHOOL },
      weekAccess:
        parsed.weekAccess && typeof parsed.weekAccess.lockEnabled === "boolean"
          ? {
              lockEnabled: parsed.weekAccess.lockEnabled,
              maxUnlockedWeek:
                typeof parsed.weekAccess.maxUnlockedWeek === "number" &&
                Number.isFinite(parsed.weekAccess.maxUnlockedWeek)
                  ? Math.min(37, Math.max(1, Math.round(parsed.weekAccess.maxUnlockedWeek)))
                  : 37,
            }
          : { ...DEFAULT_WEEK_ACCESS },
    };
  } catch {
    return cloneDefaultData();
  }
}

export function savePlatformData(data: PlatformData) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export function getActiveStudent(): StudentAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ACTIVE_STUDENT_KEY);
    return raw ? (JSON.parse(raw) as StudentAccount) : null;
  } catch {
    return null;
  }
}

export function setActiveStudent(student: StudentAccount | null) {
  if (typeof window === "undefined") return;
  try {
    if (student) {
      localStorage.setItem(ACTIVE_STUDENT_KEY, JSON.stringify(student));
    } else {
      localStorage.removeItem(ACTIVE_STUDENT_KEY);
    }
    window.dispatchEvent(new Event("rk-auth-changed"));
  } catch {
    // ignore storage errors
  }
}

const ACTIVE_TEACHER_KEY = "rk_active_teacher_v1";

export function getActiveTeacher(): TeacherAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ACTIVE_TEACHER_KEY);
    return raw ? (JSON.parse(raw) as TeacherAccount) : null;
  } catch {
    return null;
  }
}

export function setActiveTeacher(teacher: TeacherAccount | null) {
  if (typeof window === "undefined") return;
  try {
    if (teacher) {
      localStorage.setItem(ACTIVE_TEACHER_KEY, JSON.stringify(teacher));
    } else {
      localStorage.removeItem(ACTIVE_TEACHER_KEY);
    }
    window.dispatchEvent(new Event("rk-auth-changed"));
  } catch {
    // ignore storage errors
  }
}

// Kahoot-style speed + accuracy + streak scoring formula
export function calculateKahootPoints(
  elapsedMs: number,
  wrongAttempts: number,
  streak: number
): { points: number; speedBonus: number; streakBonus: number; seconds: number } {
  const seconds = Math.max(0.5, Math.min(60, elapsedMs / 1000));
  const speedRatio = Math.max(0, 1 - seconds / 20); // decays linearly over 20s
  const speedBonus = Math.round(speedRatio * 500);
  const penalty = Math.min(300, wrongAttempts * 100);
  const streakBonus = wrongAttempts === 0 ? Math.min(250, Math.max(0, streak - 1) * 50) : 0;
  const points = Math.max(200, 500 + speedBonus - penalty + streakBonus);
  return { points, speedBonus, streakBonus, seconds: Number(seconds.toFixed(1)) };
}

export function saveBestWeeklyAttempt(params: {
  student: StudentAccount;
  week: number;
  attemptPoints: number;
  completedCount: number;
  totalTimeMs: number;
}): { isNewRecord: boolean; bestPoints: number } {
  const safePoints = Number.isFinite(params.attemptPoints)
    ? Math.max(0, Math.round(params.attemptPoints))
    : 0;
  const safeTimeMs = Number.isFinite(params.totalTimeMs)
    ? Math.max(500, Math.round(params.totalTimeMs))
    : 1000;
  const safeCompleted = Number.isFinite(params.completedCount)
    ? Math.max(0, Math.round(params.completedCount))
    : 0;

  const data = loadPlatformData();
  const idx = data.weeklyScores.findIndex(
    (s) => s.studentId === params.student.id && s.week === params.week
  );
  const today = new Date().toISOString().slice(0, 10);

  if (idx >= 0) {
    const existing = data.weeklyScores[idx];
    const isBetter =
      safePoints > existing.points ||
      (safePoints === existing.points && safeTimeMs < existing.totalTimeMs);
    if (!isBetter) {
      return { isNewRecord: false, bestPoints: existing.points };
    }
    const nextScores = data.weeklyScores.map((s, i) =>
      i === idx
        ? {
            ...existing,
            name: params.student.name,
            className: params.student.className,
            level: params.student.level,
            points: safePoints,
            completedCount: safeCompleted,
            totalTimeMs: safeTimeMs,
            updatedAt: today,
          }
        : s
    );
    savePlatformData({ ...data, weeklyScores: nextScores });
    return { isNewRecord: true, bestPoints: safePoints };
  }

  const nextScores = [
    ...data.weeklyScores,
    {
      studentId: params.student.id,
      name: params.student.name,
      className: params.student.className,
      level: params.student.level,
      week: params.week,
      points: safePoints,
      completedCount: safeCompleted,
      totalTimeMs: safeTimeMs,
      updatedAt: today,
    },
  ];
  savePlatformData({ ...data, weeklyScores: nextScores });
  return { isNewRecord: true, bestPoints: safePoints };
}

export type PrimaryThemeColor =
  | "indigo"
  | "violet"
  | "sky"
  | "emerald"
  | "amber"
  | "rose";

export interface SiteSettings {
  siteName: string;
  tagline: string;
  primaryColor: PrimaryThemeColor;
  customLogoUrl: string;
  announcementEnabled: boolean;
  announcementText: string;
  footerDescription: string;
  footerContactEmail: string;
  footerContactPhone: string;
  footerInstagram: string;
  footerYoutube: string;
  footerCopyright: string;
  footerRightNote: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  googleVerificationCode: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: "robotikkodla.com",
  tagline: "K–12 Robotik & Kodlama Platformu",
  primaryColor: "indigo",
  customLogoUrl: "",
  announcementEnabled: false,
  announcementText:
    "Yeni: MEB Uyumlu Haftalık Kodlama Ligi & Canlı Sıralama Yayında!",
  footerDescription:
    "Okul öncesinden liseye tüm öğrenciler için tarayıcı tabanlı, oyunlaştırılmış robotik kodlama ve algoritma platformu.",
  footerContactEmail: "",
  footerContactPhone: "",
  footerInstagram: "",
  footerYoutube: "",
  footerCopyright: "© 2026 robotikkodla.com. Tüm hakları saklıdır.",
  footerRightNote: "Türkiye'nin robotik kodlama platformu.",
  seoTitle:
    "robotikkodla.com | Okul Öncesinden Liseye Robotik Kodlama Platformu",
  seoDescription:
    "Okul öncesi (4-6 yaş), ilkokul (7-10 yaş), ortaokul (10-14 yaş) ve lise (14-18 yaş) öğrencileri için kurulumsuz tarayıcı tabanlı robotik kodlama, Arduino/ESP32 simülatörü ve öğretmen takip paneli.",
  seoKeywords:
    "robotik kodlama, okul öncesi kodlama, ilkokul robotik kodlama, ortaokul blok kodlama, lise arduino python, TEKNOFEST robotik hazırlık",
  googleVerificationCode: "",
};

const SITE_SETTINGS_KEY = "rk_site_settings_v1";

export function loadSiteSettings(): SiteSettings {
  if (typeof window === "undefined") return DEFAULT_SITE_SETTINGS;
  try {
    const raw = localStorage.getItem(SITE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    return { ...DEFAULT_SITE_SETTINGS, ...(JSON.parse(raw) as Partial<SiteSettings>) };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export function saveSiteSettings(settings: SiteSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SITE_SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event("rk-site-settings-changed"));
  } catch {
    // ignore storage errors
  }
}

// Unambiguous profanity roots safe for substring matching
const BLOCKED_SUBSTRING_ROOTS = [
  "siktir",
  "yarrak",
  "yarak",
  "orospu",
  "oruspu",
  "kahpe",
  "gotveren",
  "ibne",
  "pezevenk",
  "pzvnk",
  "amcik",
  "tasak",
  "tassak",
  "gerizekali",
  "salak",
  "aptal",
  "bacin",
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "pussy",
  "whore",
  "slut",
  "cunt",
  "nigger",
  "faggot",
  "porn",
];

// Short or ambiguous terms matched only as whole tokens so common Turkish names
// (e.g. Kemal, Cemal, Işık, Canan, Koç, Hoca, Ocak) are never falsely blocked.
const BLOCKED_EXACT_TOKENS = new Set([
  "amk",
  "aq",
  "sik",
  "pic",
  "got",
  "gote",
  "mal",
  "oc",
  "mk",
  "sg",
  "anan",
  "dick",
  "sex",
]);

function normalizeTurkishLeet(input: string): string {
  return input
    .toLowerCase()
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/@/g, "a")
    .replace(/\$/g, "s");
}

/**
 * Checks if a username contains Turkish or English profanity/offensive terms.
 */
export function containsProfanity(username: string): boolean {
  const lowered = normalizeTurkishLeet(username);
  const compact = lowered.replace(/[^a-z]/g, "");
  if (!compact) return false;

  if (BLOCKED_EXACT_TOKENS.has(compact)) return true;
  if (BLOCKED_SUBSTRING_ROOTS.some((bad) => compact.includes(bad))) return true;

  const tokens = username
    .toLowerCase()
    .split(/[^a-z0-9çğıöşü@$]+/i)
    .map((t) => normalizeTurkishLeet(t).replace(/[^a-z]/g, ""))
    .filter(Boolean);

  return tokens.some((tok) => BLOCKED_EXACT_TOKENS.has(tok));
}
