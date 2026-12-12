// Shared client-side store for Teacher, Student & Admin panels (ready to swap with Supabase later)

export interface TeacherAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  school: string;
  credits: number;
  createdAt: string;
}

export interface StudentAccount {
  id: string;
  teacherId: string;
  name: string;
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

export interface PlatformData {
  teachers: TeacherAccount[];
  students: StudentAccount[];
  summerSchool: SummerSchoolConfig;
}

const STORE_KEY = "rk_platform_store_v1";

const DEFAULT_SUMMER_SCHOOL: SummerSchoolConfig = {
  enabled: false,
  defaultWeeks: 4,
};

const DEFAULT_DATA: PlatformData = {
  summerSchool: DEFAULT_SUMMER_SCHOOL,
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
