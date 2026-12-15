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

const DEFAULT_DATA: PlatformData = {
  summerSchool: DEFAULT_SUMMER_SCHOOL,
  weekAccess: DEFAULT_WEEK_ACCESS,
  weeklyScores: DEFAULT_SCORES,
  teachers: [
    {
      id: "t-demo",
      name: "Ayşe Yılmaz",
      email: "ayse@okul.edu.tr",
      password: "demo",
      school: "Atatürk Koleji",
      credits: 100,
      createdAt: "2026-12-12",
    },
  ],
  students: [
    {
      id: "s-demo-1",
      teacherId: "t-demo",
      name: "Elif Demir",
      className: "Anasınıfı A",
      username: "elif.demir",
      password: "1234",
      level: "Okul Öncesi",
      stars: 52,
      createdAt: "2026-12-12",
    },
    {
      id: "s-demo-2",
      teacherId: "t-demo",
      name: "Kerem Kaya",
      className: "3-A",
      username: "kerem.kaya",
      password: "1234",
      level: "İlkokul",
      stars: 41,
      createdAt: "2026-12-12",
    },
  ],
};

export function loadPlatformData(): PlatformData {
  if (typeof window === "undefined") return DEFAULT_DATA;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      localStorage.setItem(STORE_KEY, JSON.stringify(DEFAULT_DATA));
      return DEFAULT_DATA;
    }
    const parsed = JSON.parse(raw) as Partial<PlatformData>;
    return {
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : DEFAULT_DATA.teachers,
      students: Array.isArray(parsed.students) ? parsed.students : DEFAULT_DATA.students,
      weeklyScores: Array.isArray(parsed.weeklyScores)
        ? parsed.weeklyScores
        : DEFAULT_SCORES,
      summerSchool:
        parsed.summerSchool && typeof parsed.summerSchool.enabled === "boolean"
          ? {
              enabled: parsed.summerSchool.enabled,
              defaultWeeks:
                typeof parsed.summerSchool.defaultWeeks === "number"
                  ? Math.min(8, Math.max(3, parsed.summerSchool.defaultWeeks))
                  : 4,
            }
          : DEFAULT_SUMMER_SCHOOL,
      weekAccess:
        parsed.weekAccess && typeof parsed.weekAccess.lockEnabled === "boolean"
          ? {
              lockEnabled: parsed.weekAccess.lockEnabled,
              maxUnlockedWeek:
                typeof parsed.weekAccess.maxUnlockedWeek === "number"
                  ? Math.min(37, Math.max(1, parsed.weekAccess.maxUnlockedWeek))
                  : 37,
            }
          : DEFAULT_WEEK_ACCESS,
    };
  } catch {
    return DEFAULT_DATA;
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
  const data = loadPlatformData();
  const idx = data.weeklyScores.findIndex(
    (s) => s.studentId === params.student.id && s.week === params.week
  );
  const today = new Date().toISOString().slice(0, 10);

  if (idx >= 0) {
    const existing = data.weeklyScores[idx];
    if (params.attemptPoints <= existing.points) {
      return { isNewRecord: false, bestPoints: existing.points };
    }
    const nextScores = data.weeklyScores.map((s, i) =>
      i === idx
        ? {
            ...existing,
            name: params.student.name,
            className: params.student.className,
            level: params.student.level,
            points: params.attemptPoints,
            completedCount: params.completedCount,
            totalTimeMs: Math.round(params.totalTimeMs),
            updatedAt: today,
          }
        : s
    );
    savePlatformData({ ...data, weeklyScores: nextScores });
    return { isNewRecord: true, bestPoints: params.attemptPoints };
  }

  const nextScores = [
    ...data.weeklyScores,
    {
      studentId: params.student.id,
      name: params.student.name,
      className: params.student.className,
      level: params.student.level,
      week: params.week,
      points: params.attemptPoints,
      completedCount: params.completedCount,
      totalTimeMs: Math.round(params.totalTimeMs),
      updatedAt: today,
    },
  ];
  savePlatformData({ ...data, weeklyScores: nextScores });
  return { isNewRecord: true, bestPoints: params.attemptPoints };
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
    "Yeni: 37 Haftalık MEB Uyumlu Robotik Kodlama Müfredatı & Canlı Sıralama Yayında!",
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

const BLOCKED_USERNAME_ROOTS = [
  "amk",
  "aq",
  "sik",
  "siktir",
  "yarrak",
  "yarak",
  "orospu",
  "oruspu",
  "kahpe",
  "pic",
  "got",
  "gote",
  "gotveren",
  "ibne",
  "pezevenk",
  "pzvnk",
  "amcik",
  "amcık",
  "tasak",
  "tassak",
  "gerizekali",
  "salak",
  "aptal",
  "mal",
  "oc",
  "oç",
  "mk",
  "sg",
  "anan",
  "bacin",
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "dick",
  "pussy",
  "whore",
  "slut",
  "cunt",
  "nigger",
  "faggot",
  "porn",
  "sex",
];

/**
 * Checks if a username contains Turkish or English profanity/offensive terms.
 */
export function containsProfanity(username: string): boolean {
  const normalized = username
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
    .replace(/\$/g, "s")
    .replace(/[^a-z]/g, "");

  if (!normalized) return false;
  return BLOCKED_USERNAME_ROOTS.some((bad) => normalized.includes(bad));
}
