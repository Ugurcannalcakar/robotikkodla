// Unified Gamification Engine: XP, Levels, Daily Streak, Badges & Web Audio SFX
// Zero external dependencies; stored locally in browser (ready to sync with Supabase later).

import { getActiveStudent, type StudentAccount } from "@/lib/platformStore";

export type GradeLevel = StudentAccount["level"];

export function canEarnForGrade(pageGrade: GradeLevel): {
  allowed: boolean;
  studentLevel: GradeLevel | null;
} {
  if (typeof window === "undefined") return { allowed: true, studentLevel: null };
  const student = getActiveStudent();
  if (!student) return { allowed: true, studentLevel: null };
  return {
    allowed: student.level === pageGrade,
    studentLevel: student.level,
  };
}

export interface BadgeDef {
  id: string;
  icon: string;
  title: string;
  desc: string;
}

export interface LevelDef {
  name: string;
  minXp: number;
  icon: string;
  color: string;
}

export interface MistakeEntry {
  prompt: string;
  category: string;
  options: string[];
  answer: string;
}

export interface GamificationState {
  xp: number;
  totalSolved: number;
  bestStreak: number;
  dailyStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  dailyChallengeDate: string; // YYYY-MM-DD
  mistakes: MistakeEntry[];
  badges: string[];
  avatar: {
    color: string;
    hat: string;
    glasses: string;
  };
  unlockedItems: string[];
}

export type XpDifficulty = "basic" | "kolay" | "orta" | "zor" | "ultra";

export const DIFFICULTY_XP: Record<XpDifficulty, number> = {
  basic: 35,
  kolay: 50,
  orta: 90,
  zor: 150,
  ultra: 250,
};

export const LEVELS: LevelDef[] = [
  { name: "Çırak", minXp: 0, icon: "🌱", color: "from-slate-500 to-slate-600" },
  { name: "Kod Kaşifi", minXp: 1000, icon: "🧭", color: "from-emerald-500 to-teal-600" },
  { name: "Devre Ustası", minXp: 3500, icon: "⚡", color: "from-sky-500 to-indigo-600" },
  { name: "Sensör Mühendisi", minXp: 8000, icon: "📡", color: "from-violet-500 to-purple-600" },
  { name: "Robotik Efsanesi", minXp: 18000, icon: "👑", color: "from-amber-500 to-orange-600" },
];

export const BADGES: BadgeDef[] = [
  { id: "first_win", icon: "🎯", title: "İlk Adım", desc: "İlk görevini doğru çöz!" },
  { id: "five_wins", icon: "⭐", title: "Hızlı Başlangıç", desc: "Toplam 5 görev tamamla." },
  { id: "twenty_wins", icon: "🏅", title: "Azimli Kodcu", desc: "Toplam 20 görev tamamla." },
  { id: "streak_3", icon: "🔥", title: "Üçlü Seri", desc: "Art arda 3 doğru yap!" },
  { id: "streak_5", icon: "💥", title: "Süper Kombo", desc: "Art arda 5 doğru yap!" },
  { id: "daily_3", icon: "📅", title: "3 Günlük Ateş", desc: "3 gün üst üste gel." },
  { id: "speed_ace", icon: "⚡", title: "Şimşek Hız", desc: "Tek görevde 900+ puan al." },
  { id: "level_up", icon: "🚀", title: "Kod Kaşifi", desc: "1.000 XP'ye ulaş!" },
];

const GAMIFY_KEY = "rk_gamification_v1";

const DEFAULT_STATE: GamificationState = {
  xp: 0,
  totalSolved: 0,
  bestStreak: 0,
  dailyStreak: 1,
  lastActiveDate: "",
  dailyChallengeDate: "",
  mistakes: [],
  badges: [],
  avatar: { color: "sky", hat: "star", glasses: "none" },
  unlockedItems: ["color:sky", "hat:star", "glasses:none"],
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function loadGamification(): GamificationState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(GAMIFY_KEY);
    if (!raw) return DEFAULT_STATE;
    const p = JSON.parse(raw) as Partial<GamificationState>;
    const rawAvatar = p.avatar && typeof p.avatar === "object" ? p.avatar : {};
    return {
      xp: typeof p.xp === "number" && Number.isFinite(p.xp) && p.xp >= 0 ? p.xp : 0,
      totalSolved:
        typeof p.totalSolved === "number" && Number.isFinite(p.totalSolved) && p.totalSolved >= 0
          ? p.totalSolved
          : 0,
      bestStreak:
        typeof p.bestStreak === "number" && Number.isFinite(p.bestStreak) && p.bestStreak >= 0
          ? p.bestStreak
          : 0,
      dailyStreak:
        typeof p.dailyStreak === "number" && Number.isFinite(p.dailyStreak)
          ? Math.max(1, Math.round(p.dailyStreak))
          : 1,
      lastActiveDate: typeof p.lastActiveDate === "string" ? p.lastActiveDate : "",
      dailyChallengeDate: typeof p.dailyChallengeDate === "string" ? p.dailyChallengeDate : "",
      mistakes: Array.isArray(p.mistakes) ? p.mistakes : [],
      badges: Array.isArray(p.badges) ? p.badges : [],
      avatar: { ...DEFAULT_STATE.avatar, ...rawAvatar },
      unlockedItems: Array.isArray(p.unlockedItems) ? p.unlockedItems : DEFAULT_STATE.unlockedItems,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveGamification(state: GamificationState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(GAMIFY_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("rk-gamification-changed"));
  } catch {
    // ignore
  }
}

export function getLevelInfo(xp: number) {
  let current = LEVELS[0];
  let next: LevelDef | null = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  const progress = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;
  return { current, next, progress };
}

export function recordGamificationWin(params: {
  points: number;
  streak: number;
  difficulty?: XpDifficulty;
  category?: GradeLevel;
}): { state: GamificationState; newBadges: BadgeDef[]; leveledUp: boolean } {
  const prev = loadGamification();
  if (params.category && !canEarnForGrade(params.category).allowed) {
    return { state: prev, newBadges: [], leveledUp: false };
  }
  const prevLevel = getLevelInfo(prev.xp).current.name;
  const today = todayKey();

  let nextDaily = prev.dailyStreak;
  if (prev.lastActiveDate === "") {
    nextDaily = 1;
  } else if (prev.lastActiveDate === yesterdayKey()) {
    nextDaily = prev.dailyStreak + 1;
  } else if (prev.lastActiveDate !== today) {
    nextDaily = 1;
  }

  const earnedXp = params.difficulty
    ? DIFFICULTY_XP[params.difficulty]
    : Math.max(30, Math.round(params.points / 15));
  const nextXp = prev.xp + earnedXp;
  const nextSolved = prev.totalSolved + 1;
  const nextBestStreak = Math.max(prev.bestStreak, params.streak);

  const earnedIds = new Set(prev.badges);
  const newBadges: BadgeDef[] = [];
  const check = (cond: boolean, id: string) => {
    if (cond && !earnedIds.has(id)) {
      earnedIds.add(id);
      const found = BADGES.find((b) => b.id === id);
      if (found) newBadges.push(found);
    }
  };

  check(nextSolved >= 1, "first_win");
  check(nextSolved >= 5, "five_wins");
  check(nextSolved >= 20, "twenty_wins");
  check(params.streak >= 3, "streak_3");
  check(params.streak >= 5, "streak_5");
  check(nextDaily >= 3, "daily_3");
  check(params.points >= 900, "speed_ace");
  check(nextXp >= 1000, "level_up");

  const nextState: GamificationState = {
    ...prev,
    xp: nextXp,
    totalSolved: nextSolved,
    bestStreak: nextBestStreak,
    dailyStreak: nextDaily,
    lastActiveDate: today,
    badges: Array.from(earnedIds),
  };
  saveGamification(nextState);

  const nextLevel = getLevelInfo(nextXp).current.name;
  return { state: nextState, newBadges, leveledUp: nextLevel !== prevLevel };
}

// Lightweight Web Audio API sound effects (zero external files!)
// Reuse a single AudioContext to avoid hitting browser concurrent AudioContext limits.
let sharedAudioCtx: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(freqs: number[], duration = 0.12, type: OscillatorType = "triangle") {
  if (typeof window === "undefined") return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    let t = ctx.currentTime;
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration);
      t += duration * 0.85;
    }
  } catch {
    // ignore audio errors
  }
}

export function playSuccessChime() {
  playTone([523.25, 659.25, 783.99], 0.11, "triangle");
}

export function playLevelUpFanfare() {
  playTone([523.25, 659.25, 783.99, 1046.5], 0.14, "triangle");
}

export function playWrongSoft() {
  playTone([260, 220], 0.12, "sine");
}

export interface ShopItem {
  id: string;
  slot: "color" | "hat" | "glasses";
  value: string;
  label: string;
  cost: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  // Colors (rebalanced for long-term progression & difficulty-scaled XP)
  { id: "color:sky", slot: "color", value: "sky", label: "Mavi", cost: 0 },
  { id: "color:emerald", slot: "color", value: "emerald", label: "Yeşil", cost: 800 },
  { id: "color:amber", slot: "color", value: "amber", label: "Altın", cost: 1800 },
  { id: "color:violet", slot: "color", value: "violet", label: "Mor", cost: 3200 },
  { id: "color:rose", slot: "color", value: "rose", label: "Mercan", cost: 5000 },
  { id: "color:slate", slot: "color", value: "slate", label: "Siber Gece", cost: 7500 },
  { id: "color:flame", slot: "color", value: "flame", label: "Alev", cost: 11000 },
  { id: "color:neon", slot: "color", value: "neon", label: "Neon Pembe", cost: 15500 },
  { id: "color:teal", slot: "color", value: "teal", label: "Zümrüt", cost: 21000 },
  // Hats / Antennas
  { id: "hat:star", slot: "hat", value: "star", label: "Yıldız", cost: 0 },
  { id: "hat:bolt", slot: "hat", value: "bolt", label: "Şimşek", cost: 1200 },
  { id: "hat:antenna", slot: "hat", value: "antenna", label: "Çift Anten", cost: 2600 },
  { id: "hat:cap", slot: "hat", value: "cap", label: "Mühendis Kepi", cost: 4500 },
  { id: "hat:astro", slot: "hat", value: "astro", label: "Astronot", cost: 7200 },
  { id: "hat:crown", slot: "hat", value: "crown", label: "Altın Taç", cost: 12500 },
  { id: "hat:halo", slot: "hat", value: "halo", label: "Efsane Halo", cost: 20000 },
  // Glasses
  { id: "glasses:none", slot: "glasses", value: "none", label: "Yok", cost: 0 },
  { id: "glasses:cool", slot: "glasses", value: "cool", label: "Güneş", cost: 1000 },
  { id: "glasses:round", slot: "glasses", value: "round", label: "Bilgin", cost: 2200 },
  { id: "glasses:visor", slot: "glasses", value: "visor", label: "Siber Vizör", cost: 4200 },
  { id: "glasses:laser", slot: "glasses", value: "laser", label: "Lazer Göz", cost: 7800 },
  { id: "glasses:vr", slot: "glasses", value: "vr", label: "VR Gözlük", cost: 13500 },
  { id: "glasses:diamond", slot: "glasses", value: "diamond", label: "Elmas Vizör", cost: 22000 },
];

export function purchaseOrEquipItem(item: ShopItem): {
  ok: boolean;
  state: GamificationState;
  message: string;
} {
  const prev = loadGamification();
  const owned = prev.unlockedItems.includes(item.id) || item.cost === 0;
  if (!owned && prev.xp < item.cost) {
    return { ok: false, state: prev, message: `${item.cost - prev.xp} XP daha gerekiyor!` };
  }
  const next: GamificationState = {
    ...prev,
    unlockedItems: owned ? prev.unlockedItems : [...prev.unlockedItems, item.id],
    avatar: { ...prev.avatar, [item.slot]: item.value },
  };
  saveGamification(next);
  return {
    ok: true,
    state: next,
    message: owned ? `${item.label} takıldı!` : `🎉 ${item.label} açıldı ve takıldı!`,
  };
}

export const DAILY_SURPRISE_BANK: { prompt: string; options: string[]; answer: string; explain: string }[] = [
  { prompt: "Bilgisayarların anladığı temel sayı sistemi hangisidir?", options: ["İkili (0 ve 1)", "Roma rakamları", "Onaltılık sadece", "Üçlü"], answer: "İkili (0 ve 1)", explain: "Her veri 0 ve 1 bitleriyle temsil edilir." },
  { prompt: "Bir hatayı (bug) bulup düzeltme işlemine ne denir?", options: ["Derleme", "Hata Ayıklama", "Kopyalama", "Biçimlendirme"], answer: "Hata Ayıklama", explain: "Debugging = hata ayıklama!" },
  { prompt: "LED'in aşırı akımdan yanmaması için devreye ne bağlanır?", options: ["Hoparlör", "Direnç", "Anten", "Pil"], answer: "Direnç", explain: "Direnç akımı sınırlar." },
  { prompt: "Aynı komutu tekrar tekrar çalıştıran kod yapısı nedir?", options: ["Döngü", "Klasör", "Yorum satırı", "Simge"], answer: "Döngü", explain: "Döngüler (for/while) tekrarı kısaltır." },
  { prompt: "Engellere olan mesafeyi ses dalgasıyla ölçen sensör hangisidir?", options: ["LDR", "Ultrasonik", "Buzzer", "Servo"], answer: "Ultrasonik", explain: "HC-SR04 ultrasonik sensör mesafe ölçer." },
  { prompt: "VE (AND) kapısında sonucun 1 olması için şart nedir?", options: ["İkisi de 0", "En az biri 1", "İkisi de 1", "İkisi farklı"], answer: "İkisi de 1", explain: "1 VE 1 = 1." },
  { prompt: "8 bitlik veri grubuna ne ad verilir?", options: ["Pixel", "Byte", "Volt", "Watt"], answer: "Byte", explain: "1 Byte = 8 Bit." },
  { prompt: "İkili sistemde 1010 sayısı onluk tabanda kaçtır?", options: ["8", "10", "12", "14"], answer: "10", explain: "8 + 0 + 2 + 0 = 10." },
];

export function getTodaySurpriseQuestion() {
  const dayNum = Math.floor(Date.now() / 86400000);
  return DAILY_SURPRISE_BANK[dayNum % DAILY_SURPRISE_BANK.length];
}

export function completeDailySurprise(): GamificationState {
  const prev = loadGamification();
  const today = todayKey();
  if (prev.dailyChallengeDate === today) return prev;
  const nextXp = prev.xp + 120;
  const badges =
    nextXp >= 1000 && !prev.badges.includes("level_up")
      ? [...prev.badges, "level_up"]
      : prev.badges;
  const next: GamificationState = {
    ...prev,
    xp: nextXp,
    dailyChallengeDate: today,
    badges,
  };
  saveGamification(next);
  return next;
}

export function recordMistake(entry: MistakeEntry) {
  const prev = loadGamification();
  if (prev.mistakes.some((m) => m.prompt === entry.prompt)) return;
  const next: GamificationState = {
    ...prev,
    mistakes: [entry, ...prev.mistakes].slice(0, 10),
  };
  saveGamification(next);
}

export function solveMistake(prompt: string): GamificationState {
  const prev = loadGamification();
  if (!prev.mistakes.some((m) => m.prompt === prompt)) return prev;
  const nextXp = prev.xp + 50;
  const badges =
    nextXp >= 1000 && !prev.badges.includes("level_up")
      ? [...prev.badges, "level_up"]
      : prev.badges;
  const next: GamificationState = {
    ...prev,
    xp: nextXp,
    badges,
    mistakes: prev.mistakes.filter((m) => m.prompt !== prompt),
  };
  saveGamification(next);
  return next;
}
