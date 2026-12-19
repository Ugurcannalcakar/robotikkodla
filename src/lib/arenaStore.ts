import { getActiveStudent } from "@/lib/platformStore";
import { recordGamificationWin } from "@/lib/gamification";

export type ArenaTier = "kolay" | "orta" | "zor" | "ultra";

export interface GameArenaStats {
  unlocked: boolean;
  arenaPlays: number;
  tierPlays: Record<ArenaTier, number>;
  lastPlayedAt?: string;
}

export interface GameCatalogItem {
  gameKey: string;
  tabId: string;
  category: "Okul Öncesi" | "İlkokul" | "Ortaokul" | "Lise";
  label: string;
  href: string;
  storageKey:
    | "rk_preschool_progress_v1"
    | "rk_primary_progress_v1"
    | "rk_middle_progress_v1"
    | "rk_highschool_progress_v1";
}

export const BASIC_LEVEL_TARGET = 15;

export const GAME_CATALOG: GameCatalogItem[] = [
  // Okul Öncesi (10)
  { gameKey: "preschool_rhythm", tabId: "rhythm", category: "Okul Öncesi", label: "Ritim Kodlama", href: "/okul-oncesi?game=rhythm", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_maze", tabId: "maze", category: "Okul Öncesi", label: "Labirent", href: "/okul-oncesi?game=maze", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_pattern", tabId: "pattern", category: "Okul Öncesi", label: "Örüntü", href: "/okul-oncesi?game=pattern", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_debug", tabId: "debug", category: "Okul Öncesi", label: "Hata Avı", href: "/okul-oncesi?game=debug", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_sequence", tabId: "sequence", category: "Okul Öncesi", label: "Sıralama", href: "/okul-oncesi?game=sequence", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_sorting", tabId: "sorting", category: "Okul Öncesi", label: "Ayırma", href: "/okul-oncesi?game=sorting", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_memory", tabId: "memory", category: "Okul Öncesi", label: "Hafıza", href: "/okul-oncesi?game=memory", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_odd", tabId: "odd", category: "Okul Öncesi", label: "Farklıyı Bul", href: "/okul-oncesi?game=odd", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_parts", tabId: "parts", category: "Okul Öncesi", label: "Robot Parçaları", href: "/okul-oncesi?game=parts", storageKey: "rk_preschool_progress_v1" },
  { gameKey: "preschool_simon", tabId: "simon", category: "Okul Öncesi", label: "Renk Sırası", href: "/okul-oncesi?game=simon", storageKey: "rk_preschool_progress_v1" },
  // İlkokul (14)
  { gameKey: "primary_line", tabId: "line", category: "İlkokul", label: "Çizgi İzleyen Pist", href: "/ilkokul?game=line", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_smarthome", tabId: "smarthome", category: "İlkokul", label: "Akıllı Ev Mimarı", href: "/ilkokul?game=smarthome", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_blocks", tabId: "blocks", category: "İlkokul", label: "Blok Kodlama", href: "/ilkokul?game=blocks", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_numbers", tabId: "numbers", category: "İlkokul", label: "Sayısal Örüntü", href: "/ilkokul?game=numbers", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_cond", tabId: "cond", category: "İlkokul", label: "Eğer-İse", href: "/ilkokul?game=cond", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_quiz", tabId: "quiz", category: "İlkokul", label: "Robotik Bilgi", href: "/ilkokul?game=quiz", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_binary", tabId: "binary", category: "İlkokul", label: "İkili Kod (0/1)", href: "/ilkokul?game=binary", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_coord", tabId: "coord", category: "İlkokul", label: "Koordinat Avı", href: "/ilkokul?game=coord", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_loop", tabId: "loop", category: "İlkokul", label: "Döngü Matematiği", href: "/ilkokul?game=loop", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_debug", tabId: "debug", category: "İlkokul", label: "Hata Avı", href: "/ilkokul?game=debug", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_vars", tabId: "vars", category: "İlkokul", label: "Değişken Kutuları", href: "/ilkokul?game=vars", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_logic", tabId: "logic", category: "İlkokul", label: "Mantık Kapısı", href: "/ilkokul?game=logic", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_pixel", tabId: "pixel", category: "İlkokul", label: "Piksel Kodlama", href: "/ilkokul?game=pixel", storageKey: "rk_primary_progress_v1" },
  { gameKey: "primary_flow", tabId: "flow", category: "İlkokul", label: "Akış Sırası", href: "/ilkokul?game=flow", storageKey: "rk_primary_progress_v1" },
  // Ortaokul
  { gameKey: "middle_circuit", tabId: "circuit", category: "Ortaokul", label: "Devre Tamircisi", href: "/ortaokul?game=circuit", storageKey: "rk_middle_progress_v1" },
  { gameKey: "middle_lab", tabId: "lab", category: "Ortaokul", label: "Dijital Laboratuvar", href: "/ortaokul?game=lab", storageKey: "rk_middle_progress_v1" },
  // Lise
  { gameKey: "highschool_drone", tabId: "drone", category: "Lise", label: "Otonom Drone (Python)", href: "/lise?game=drone", storageKey: "rk_highschool_progress_v1" },
  { gameKey: "highschool_arena", tabId: "arena", category: "Lise", label: "Mühendislik Arenası", href: "/lise?game=arena", storageKey: "rk_highschool_progress_v1" },
];

function emptyStats(): GameArenaStats {
  return {
    unlocked: false,
    arenaPlays: 0,
    tierPlays: { kolay: 0, orta: 0, zor: 0, ultra: 0 },
  };
}

function statsStorageKey(studentId?: string | null): string {
  return `rk_arena_stats_v1_${studentId || "guest"}`;
}

function normalizeStats(raw?: Partial<GameArenaStats> | null): GameArenaStats {
  const base = emptyStats();
  if (!raw || typeof raw !== "object") return base;
  return {
    unlocked: Boolean(raw.unlocked),
    arenaPlays:
      typeof raw.arenaPlays === "number" && Number.isFinite(raw.arenaPlays) && raw.arenaPlays >= 0
        ? raw.arenaPlays
        : 0,
    tierPlays: {
      kolay: typeof raw.tierPlays?.kolay === "number" ? raw.tierPlays.kolay : 0,
      orta: typeof raw.tierPlays?.orta === "number" ? raw.tierPlays.orta : 0,
      zor: typeof raw.tierPlays?.zor === "number" ? raw.tierPlays.zor : 0,
      ultra: typeof raw.tierPlays?.ultra === "number" ? raw.tierPlays.ultra : 0,
    },
    lastPlayedAt: typeof raw.lastPlayedAt === "string" ? raw.lastPlayedAt : undefined,
  };
}

export function loadAllArenaStats(studentId?: string | null): Record<string, GameArenaStats> {
  if (typeof window === "undefined") return {};
  const sid = studentId !== undefined ? studentId : getActiveStudent()?.id ?? null;
  try {
    const raw = localStorage.getItem(statsStorageKey(sid));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, GameArenaStats>;
  } catch {
    return {};
  }
}

function saveAllArenaStats(map: Record<string, GameArenaStats>, studentId?: string | null, silent = false) {
  if (typeof window === "undefined") return;
  const sid = studentId !== undefined ? studentId : getActiveStudent()?.id ?? null;
  try {
    localStorage.setItem(statsStorageKey(sid), JSON.stringify(map));
    if (!silent) {
      window.dispatchEvent(new Event("rk-arena-stats-changed"));
    }
  } catch {
    // ignore
  }
}

export function getGameArenaStats(gameKey: string): GameArenaStats {
  const sid = getActiveStudent()?.id ?? null;
  const studentMap = sid ? loadAllArenaStats(sid) : {};
  const guestMap = loadAllArenaStats(null);
  const s = studentMap[gameKey];
  const g = guestMap[gameKey];
  if (s) return normalizeStats(s);
  if (g && sid && (g.unlocked || g.arenaPlays > 0)) {
    // Migrate guest progress once to the logged-in student and clear guest entry
    // so other students on a shared classroom computer do not inherit it.
    const merged = normalizeStats(g);
    saveAllArenaStats({ ...studentMap, [gameKey]: merged }, sid, true);
    const restGuest = { ...guestMap };
    delete restGuest[gameKey];
    saveAllArenaStats(restGuest, null, true);
    return merged;
  }
  return g ? normalizeStats(g) : emptyStats();
}

export function markGameArenaUnlocked(gameKey: string) {
  if (typeof window === "undefined") return;
  const now = new Date().toISOString();
  const sid = getActiveStudent()?.id ?? null;

  // Idempotent and scoped: logged-in student unlocks stay isolated to that student
  if (sid) {
    const sMap = loadAllArenaStats(sid);
    const sPrev = normalizeStats(sMap[gameKey]);
    if (!sPrev.unlocked) {
      saveAllArenaStats(
        { ...sMap, [gameKey]: { ...sPrev, unlocked: true, lastPlayedAt: now } },
        sid
      );
    }
    return;
  }

  const guestMap = loadAllArenaStats(null);
  const gPrev = normalizeStats(guestMap[gameKey]);
  if (!gPrev.unlocked) {
    saveAllArenaStats(
      { ...guestMap, [gameKey]: { ...gPrev, unlocked: true, lastPlayedAt: now } },
      null
    );
  }
}

export function isGameArenaUnlocked(gameKey: string): boolean {
  if (typeof window === "undefined") return false;
  const st = getGameArenaStats(gameKey);
  if (st.unlocked) return true;
  const sid = getActiveStudent()?.id;
  try {
    if (
      (sid && localStorage.getItem(`rk_arena_unlocked_${sid}_${gameKey}`) === "1") ||
      localStorage.getItem(`rk_arena_unlocked_guest_${gameKey}`) === "1"
    ) {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function recordArenaWin(gameKey: string, tier: ArenaTier): GameArenaStats {
  const now = new Date().toISOString();
  const sid = getActiveStudent()?.id ?? null;
  const map = loadAllArenaStats(sid);
  const prev = normalizeStats(map[gameKey]);
  const next: GameArenaStats = {
    unlocked: true,
    arenaPlays: prev.arenaPlays + 1,
    tierPlays: {
      ...prev.tierPlays,
      [tier]: (prev.tierPlays[tier] ?? 0) + 1,
    },
    lastPlayedAt: now,
  };
  saveAllArenaStats({ ...map, [gameKey]: next }, sid);
  const catalogItem = GAME_CATALOG.find((g) => g.gameKey === gameKey);
  recordGamificationWin({
    points: 0,
    streak: 1,
    difficulty: tier,
    category: catalogItem?.category,
  });
  return next;
}

export interface DetailedGameProgress {
  item: GameCatalogItem;
  basicDone: number;
  basicTotal: number;
  arenaUnlocked: boolean;
  arenaPlays: number;
  tierPlays: Record<ArenaTier, number>;
  totalPlays: number;
}

export function getAllDetailedGameProgress(studentId?: string | null): DetailedGameProgress[] {
  if (typeof window === "undefined") return [];
  let preschoolMap: Record<string, number[]> = {};
  let primaryMap: Record<string, number[]> = {};
  let middleMap: Record<string, number[]> = {};
  let highschoolMap: Record<string, number[]> = {};
  try {
    const r1 = localStorage.getItem("rk_preschool_progress_v1");
    if (r1) preschoolMap = JSON.parse(r1) as Record<string, number[]>;
  } catch { /* ignore */ }
  try {
    const r2 = localStorage.getItem("rk_primary_progress_v1");
    if (r2) primaryMap = JSON.parse(r2) as Record<string, number[]>;
  } catch { /* ignore */ }
  try {
    const r3 = localStorage.getItem("rk_middle_progress_v1");
    if (r3) middleMap = JSON.parse(r3) as Record<string, number[]>;
  } catch { /* ignore */ }
  try {
    const r4 = localStorage.getItem("rk_highschool_progress_v1");
    if (r4) highschoolMap = JSON.parse(r4) as Record<string, number[]>;
  } catch { /* ignore */ }

  const sid = studentId !== undefined ? studentId : getActiveStudent()?.id ?? null;
  const sStats = loadAllArenaStats(sid);
  const gStats = loadAllArenaStats(null);

  return GAME_CATALOG.map((item) => {
    const src =
      item.storageKey === "rk_preschool_progress_v1"
        ? preschoolMap
        : item.storageKey === "rk_primary_progress_v1"
        ? primaryMap
        : item.storageKey === "rk_middle_progress_v1"
        ? middleMap
        : highschoolMap;
    const arr = Array.isArray(src[item.tabId]) ? src[item.tabId] : [];
    const uniqueValidIds = new Set(
      arr.filter((id) => typeof id === "number" && Number.isInteger(id) && id >= 1 && id <= BASIC_LEVEL_TARGET)
    );
    const basicDone = Math.min(BASIC_LEVEL_TARGET, uniqueValidIds.size);
    const rawSt = sid ? sStats[item.gameKey] : gStats[item.gameKey];
    const st = normalizeStats(rawSt);
    const arenaUnlocked = st.unlocked || basicDone >= BASIC_LEVEL_TARGET;
    return {
      item,
      basicDone,
      basicTotal: BASIC_LEVEL_TARGET,
      arenaUnlocked,
      arenaPlays: st.arenaPlays,
      tierPlays: st.tierPlays,
      totalPlays: basicDone + st.arenaPlays,
    };
  });
}
