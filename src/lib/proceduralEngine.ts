// Deterministic Seeded Procedural Task Engine for robotikkodla.com
// Supports MEB 37-week academic plan AND configurable 3–8 week Summer School plans.

export type TrackId = "okul-oncesi" | "ilkokul" | "ortaokul";

export type TaskBase = {
  id: string;
  week: number;
  index: number;
  categoryLabel: string;
  accent: "amber" | "emerald" | "indigo" | "sky" | "rose" | "violet";
  prompt: string;
  hint: string;
};

export type ChoiceTask = TaskBase & {
  kind: "choice";
  visualCode?: string[];
  visualItems?: string[];
  options: { label: string; value: string }[];
  correctValue: string;
  explanation: string;
};

export type BinaryTask = TaskBase & {
  kind: "binary";
  bits: number[];
  target: number;
  explanation: string;
};

export type CoordTask = TaskBase & {
  kind: "coord";
  gridSize: number;
  targetX: number;
  targetY: number;
  explanation: string;
};

export type MemoryTask = TaskBase & {
  kind: "memory";
  cards: { id: number; face: string; pairId: number }[];
  explanation: string;
};

export type GeneratedTask = ChoiceTask | BinaryTask | CoordTask | MemoryTask;

export const TOTAL_WEEKS = 37; // MEB 37 haftalık eğitim takvimi
export const TASKS_PER_WEEK = 24;

// Normalize any (week, totalWeeks) pair to a 1..12 difficulty tier
export function getDifficultyTier(week: number, totalWeeks: number = TOTAL_WEEKS): number {
  if (totalWeeks <= 1) return 1;
  const ratio = Math.min(1, Math.max(0, (week - 1) / (totalWeeks - 1)));
  return Math.min(12, Math.max(1, Math.round(ratio * 11) + 1));
}

export function getDifficultyMeta(
  week: number,
  totalWeeks: number = TOTAL_WEEKS
): { label: string; color: string; tier: number } {
  const tier = getDifficultyTier(week, totalWeeks);
  if (tier <= 4) {
    return { tier, label: `Seviye ${tier} • Kolay`, color: "bg-emerald-100 text-emerald-700" };
  }
  if (tier <= 8) {
    return { tier, label: `Seviye ${tier} • Orta`, color: "bg-amber-100 text-amber-800" };
  }
  return { tier, label: `Seviye ${tier} • İleri`, color: "bg-rose-100 text-rose-700" };
}

// Mulberry32 deterministic PRNG
function createRng(seed: number) {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function shuffle<T>(rng: () => number, arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function uniqueNumberOptions(
  rng: () => number,
  correct: number,
  spread: number,
  count = 4,
  allowNegative = false
): { label: string; value: string }[] {
  const set = new Set<number>([correct]);
  let guard = 0;
  while (set.size < count && guard < 120) {
    guard++;
    const delta = randInt(rng, 1, Math.max(2, spread)) * (rng() < 0.5 ? -1 : 1);
    const candidate = correct + delta;
    if (!allowNegative && candidate < 0) continue;
    set.add(candidate);
  }
  return shuffle(rng, Array.from(set)).map((n) => ({
    label: String(n),
    value: String(n),
  }));
}

// ---------- SHARED: EŞLEŞTİRME / HAFIZA OYUNU ----------
const PRESCHOOL_MEMORY_POOL = ["🤖", "🚀", "⭐", "🍎", "🐶", "🎈", "🚗", "🦋", "🌈", "🎵", "🧩", "🌙"];
const PRIMARY_MEMORY_POOL = ["💡", "🔋", "⚙️", "💻", "📡", "🔌", "🤖", "🎯", "🧠", "⚡", "🛰️", "🔧"];

function genMemoryMatch(
  rng: () => number,
  week: number,
  index: number,
  id: string,
  track: TrackId = "okul-oncesi"
): MemoryTask {
  const pool = track === "okul-oncesi" ? PRESCHOOL_MEMORY_POOL : PRIMARY_MEMORY_POOL;
  const pairCount = week <= 4 ? 3 : week <= 8 ? 4 : 6;
  const chosen = shuffle(rng, pool).slice(0, pairCount);
  const deck = shuffle(
    rng,
    chosen.flatMap((face, pairId) => [
      { face, pairId },
      { face, pairId },
    ])
  ).map((c, idx) => ({ id: idx, face: c.face, pairId: c.pairId }));

  return {
    id,
    week,
    index,
    kind: "memory",
    categoryLabel: "Eşleştirme",
    accent: "rose",
    prompt: `Aynı olan ${pairCount} çifti bul ve eşleştir!`,
    hint: "Kartlara sırayla dokun, açılan kartların yerini aklında tut.",
    cards: deck,
    explanation: `Harika hafıza! Tüm ${pairCount} çifti başarıyla eşleştirdin.`,
  };
}

// ---------- OKUL ÖNCESİ GENERATORS (9 KATEGORİ) ----------
const EMOJI_SETS: string[][] = [
  ["🔴", "🔵", "🟡", "🟢"],
  ["🍎", "🍌", "🍇", "🍓"],
  ["🐱", "🐶", "🐰", "🐼"],
  ["⭐", "🌙", "☀️", "☁️"],
  ["🚗", "🚀", "🚲", "⛵"],
  ["🔺", "🟦", "🟢", "🔶"],
];

function genEmojiPattern(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const pool = EMOJI_SETS[randInt(rng, 0, EMOJI_SETS.length - 1)];
  const [a, b, c, d] = shuffle(rng, pool);

  let shown: string[];
  let answer: string;
  let ruleName: string;

  if (tier <= 2) {
    shown = [a, b, a];
    answer = b;
    ruleName = "İki sembol sırayla tekrar ediyor (A-B).";
  } else if (tier <= 4) {
    if (rng() < 0.5) {
      shown = [a, b, a, b, a];
      answer = b;
      ruleName = "İki sembol sırayla tekrar ediyor (A-B).";
    } else {
      shown = [a, a, b, a, a];
      answer = b;
      ruleName = "İki aynı, bir farklı kuralı (A-A-B).";
    }
  } else if (tier <= 6) {
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      shown = [a, b, b, a, b];
      answer = b;
      ruleName = "Bir farklı, iki aynı kuralı (A-B-B).";
    } else if (mode === 1) {
      shown = [a, a, b, b, a];
      answer = a;
      ruleName = "İkişer tekrar kuralı (A-A-B-B).";
    } else {
      shown = [a, b, c, a, b];
      answer = c;
      ruleName = "Üç sembol sırayla tekrar ediyor (A-B-C).";
    }
  } else if (tier <= 9) {
    if (rng() < 0.5) {
      shown = [a, b, c, a, b];
      answer = c;
      ruleName = "Üçlü örüntü kuralı (A-B-C).";
    } else {
      shown = [a, a, b, c, a, a];
      answer = b;
      ruleName = "Dörtlü örüntü kuralı (A-A-B-C).";
    }
  } else {
    if (rng() < 0.5) {
      shown = [a, b, c, b, a, b];
      answer = c;
      ruleName = "Yansımalı örüntü kuralı (A-B-C-B).";
    } else {
      shown = [a, b, c, d, a, b];
      answer = c;
      ruleName = "Dört farklı sembollü ileri örüntü (A-B-C-D).";
    }
  }

  const optCount = tier >= 7 ? 4 : 3;
  const optSet = new Set<string>([answer]);
  for (const e of shuffle(rng, pool)) {
    if (optSet.size >= optCount) break;
    optSet.add(e);
  }

  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Örüntü",
    accent: "amber",
    prompt: "Soru işareti (?) yerine hangisi gelmeli?",
    hint: "Baştan itibaren sırayı yüksek sesle okuyarak tekrar eden grubu bulun.",
    visualItems: [...shown, "❓"],
    options: shuffle(rng, Array.from(optSet)).map((e) => ({ label: e, value: e })),
    correctValue: answer,
    explanation: ruleName,
  };
}

function genCountObjects(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const icons = ["⭐", "🍎", "🎈", "🤖", "🍓", "🦋", "🚀", "🐼"];
  const icon = icons[randInt(rng, 0, icons.length - 1)];
  const min = Math.min(10, Math.max(2, tier));
  const max = Math.min(15, tier + 3);
  const target = randInt(rng, min, max);
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Sayma",
    accent: "sky",
    prompt: `Aşağıda kaç tane ${icon} var?`,
    hint: "Her şekle parmağınızla tek tek dokunarak sayın.",
    visualItems: Array.from({ length: target }, () => icon),
    options: uniqueNumberOptions(rng, target, tier <= 4 ? 2 : 3, tier >= 6 ? 4 : 3, false),
    correctValue: String(target),
    explanation: `Toplam ${target} adet ${icon} bulunuyor.`,
  };
}

function genDirectionStep(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const dirs = [
    { label: "Sağa ➡️", value: "right", arrow: "➡️", opposite: "left" },
    { label: "Sola ⬅️", value: "left", arrow: "⬅️", opposite: "right" },
    { label: "Yukarı ⬆️", value: "up", arrow: "⬆️", opposite: "down" },
    { label: "Aşağı ⬇️", value: "down", arrow: "⬇️", opposite: "up" },
  ];
  const chosen = dirs[randInt(rng, 0, dirs.length - 1)];
  const isOpposite = tier >= 4 && (tier >= 8 || rng() < 0.6);
  const isDouble = tier >= 10 && rng() < 0.5;
  const answer = isDouble ? chosen : isOpposite ? dirs.find((d) => d.value === chosen.opposite)! : chosen;
  const opts = shuffle(
    rng,
    [answer, ...shuffle(rng, dirs.filter((d) => d.value !== answer.value)).slice(0, (tier >= 3 ? 4 : 3) - 1)]
  );
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Yön Bilgisi",
    accent: "emerald",
    prompt: isDouble
      ? "Bu okun TERSİNİN TERSİ hangi yöndür?"
      : isOpposite
        ? "Bu okun TAM TERSİ yön hangisidir?"
        : "Robot hangi yöne bakıyor?",
    hint: isOpposite ? "Okun gösterdiği yönün karşı tarafını düşünün." : "Okun ucuna dikkat edin.",
    visualItems: [chosen.arrow],
    options: opts.map((d) => ({ label: d.label, value: d.value })),
    correctValue: answer.value,
    explanation: `Doğru cevap ${answer.label}.`,
  };
}

function genSimpleRepeat(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const icon = ["🚀", "🚗", "🐢", "🐰"][randInt(rng, 0, 3)];
  const times = tier <= 2 ? randInt(rng, 2, 3) : tier <= 5 ? randInt(rng, 2, 4) : tier <= 8 ? randInt(rng, 3, 5) : randInt(rng, 4, 6);
  const steps = tier <= 3 ? 1 : tier <= 6 ? randInt(rng, 1, 2) : tier <= 9 ? randInt(rng, 2, 3) : randInt(rng, 2, 4);
  const total = times * steps;
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Mini Döngü",
    accent: "violet",
    prompt: `${icon} robotu ${times} kez "${steps} adım ileri" giderse toplam kaç adım atar?`,
    hint: "Her tekrarı sırayla toplayarak bulabilirsiniz.",
    visualItems: Array.from({ length: times }, () => `${steps}️⃣`),
    options: uniqueNumberOptions(rng, total, tier <= 4 ? 2 : 4, tier >= 7 ? 4 : 3, false),
    correctValue: String(total),
    explanation: `${times} kez ${steps} adım = ${total} adım eder.`,
  };
}

function genOddColor(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const easy = [
    { main: ["🍎", "🍌", "🍓"], odd: "🚗", why: "Diğerleri meyve, araba taşıttır." },
    { main: ["🐶", "🐱", "🐰"], odd: "🚀", why: "Diğerleri hayvan, roket araçtır." },
    { main: ["🚗", "🚲", "⛵"], odd: "🍇", why: "Diğerleri ulaşım aracı, üzüm meyvedir." },
    { main: ["⭐", "🌙", "☀️"], odd: "🎈", why: "Diğerleri gökyüzünde bulunur." },
    { main: ["📚", "✏️", "🎒"], odd: "🍦", why: "Diğerleri okul eşyasıdır." },
  ];
  const hard = [
    { main: ["🐦", "🦋", "✈️"], odd: "🐢", why: "Diğerleri uçabilir." },
    { main: ["🐟", "🐬", "🐙"], odd: "🦁", why: "Diğerleri suda yaşar." },
    { main: ["☀️", "🔥", "🌋"], odd: "❄️", why: "Diğerleri sıcaktır, kar soğuktur." },
    { main: ["🌲", "🌷", "🌻"], odd: "🤖", why: "Diğerleri canlı bitkidir." },
    { main: ["🎸", "🥁", "🎺"], odd: "⚽", why: "Diğerleri müzik aletidir." },
    { main: ["🍰", "🍪", "🍩"], odd: "🥕", why: "Diğerleri tatlıdır, havuç sebzedir." },
  ];
  const pool = tier <= 4 ? easy : tier <= 8 ? [...easy, ...hard] : hard;
  const pick = pool[randInt(rng, 0, pool.length - 1)];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Farklıyı Bul",
    accent: "rose",
    prompt: "Hangi kart diğerlerinden FARKLIDIR?",
    hint: "Kartlardan üçü aynı gruptadır.",
    options: shuffle(rng, [...pick.main, pick.odd]).map((e) => ({ label: e, value: e })),
    correctValue: pick.odd,
    explanation: pick.why,
  };
}

const DAILY_ORDER_BANK = [
  { p: "Tohum ekerken ÖNCE hangisini yaparız?", a: "Toprak hazırla", opts: ["Toprak hazırla", "Çiçek açar", "Meyve topla"] },
  { p: "Sabah giyinirken ÖNCE hangisini giyeriz?", a: "Çorap", opts: ["Çorap", "Ayakkabı", "Bağcık bağla"] },
  { p: "Sandviç yaparken EN SON hangisini yaparız?", a: "Afiyetle ye", opts: ["Ekmeği al", "Peyniri koy", "Afiyetle ye"] },
  { p: "Diş fırçalarken ÖNCE hangisini yaparız?", a: "Fırçayı al", opts: ["Fırçayı al", "Ağzını çalkala", "Gülümse"] },
  { p: "Resim çizerken EN SON hangisini yaparız?", a: "Boya ve sergile", opts: ["Kâğıt al", "Çizim yap", "Boya ve sergile"] },
  { p: "Yağmurda çıkarken ÖNCE hangisine bakarız?", a: "Hava durumu", opts: ["Hava durumu", "Su birikintisi", "Eve dön"] },
  { p: "Robotu çalıştırmadan ÖNCE hangisi gerekir?", a: "Pil / Enerji", opts: ["Pil / Enerji", "Alkışla", "Kutuya kaldır"] },
  { p: "Ellerimizi yıkarken ÖNCE hangisi yapılır?", a: "Musluğu aç", opts: ["Musluğu aç", "Kurula", "Çık"] },
  { p: "Pasta yaparken EN SON hangisi yapılır?", a: "Süsle ve dilimle", opts: ["Unu ekle", "Hamuru karıştır", "Süsle ve dilimle"] },
  { p: "Kitap okurken ÖNCE hangisini yaparız?", a: "Kapağı aç", opts: ["Kapağı aç", "Sayfayı kapat", "Rafa koy"] },
  { p: "Yatmadan ÖNCE hangisini yaparız?", a: "Pijamayı giy", opts: ["Pijamayı giy", "Okula git", "Kahvaltı yap"] },
  { p: "Meyve yemeden ÖNCE hangisini yaparız?", a: "Yıka", opts: ["Yıka", "Çöpü at", "Tabağı kaldır"] },
  { p: "Uçurtma uçurmadan ÖNCE ne gerekir?", a: "Rüzgâr kontrolü", opts: ["Rüzgâr kontrolü", "Eve dönmek", "Uykuya dalmak"] },
  { p: "Okula gitmeden ÖNCE hangisini hazırlarız?", a: "Okul çantası", opts: ["Okul çantası", "Akşam yemeği", "Gece lambası"] },
  { p: "Puzzle çözerken ÖNCE hangisi yapılır?", a: "Kutuyu açıp dök", opts: ["Kutuyu açıp dök", "Çerçevele", "Duvara as"] },
  { p: "Çay demlerken ÖNCE ne yapılır?", a: "Suyu ısıt", opts: ["Suyu ısıt", "Bardağa doldur", "İç"] },
];

function genDailyOrder(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const q = DAILY_ORDER_BANK[(tier * 5 + index + randInt(rng, 0, DAILY_ORDER_BANK.length - 1)) % DAILY_ORDER_BANK.length];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Sıralama",
    accent: "indigo",
    prompt: q.p,
    hint: "Günlük hayatta yaptığın sırayı gözünde canlandır.",
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: `Doğru adım: "${q.a}".`,
  };
}

const SORTING_BANK = [
  { item: "🍎 Elma", a: "Meyve", opts: ["Meyve", "Taşıt"] },
  { item: "🚀 Roket", a: "Uçar", opts: ["Uçar", "Yüzer"] },
  { item: "🐟 Balık", a: "Suda yaşar", opts: ["Suda yaşar", "Karada yaşar"] },
  { item: "❄️ Kar", a: "Soğuk", opts: ["Soğuk", "Sıcak"] },
  { item: "☀️ Güneş", a: "Gündüz", opts: ["Gündüz", "Gece"] },
  { item: "🌙 Ay", a: "Gece", opts: ["Gece", "Gündüz"] },
  { item: "🚗 Araba", a: "Teknolojik", opts: ["Teknolojik", "Doğal"] },
  { item: "🌲 Ağaç", a: "Canlı", opts: ["Canlı", "Cansız"] },
  { item: "🤖 Robot", a: "Cansız", opts: ["Canlı", "Cansız"] },
  { item: "🎸 Gitar", a: "Müzik", opts: ["Müzik", "Yiyecek"] },
  { item: "🥕 Havuç", a: "Sebze", opts: ["Sebze", "Meyve"] },
  { item: "⛵ Gemi", a: "Denizde gider", opts: ["Denizde gider", "Havada gider"] },
  { item: "🔥 Ateş", a: "Sıcak", opts: ["Sıcak", "Soğuk"] },
  { item: "🦋 Kelebek", a: "Uçar", opts: ["Uçar", "Yüzer"] },
  { item: "📚 Kitap", a: "Okul eşyası", opts: ["Okul eşyası", "Yiyecek"] },
  { item: "🐶 Köpek", a: "Canlı", opts: ["Canlı", "Cansız"] },
  { item: "💻 Bilgisayar", a: "Teknolojik", opts: ["Teknolojik", "Doğal"] },
  { item: "🍓 Çilek", a: "Meyve", opts: ["Meyve", "Giysi"] },
];

function genSorting(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const q = SORTING_BANK[(tier * 7 + index + randInt(rng, 0, SORTING_BANK.length - 1)) % SORTING_BANK.length];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Ayırma",
    accent: "emerald",
    prompt: "Bu kart hangi gruba aittir?",
    hint: "Özelliğini düşünüp doğru sepeti seç.",
    visualItems: [q.item],
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: `${q.item} → "${q.a}" grubuna aittir.`,
  };
}

const ROBOT_PARTS_BANK = [
  { p: "Robotun etrafını görmesini sağlayan parça?", a: "Kamera / Sensör", opts: ["Kamera / Sensör", "Tekerlek", "Pil"] },
  { p: "Robota hareket etmesi için enerji veren parça?", a: "Pil", opts: ["Pil", "Hoparlör", "Işık"] },
  { p: "Robotun yürümesini / gitmesini sağlayan parça?", a: "Motor & Tekerlek", opts: ["Motor & Tekerlek", "Ekran", "Mikrofon"] },
  { p: "Robotun ses çıkarmasını sağlayan parça?", a: "Hoparlör / Buzzer", opts: ["Hoparlör / Buzzer", "Kablo", "Tekerlek"] },
  { p: "Robotun karar veren beyni hangisidir?", a: "Kart (İşlemci)", opts: ["Kart (İşlemci)", "LED Işık", "Pil"] },
  { p: "Robotun karanlıkta ışık yakmasını sağlayan parça?", a: "LED", opts: ["LED", "Motor", "Düğme"] },
  { p: "Robotun düğmeye basıldığını anlayan parçası?", a: "Buton", opts: ["Buton", "Pil", "Tekerlek"] },
  { p: "Elektriği bir parçadan diğerine taşıyan şey?", a: "Kablo", opts: ["Kablo", "Boya", "Tekerlek"] },
  { p: "Robotun yüzünü / yazıyı gösteren parça?", a: "Ekran", opts: ["Ekran", "Pil", "Motor"] },
  { p: "Robotun sesimizi duymasını sağlayan parça?", a: "Mikrofon", opts: ["Mikrofon", "LED", "Tekerlek"] },
];

function genRobotPart(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const q = ROBOT_PARTS_BANK[(tier * 3 + index + randInt(rng, 0, ROBOT_PARTS_BANK.length - 1)) % ROBOT_PARTS_BANK.length];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Robot Parçası",
    accent: "sky",
    prompt: q.p,
    hint: "İnsan vücudundaki göz, kulak, beyin ve ayaklarla karşılaştır.",
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: `Doğru parça: ${q.a}.`,
  };
}

// ---------- İLKOKUL GENERATORS (11 KATEGORİ) ----------
function genNumberPattern(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  let seq: number[] = [];
  let nextVal = 0;
  let explanation = "";

  if (tier <= 2) {
    const step = tier === 1 ? randInt(rng, 1, 2) : randInt(rng, 2, 3);
    const start = randInt(rng, 1, tier * 5);
    seq = [0, 1, 2, 3].map((i) => start + i * step);
    nextVal = start + 4 * step;
    explanation = `Sayılar her adımda +${step} artıyor.`;
  } else if (tier <= 4) {
    const step = randInt(rng, tier, tier + 3);
    const start = randInt(rng, 3, 18);
    seq = [0, 1, 2, 3].map((i) => start + i * step);
    nextVal = start + 4 * step;
    explanation = `Sayılar her adımda +${step} artıyor.`;
  } else if (tier <= 6) {
    if (rng() < 0.5) {
      const step = randInt(rng, 3, 6);
      const start = randInt(rng, 35, 65);
      seq = [0, 1, 2, 3].map((i) => start - i * step);
      nextVal = start - 4 * step;
      explanation = `Sayılar her adımda -${step} azalıyor.`;
    } else {
      const start = randInt(rng, 2, 4);
      seq = [start, start * 2, start * 4, start * 8];
      nextVal = start * 16;
      explanation = "Her sayı bir öncekinin 2 katı (×2).";
    }
  } else if (tier <= 8) {
    const start = randInt(rng, 2, 5);
    if (rng() < 0.5) {
      seq = [start, start * 3, start * 9, start * 27];
      nextVal = start * 81;
      explanation = "Her sayı bir öncekinin 3 katı (×3).";
    } else {
      const step = randInt(rng, 6, 11);
      const s0 = randInt(rng, 45, 95);
      seq = [0, 1, 2, 3].map((i) => s0 - i * step);
      nextVal = s0 - 4 * step;
      explanation = `Sayılar her adımda -${step} azalıyor.`;
    }
  } else if (tier <= 10) {
    const a = randInt(rng, 3, 6);
    const b = randInt(rng, 1, 4);
    const start = randInt(rng, 5, 15);
    seq = [start, start + a, start + a - b, start + 2 * a - b];
    nextVal = start + 2 * a - 2 * b;
    explanation = `Kural sırayla +${a} ve -${b} şeklinde ilerliyor.`;
  } else {
    const start = randInt(rng, 1, 10);
    const d0 = randInt(rng, 2, 4);
    seq = [start, start + d0, start + d0 + (d0 + 1), start + d0 + (d0 + 1) + (d0 + 2)];
    nextVal = seq[3] + (d0 + 3);
    explanation = `Artış her adımda 1 büyüyor (+${d0}, +${d0 + 1}, +${d0 + 2}, +${d0 + 3}).`;
  }

  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Sayısal Örüntü",
    accent: "indigo",
    prompt: "Örüntüyü takip et. Soru işareti (?) yerine hangi sayı gelir?",
    hint: "Komşu iki sayı arasındaki farkın veya katın nasıl değiştiğine bak.",
    visualItems: [...seq.map(String), "?"],
    options: uniqueNumberOptions(rng, nextVal, tier <= 4 ? 5 : tier <= 8 ? 10 : 15, 4, false),
    correctValue: String(nextVal),
    explanation,
  };
}

function genLoopMath(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const start = tier <= 3 ? 0 : randInt(rng, 1, tier * 2);
  const repeats = Math.min(9, 2 + Math.floor(tier / 2) + randInt(rng, 0, 1));
  const step = randInt(rng, 2, Math.min(10, 3 + Math.floor(tier / 2)));
  const subtract = tier >= 7 && rng() < 0.5;
  const subVal = subtract ? randInt(rng, 2, Math.min(10, step + 3)) : 0;
  const doubleAfter = tier >= 10 && rng() < 0.45;

  let total = start + repeats * step;
  const lines = [`puan = ${start}`, `TEKRARLA (${repeats} kez) {`, `  puan = puan + ${step}`, `}`];
  if (subtract) {
    total -= subVal;
    lines.push(`puan = puan - ${subVal}`);
  }
  if (doubleAfter) {
    total *= 2;
    lines.push(`puan = puan × 2`);
  }

  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Döngü Mat.",
    accent: "emerald",
    prompt: "Bu kod çalıştığında 'puan' değişkeninin son değeri kaç olur?",
    hint: "Önce döngü sonucunu hesapla, varsa alttaki satırları sırayla uygula.",
    visualCode: lines,
    options: uniqueNumberOptions(rng, total, tier <= 5 ? 6 : 12, 4, false),
    correctValue: String(total),
    explanation: `Adım adım hesaplandığında sonuç ${total} olur.`,
  };
}

function genVariableBox(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const names = ["skor", "elma", "enerji", "altin", "adim"];
  const v = names[randInt(rng, 0, names.length - 1)];
  let val = randInt(rng, 2, 6 + tier);
  const lines = [`${v} = ${val}`];
  const opsCount = tier <= 2 ? 2 : tier <= 5 ? 3 : tier <= 8 ? 4 : tier <= 10 ? 5 : 6;
  for (let i = 0; i < opsCount; i++) {
    const r = rng();
    if (r < 0.45) {
      const add = randInt(rng, 2, 4 + Math.floor(tier / 2));
      val += add;
      lines.push(`${v} = ${v} + ${add}`);
    } else if (r < 0.8 && val > 3) {
      const sub = randInt(rng, 1, Math.min(6, val - 1));
      val -= sub;
      lines.push(`${v} = ${v} - ${sub}`);
    } else if (tier >= 4) {
      const mult = tier >= 10 && val <= 15 && rng() < 0.4 ? 3 : 2;
      val *= mult;
      lines.push(`${v} = ${v} × ${mult}`);
    } else {
      const add = randInt(rng, 2, 5);
      val += add;
      lines.push(`${v} = ${v} + ${add}`);
    }
  }
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Değişkenler",
    accent: "amber",
    prompt: `Satırlar sırayla çalıştığında '${v}' kutusunun son değeri nedir?`,
    hint: "Her satırdan sonra yeni sayıyı not ederek bir alt satıra geç.",
    visualCode: lines,
    options: uniqueNumberOptions(rng, val, tier <= 5 ? 6 : 12, 4, false),
    correctValue: String(val),
    explanation: `Tüm işlemler sırayla uygulandığında sonuç ${val} olur.`,
  };
}

function evalGate(gate: string, a: number, b: number): number {
  if (gate === "VE") return a & b;
  if (gate === "VEYA") return a | b;
  if (gate === "XOR") return a ^ b;
  return a;
}

function genLogicGate(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const a = randInt(rng, 0, 1);
  const b = randInt(rng, 0, 1);
  const c = randInt(rng, 0, 1);
  let expr = "";
  let result = 0;
  let explain = "";

  if (tier <= 2) {
    const gate = rng() < 0.5 ? "VE" : "VEYA";
    result = evalGate(gate, a, b);
    expr = `${a} ${gate} ${b} = ?`;
    explain = gate === "VE" ? "VE: İkisi de 1 ise sonuç 1." : "VEYA: En az biri 1 ise sonuç 1.";
  } else if (tier <= 4) {
    const gate = ["VE", "VEYA", "DEĞİL"][randInt(rng, 0, 2)];
    if (gate === "DEĞİL") {
      result = a === 1 ? 0 : 1;
      expr = `DEĞİL (${a}) = ?`;
      explain = "DEĞİL girişin tersini verir.";
    } else {
      result = evalGate(gate, a, b);
      expr = `${a} ${gate} ${b} = ?`;
      explain = gate === "VE" ? "VE: İkisi de 1 ise 1." : "VEYA: En az biri 1 ise 1.";
    }
  } else if (tier <= 6) {
    const gate = ["VE", "VEYA", "DEĞİL", "XOR"][randInt(rng, 0, 3)];
    if (gate === "DEĞİL") {
      result = a === 1 ? 0 : 1;
      expr = `DEĞİL (${a}) = ?`;
      explain = "DEĞİL girişin tersini verir.";
    } else {
      result = evalGate(gate, a, b);
      expr = `${a} ${gate} ${b} = ?`;
      explain = gate === "XOR" ? "XOR: Farklıysa 1, aynıysa 0." : gate === "VE" ? "VE: İkisi de 1 ise 1." : "VEYA: En az biri 1 ise 1.";
    }
  } else if (tier <= 9) {
    const g1 = rng() < 0.5 ? "VE" : "VEYA";
    const g2 = rng() < 0.5 ? "VE" : "VEYA";
    const inner = evalGate(g1, a, b);
    result = evalGate(g2, inner, c);
    expr = `(${a} ${g1} ${b}) ${g2} ${c} = ?`;
    explain = `Önce (${a} ${g1} ${b} = ${inner}), sonra ${inner} ${g2} ${c} = ${result}.`;
  } else {
    const g1 = ["VE", "VEYA", "XOR"][randInt(rng, 0, 2)];
    const inner = evalGate(g1, a, b);
    result = inner === 1 ? 0 : 1;
    expr = `DEĞİL (${a} ${g1} ${b}) = ?`;
    explain = `Önce (${a} ${g1} ${b} = ${inner}), sonra DEĞİL(${inner}) = ${result}.`;
  }

  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Mantık Kapısı",
    accent: "rose",
    prompt: "Mantık ifadesinin çıkışı 0 mı, 1 mi olur?",
    hint: "Parantez varsa önce parantezin içini hesapla.",
    visualItems: [expr],
    options: [
      { label: "0 (Kapalı)", value: "0" },
      { label: "1 (Açık)", value: "1" },
    ],
    correctValue: String(result),
    explanation: explain,
  };
}

function genBinaryTask(rng: () => number, tier: number, index: number, id: string): BinaryTask {
  let bits: number[];
  let min: number;
  let max: number;
  if (tier <= 2) {
    bits = [4, 2, 1];
    min = tier === 1 ? 1 : 2;
    max = tier === 1 ? 5 : 7;
  } else if (tier <= 4) {
    bits = [8, 4, 2, 1];
    min = tier === 3 ? 3 : 6;
    max = tier === 3 ? 11 : 15;
  } else if (tier <= 8) {
    bits = [16, 8, 4, 2, 1];
    min = 6 + tier;
    max = tier <= 6 ? 24 : 31;
  } else {
    bits = [32, 16, 8, 4, 2, 1];
    min = 20 + (tier - 9) * 5;
    max = Math.min(63, 42 + (tier - 9) * 7);
  }
  const target = randInt(rng, min, max);
  return {
    id,
    week: tier,
    index,
    kind: "binary",
    categoryLabel: "İkili Kod (0/1)",
    accent: "sky",
    prompt: `Ampulleri açıp kapatarak toplamda ${target} sayısını oluştur!`,
    hint: "En büyük sayıdan başlayarak hedefi aşmadan düğmeleri aç (1).",
    bits,
    target,
    explanation: `Seçtiğin açık (1) ampullerin toplamı tam olarak ${target} oldu.`,
  };
}

function genCoordTask(rng: () => number, tier: number, index: number, id: string): CoordTask {
  const gridSize = tier <= 2 ? 3 : tier <= 5 ? 4 : tier <= 8 ? 5 : 6;
  const targetX = randInt(rng, 1, gridSize);
  const targetY = randInt(rng, 1, gridSize);
  return {
    id,
    week: tier,
    index,
    kind: "coord",
    categoryLabel: "Koordinat Avı",
    accent: "violet",
    prompt: `Izgarada (x=${targetX}, y=${targetY}) noktasındaki kareye dokun!`,
    hint: "Önce soldan sağa (x), sonra aşağıdan yukarı (y) say.",
    gridSize,
    targetX,
    targetY,
    explanation: `Doğru kare (${targetX}, ${targetY}) konumunda!`,
  };
}

function genIfElse(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const threshold = randInt(rng, 5, 10 + tier * 2);
  const current = randInt(rng, 1, threshold + 8);
  const scenarios = [
    { name: "mesafe", unit: "cm", yes: "Dur!", no: "İleri Git", op: "<=" as const },
    { name: "pil", unit: "%", yes: "Devam Et", no: "Şarj Et", op: ">=" as const },
    { name: "skor", unit: "puan", yes: "Tebrikler!", no: "Tekrar Dene", op: ">=" as const },
    { name: "sicaklik", unit: "°C", yes: "Fanı Aç", no: "Fanı Kapat", op: ">=" as const },
    { name: "isik", unit: "lux", yes: "Lambayı Yak", no: "Kapalı Tut", op: "<=" as const },
    { name: "nem", unit: "%", yes: "Sulamayı Başlat", no: "Bekle", op: "<=" as const },
  ];
  const sc = scenarios[randInt(rng, 0, scenarios.length - 1)];

  if (tier >= 8) {
    const activeSwitch = rng() < 0.5;
    const cond1 = sc.op === "<=" ? current <= threshold : current >= threshold;
    const useAnd = rng() < 0.5;
    const hit = useAnd ? cond1 && activeSwitch : cond1 || activeSwitch;
    const opWord = useAnd ? "VE" : "VEYA";
    return {
      id,
      week: tier,
      index,
      kind: "choice",
      categoryLabel: "Eğer-İse",
      accent: "emerald",
      prompt: `Durum: ${sc.name} = ${current} ${sc.unit}, anahtar = ${activeSwitch ? "AÇIK" : "KAPALI"}. Robot ne yapar?`,
      hint: `Önce iki şartı ayrı ayrı kontrol et, sonra ${opWord} kuralını uygula.`,
      visualCode: [
        `EĞER (${sc.name} ${sc.op} ${threshold} ${opWord} anahtar == AÇIK) İSE:`,
        `  "${sc.yes}"`,
        `DEĞİLSE:`,
        `  "${sc.no}"`,
      ],
      options: shuffle(rng, [sc.yes, sc.no, "Sistemi Sıfırla"]).map((o) => ({ label: o, value: o })),
      correctValue: hit ? sc.yes : sc.no,
      explanation: `(${current} ${sc.op} ${threshold} → ${cond1 ? "D" : "Y"}) ${opWord} (anahtar=${activeSwitch ? "D" : "Y"}) = ${hit ? "DOĞRU" : "YANLIŞ"} → "${hit ? sc.yes : sc.no}".`,
    };
  }

  const hit = sc.op === "<=" ? current <= threshold : current >= threshold;
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Eğer-İse",
    accent: "emerald",
    prompt: `Durum: ${sc.name} = ${current} ${sc.unit} olduğunda robot ne yapar?`,
    hint: `${current} ${sc.op} ${threshold} karşılaştırmasının doğru olup olmadığını kontrol et.`,
    visualCode: [
      `EĞER (${sc.name} ${sc.op} ${threshold}) İSE:`,
      `  "${sc.yes}"`,
      `DEĞİLSE:`,
      `  "${sc.no}"`,
    ],
    options: shuffle(rng, [sc.yes, sc.no, "Bekle"]).map((o) => ({ label: o, value: o })),
    correctValue: hit ? sc.yes : sc.no,
    explanation: `${current} ${sc.op} ${threshold} koşulu ${hit ? "DOĞRU" : "YANLIŞ"} → "${hit ? sc.yes : sc.no}".`,
  };
}

const PRIMARY_QUIZ_BANK = [
  { p: "Bir hatayı (bug) bulup düzeltmeye ne denir?", a: "Hata Ayıklama", opts: ["Hata Ayıklama", "Kopyalama", "Silme"] },
  { p: "Bilgisayarların anladığı temel sayı sistemi hangisidir?", a: "İkili (0 ve 1)", opts: ["İkili (0 ve 1)", "Roma rakamları", "Sadece harf"] },
  { p: "Aynı komutu tekrar tekrar çalıştıran yapıya ne denir?", a: "Döngü", opts: ["Döngü", "Klasör", "Ekran"] },
  { p: "Ortamın ışığını ölçen devre elemanı hangisidir?", a: "LDR (Işık Sensörü)", opts: ["LDR (Işık Sensörü)", "Buzzer", "LED"] },
  { p: "Engellere olan uzaklığı ölçen sensör hangisidir?", a: "Mesafe Sensörü", opts: ["Mesafe Sensörü", "Buton", "Servo"] },
  { p: "Ses ve bip uyarısı veren küçük parça hangisidir?", a: "Buzzer", opts: ["Buzzer", "Direnç", "Kablo"] },
  { p: "LED'in aşırı akımdan yanmaması için ne bağlanır?", a: "Direnç", opts: ["Direnç", "Anten", "Hoparlör"] },
  { p: "Bir değeri hafızada saklayan etiketli alana ne denir?", a: "Değişken", opts: ["Değişken", "Pil", "Yazıcı"] },
  { p: "Belirli bir açıya dönebilen küçük motor hangisidir?", a: "Servo Motor", opts: ["Servo Motor", "Ekran", "Buzzer"] },
  { p: "Bir problemin adım adım çözüm planına ne denir?", a: "Algoritma", opts: ["Algoritma", "Ekran", "Batarya"] },
  { p: "Bilgisayarda ekrana dokunulan/tıklanan nokta nasıl gösterilir?", a: "Koordinat (x, y)", opts: ["Koordinat (x, y)", "Sadece renk", "Ses tonu"] },
  { p: "Akımı sadece tek yönde geçiren ışıklı eleman hangisidir?", a: "LED", opts: ["LED", "Pil", "Anahtar"] },
  { p: "Devreyi açıp kapamaya yarayan parça hangisidir?", a: "Buton / Anahtar", opts: ["Buton / Anahtar", "Ekran", "Sensör"] },
  { p: "Havadaki ısıyı ölçen sensör hangisidir?", a: "Sıcaklık Sensörü", opts: ["Sıcaklık Sensörü", "Tekerlek", "Kablo"] },
  { p: "Birden fazla komutu tek çatı altında toplamaya ne denir?", a: "Fonksiyon", opts: ["Fonksiyon", "Klavye", "Pil"] },
  { p: "8 bitlik veri grubuna bilgisayar biliminde ne denir?", a: "Byte", opts: ["Byte", "Volt", "Watt"] },
];

function genPrimaryQuiz(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const q = PRIMARY_QUIZ_BANK[(tier * 5 + index + randInt(rng, 0, PRIMARY_QUIZ_BANK.length - 1)) % PRIMARY_QUIZ_BANK.length];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Robotik Bilgi",
    accent: "sky",
    prompt: q.p,
    hint: "Günlük hayatta kullandığın elektronik cihazları düşün.",
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: `Doğru cevap: ${q.a}.`,
  };
}

const PRIMARY_DEBUG_BANK = [
  { p: "LED hiç yanmıyor. En olası hata nedir?", a: "LED ters bağlandı", opts: ["LED ters bağlandı", "Ekran parlaklığı", "Fare kablosu"] },
  { p: "Robot sürekli duvara çarpıyor. Hangi parça kontrol edilmeli?", a: "Mesafe sensörü", opts: ["Mesafe sensörü", "Ses hoparlörü", "Saat ayarı"] },
  { p: "Döngü hiç durmadan sonsuza kadar çalışıyor. Sebebi?", a: "Çıkış koşulu yok", opts: ["Çıkış koşulu yok", "Pil dolu", "Ekran kapalı"] },
  { p: "Değişken hep 0 kalıyor. Ne unutulmuş olabilir?", a: "Değer güncelleme", opts: ["Değer güncelleme", "Klavye ışığı", "Arka plan resmi"] },
  { p: "Buzzer bağlandı ama hiç ses çıkmıyor. İlk kontrol?", a: "Kablo & pin bağlantısı", opts: ["Kablo & pin bağlantısı", "Yazı tipi", "Duvar kâğıdı"] },
  { p: "Robot sola döneceğine sağa dönüyor. Nerede hata var?", a: "Dönüş komutu ters", opts: ["Dönüş komutu ters", "Pil rengi", "Ekran boyutu"] },
  { p: "Servo motor titriyor ama dönmüyor. Olası neden?", a: "Yetersiz güç / pil", opts: ["Yetersiz güç / pil", "Kısayol tuşu", "Ses ayarı"] },
  { p: "Işık sensörü gündüz bile karanlık okuyor. Ne yapmalı?", a: "Eşik değerini ayarlamak", opts: ["Eşik değerini ayarlamak", "Ekranı büyütmek", "Yazıcı bağlamak"] },
  { p: "Program çalışırken hiç tepki vermiyor. İlk bakılacak?", a: "Başlatma koşulu", opts: ["Başlatma koşulu", "Masaüstü simgesi", "Kutu rengi"] },
  { p: "Oyunda puan 1 yerine 2 artıyor. Hata nerededir?", a: "Artış miktarı yanlış", opts: ["Artış miktarı yanlış", "Ekran çözünürlüğü", "Pil doluluğu"] },
];

function genPrimaryDebug(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const q = PRIMARY_DEBUG_BANK[(tier * 3 + index + randInt(rng, 0, PRIMARY_DEBUG_BANK.length - 1)) % PRIMARY_DEBUG_BANK.length];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Hata Avı",
    accent: "rose",
    prompt: q.p,
    hint: "Sorunun doğrudan kaynağına odaklan.",
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: `Çözüm ipucu: ${q.a}.`,
  };
}

const FLOW_ORDER_BANK = [
  { p: "Bir program geliştirirken İLK adım hangisidir?", a: "Problemi anla", opts: ["Problemi anla", "Kodu yayınla", "Sunumu bitir"] },
  { p: "Koşullu kontrol (Eğer-İse) yapmadan önce ne gerekir?", a: "Veriyi / sensörü oku", opts: ["Veriyi / sensörü oku", "Bilgisayarı kapat", "Rengi değiştir"] },
  { p: "Algoritma yazdıktan sonra hatayı bulmak için ne yapılır?", a: "Test et & dene", opts: ["Test et & dene", "Hiç bakma", "Dosyayı sil"] },
  { p: "Robotun engel algılayıp durması için İLK hangi parça çalışır?", a: "Mesafe sensörü okur", opts: ["Mesafe sensörü okur", "Buzzer çalar", "Tekerlek durur"] },
  { p: "Döngü kullanırken EN SON ne kontrol edilir?", a: "Döngünün bittiği", opts: ["Döngünün bittiği", "Renk seçimi", "Yazı boyutu"] },
  { p: "Bir devreyi test etmeden ÖNCE ne yapılmalıdır?", a: "Bağlantıları kontrol et", opts: ["Bağlantıları kontrol et", "Kutuyu at", "Işığı kapat"] },
  { p: "Arduino'da LED yakmadan ÖNCE setup() içinde ne yapılır?", a: "pinMode OUTPUT ayarlanır", opts: ["pinMode OUTPUT ayarlanır", "Pil çıkarılır", "Kablo kesilir"] },
  { p: "3D yazıcıda parça basmadan ÖNCE modele ne uygulanır?", a: "Dilimleme (Slicing)", opts: ["Dilimleme (Slicing)", "Boya sürme", "Pil takma"] },
  { p: "Bir oyunda skor sayacı kullanmadan ÖNCE ne yapılmalıdır?", a: "skor = 0 tanımlanır", opts: ["skor = 0 tanımlanır", "Ekran kapatılır", "Ses kısılır"] },
  { p: "Akıllı sulama sisteminde pompa açılmadan ÖNCE ne ölçülür?", a: "Toprak nemi okunur", opts: ["Toprak nemi okunur", "Fan hızlanır", "Buzzer susar"] },
  { p: "Bir robot kolu cisim kaldırmadan ÖNCE ne yapmalıdır?", a: "Konuma hizalanır", opts: ["Konuma hizalanır", "Gücü keser", "Sıfırlanır"] },
  { p: "Kodda hata (bug) bulunduktan sonra EN SON ne yapılır?", a: "Tekrar test edilir", opts: ["Tekrar test edilir", "Kod silinir", "Ekran kapatılır"] },
];

function genFlowQuestion(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const q = FLOW_ORDER_BANK[randInt(rng, 0, FLOW_ORDER_BANK.length - 1)];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Akış Sırası",
    accent: "violet",
    prompt: q.p,
    hint: "Doğru algoritma sırasını düşün.",
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: `Doğru adım: "${q.a}".`,
  };
}

function genOrtaokulOhm(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const voltages = [5, 9, 12, 6, 10];
  const v = voltages[randInt(rng, 0, voltages.length - 1)];
  const vLed = 2;
  const currentsMa = [5, 10, 15, 20, 25];
  const iMa = currentsMa[randInt(rng, 0, currentsMa.length - 1)];
  const r = Math.round(((v - vLed) * 1000) / iMa);

  if (tier >= 7) {
    // Ask for Resistor R in Ohms
    const opts = Array.from(new Set([r, r + 50, Math.max(50, r - 50), r * 2])).slice(0, 4).map((x) => `${x} Ω`);
    return {
      id,
      week: tier,
      index,
      kind: "choice",
      categoryLabel: "Ohm Kanunu",
      accent: "amber",
      prompt: `${v}V kaynakta ${vLed}V LED'den tam ${iMa} mA geçmesi için kaç Ω direnç gerekir?`,
      hint: "Formül: R = (V_kaynak - V_LED) / I",
      visualCode: [`V = ${v} V`, `V_LED = ${vLed} V`, `I = ${iMa} mA`, `R = ? Ω`],
      options: shuffle(rng, opts).map((o) => ({ label: o, value: o })),
      correctValue: `${r} Ω`,
      explanation: `R = (${v} - ${vLed}) / ${iMa / 1000} A = ${r} Ω.`,
    };
  }

  const opts = Array.from(new Set([iMa, iMa + 5, Math.max(2, iMa - 5), iMa + 10])).slice(0, 4).map((x) => `${x} mA`);
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Ohm Kanunu",
    accent: "amber",
    prompt: `${v}V kaynakta ${vLed}V LED ve ${r}Ω dirençten geçen akım kaç mA olur?`,
    hint: "Formül: I = (V_kaynak - V_LED) / R",
    visualCode: [`V = ${v} V`, `V_LED = ${vLed} V`, `R = ${r} Ω`, `I = ? mA`],
    options: shuffle(rng, opts).map((o) => ({ label: o, value: o })),
    correctValue: `${iMa} mA`,
    explanation: `I = (${v} - ${vLed}) / ${r} = ${(iMa / 1000).toFixed(3)} A = ${iMa} mA.`,
  };
}

function genOrtaokulAlgo(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const mode = randInt(rng, 0, 5);
  if (mode === 0) {
    const n = tier <= 4 ? randInt(rng, 3, 5) : randInt(rng, 5, 8);
    const sum = (n * (n + 1)) / 2;
    return {
      id, week: tier, index, kind: "choice", categoryLabel: "Algoritma Arenası", accent: "violet",
      prompt: "Döngü bittiğinde `toplam` kaç olur?",
      hint: "1'den n'e kadar sayıları sırayla topla.",
      visualCode: ["int toplam = 0;", `for (int i = 1; i <= ${n}; i++) toplam += i;`],
      options: uniqueNumberOptions(rng, sum, 6, 4, false),
      correctValue: String(sum),
      explanation: `1 + ... + ${n} = ${sum}.`,
    };
  }
  if (mode === 1) {
    const b = randInt(rng, 3, 8);
    const a = randInt(rng, b * 2 + 1, b * 6 + b - 1);
    const rem = a % b;
    return {
      id, week: tier, index, kind: "choice", categoryLabel: "Algoritma Arenası", accent: "violet",
      prompt: "`kalan` değişkeni kaçtır?",
      hint: "Mod (%) operatörü bölmeden kalanı verir.",
      visualCode: [`kalan = ${a} % ${b}`],
      options: uniqueNumberOptions(rng, rem, Math.max(3, b - 1), 4, false),
      correctValue: String(rem),
      explanation: `${a} sayısının ${b}'ye bölümünden kalan ${rem}.`,
    };
  }
  if (mode === 2) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 2, 6);
    const ans = a * a + b * b;
    return {
      id, week: tier, index, kind: "choice", categoryLabel: "Algoritma Arenası", accent: "violet",
      prompt: "Ekran çıktısı nedir?",
      hint: "Önce f(a) ve f(b) karelerini hesaplayıp topla.",
      visualCode: ["def f(n): return n * n", `print(f(${a}) + f(${b}))`],
      options: uniqueNumberOptions(rng, ans, 8, 4, false),
      correctValue: String(ans),
      explanation: `${a * a} + ${b * b} = ${ans}.`,
    };
  }
  if (mode === 3) {
    const arr = [randInt(rng, 10, 25), randInt(rng, 26, 45), randInt(rng, 46, 65), randInt(rng, 66, 90)];
    const k = randInt(rng, 0, 3);
    return {
      id, week: tier, index, kind: "choice", categoryLabel: "Algoritma Arenası", accent: "violet",
      prompt: "Ekrana hangi sayı yazılır?",
      hint: "Dizilerde indeks 0'dan başlar.",
      visualCode: [`int d[] = {${arr.join(", ")}};`, `Serial.print(d[${k}]);`],
      options: shuffle(rng, arr).map((n) => ({ label: String(n), value: String(n) })),
      correctValue: String(arr[k]),
      explanation: `İndeks 0'dan başlar: d[${k}] = ${arr[k]}.`,
    };
  }
  if (mode === 4) {
    const p = randInt(rng, 3, 5);
    const lim = Math.pow(2, p);
    return {
      id, week: tier, index, kind: "choice", categoryLabel: "Algoritma Arenası", accent: "violet",
      prompt: "Döngü toplam kaç kez döner?",
      hint: "x her turda 2 katına çıkar.",
      visualCode: ["x = 1", `while x < ${lim}:`, "    x = x * 2"],
      options: uniqueNumberOptions(rng, p, 3, 4, false),
      correctValue: String(p),
      explanation: `2^${p} = ${lim} olduğu için döngü ${p} kez çalışır.`,
    };
  }
  const q = ORTAOKUL_ALGO_BANK[randInt(rng, 0, ORTAOKUL_ALGO_BANK.length - 1)];
  return {
    id, week: tier, index, kind: "choice", categoryLabel: "Algoritma Arenası", accent: "violet",
    prompt: q.p,
    hint: "Satırları tek tek çalıştırarak (trace) sonucu bul.",
    visualCode: q.code,
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: q.why,
  };
}

const ORTAOKUL_ALGO_BANK = [
  { p: "`v` yaklaşık kaç olur?", code: ["int v = map(512, 0, 1024, 0, 100);"], opts: ["25", "50", "75", "100"], a: "50", why: "512 tam orta noktadır → 50." },
  { p: "`f` değeri kaçtır?", code: ["int f = 1;", "for (int i=1; i<=4; i++) f *= i;"], opts: ["10", "16", "24", "32"], a: "24", why: "4! = 24." },
  { p: "`n` onluk tabanda kaçtır?", code: ["int n = 0b1011;"], opts: ["9", "10", "11", "13"], a: "11", why: "8+0+2+1 = 11." },
  { p: "Ekrana ne yazılır?", code: ["kelime = 'ROBOT'", "print(len(kelime) * 2)"], opts: ["5", "8", "10", "12"], a: "10", why: "5 harf × 2 = 10." },
  { p: "Kaç adet sayı yazdırılır?", code: ["for i in range(10, 0, -3):", "    print(i)"], opts: ["2", "3", "4", "5"], a: "4", why: "10, 7, 4, 1 (4 sayı)." },
  { p: "Takastan sonra `a - b` kaç olur?", code: ["a = 3; b = 7", "a, b = b, a"], opts: ["-4", "0", "4", "10"], a: "4", why: "a=7, b=3 → 7-3 = 4." },
];

const ORTAOKUL_DEBUG_BANK = [
  { p: "LED hiç yanmıyor. Hatalı satır/ayar?", code: ["pinMode(13, INPUT);", "digitalWrite(13, HIGH);"], opts: ["INPUT yerine OUTPUT", "HIGH yerine 2", "13 yerine A0"], a: "INPUT yerine OUTPUT", why: "LED'e sinyal vermek için pin OUTPUT yapılmalıdır." },
  { p: "Robot 15 cm altında durmalı. Hata nerede?", code: ["if mesafe > 15:", "    motor.dur()"], opts: ["> yerine < olmalı", "dur() yerine git()", "15 yerine 0"], a: "> yerine < olmalı", why: "Yaklaşınca durması için mesafe < 15 kontrolü gerekir." },
  { p: "LED 1 saniye yanmalı. Hata nedir?", code: ["digitalWrite(13, HIGH);", "delay(1);"], opts: ["delay(1000) olmalı", "HIGH yerine LOW", "delay(10) olmalı"], a: "delay(1000) olmalı", why: "delay milisaniye alır: 1 sn = 1000 ms." },
  { p: "Arduino Uno'da PWM çalışmıyor. Neden?", code: ["int led = 2;", "analogWrite(led, 128);"], opts: ["Pin 2 PWM değil (3,5,6,9,10,11)", "128 çok büyük", "digitalWrite gerekir"], a: "Pin 2 PWM değil (3,5,6,9,10,11)", why: "PWM (~) sadece 3,5,6,9,10,11 pinlerindedir." },
  { p: "Python'da SyntaxError veriyor. Sebebi?", code: ["if buton = 1:", "    print('Basıldı')"], opts: ["= yerine == olmalı", "if yerine for", "1 yerine '1'"], a: "= yerine == olmalı", why: "Eşitlik kontrolü için == kullanılır." },
  { p: "Potansiyometre hep 0 veya 1 dönüyor. Sebebi?", code: ["int v = digitalRead(A0);"], opts: ["analogRead(A0) olmalı", "A0 yerine 13", "int yerine bool"], a: "analogRead(A0) olmalı", why: "0–1023 arası okumak için analogRead gerekir." },
  { p: "SG90 servo motor zorlanıyor. Hatalı komut?", code: ["motor.write(250);"], opts: ["0–180 arası olmalı", "attach eksik", "delay eksik"], a: "0–180 arası olmalı", why: "Standart servo açısı 0°–180° arasındadır." },
  { p: "5V ve GND doğrudan birleştirildi. Sonuç?", opts: ["Kısa devre (tehlikeli)", "LED daha parlak yanar", "Daha hızlı çalışır"], a: "Kısa devre (tehlikeli)", code: ["5V ───────── GND"], why: "Doğrudan bağlamak karta zarar verir!" },
  { p: "Harici adaptörlü servo titriyor. Eksik adım?", code: ["Adaptör(+) → Servo(+)", "D9 → Servo(Sinyal)"], opts: ["Ortak GND bağlantısı", "Daha uzun kablo", "Ekstra LED"], a: "Ortak GND bağlantısı", why: "Güç kaynağı GND ile Arduino GND birleştirilmelidir." },
  { p: "Python `range(4)` kaç kez çalışır?", code: ["for i in range(4):", "    led.on()"], opts: ["4 kez (0,1,2,3)", "5 kez (1..5)", "3 kez (1..3)"], a: "4 kez (0,1,2,3)", why: "range(4) 0'dan 3'e kadar 4 değer üretir." },
  { p: "C++ derleyici hata veriyor. Eksik karakter?", code: ["pinMode(8, OUTPUT)", "digitalWrite(8, HIGH);"], opts: ["İlk satırda noktalı virgül (;)", "HIGH küçük harf olmalı", "8 yerine 80"], a: "İlk satırda noktalı virgül (;)", why: "C++ dilinde her ifade `;` ile biter." },
  { p: "Sayaç hep 1 yazdırıyor. Neden?", code: ["void loop() {", "  int s = 0; s++;", "}"], opts: ["s global tanımlanmalı", "s++ yanlış", "loop() silinmeli"], a: "s global tanımlanmalı", why: "Her turda sıfırlandığı için artmaz." },
];

function genOrtaokulDebug(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const q = ORTAOKUL_DEBUG_BANK[randInt(rng, 0, ORTAOKUL_DEBUG_BANK.length - 1)];
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Hata Avı",
    accent: "rose",
    prompt: q.p,
    hint: "Pin modu, operatör veya birimi dikkatlice kontrol et.",
    visualCode: q.code,
    options: shuffle(rng, q.opts).map((o) => ({ label: o, value: o })),
    correctValue: q.a,
    explanation: q.why,
  };
}

function genOrtaokulSensor(rng: () => number, tier: number, index: number, id: string): ChoiceTask {
  const thresh = 15 + randInt(rng, 0, 25 + tier);
  const val = randInt(rng, 5, thresh + 25);
  const sensors = [
    { name: "mesafe (ultrasonik)", unit: "cm", yes: "Alarm Çal", no: "Devam Et", op: "<=" },
    { name: "ışık (LDR)", unit: "lux", yes: "Lambayı Yak", no: "Kapalı Tut", op: "<=" },
    { name: "sıcaklık (DHT11)", unit: "°C", yes: "Fanı Aç", no: "Fan Kapalı", op: ">=" },
    { name: "toprak nemi", unit: "%", yes: "Pompayı Aç", no: "Pompa Kapalı", op: "<=" },
    { name: "gaz (MQ-2)", unit: "ppm", yes: "Aspiratörü Aç", no: "Normal Mod", op: ">=" },
    { name: "ses (dB)", unit: "dB", yes: "Sessizlik Uyarısı", no: "Bekle", op: ">=" },
  ];
  const sc = sensors[randInt(rng, 0, sensors.length - 1)];
  if (tier >= 8) {
    const sw = rng() < 0.5 ? 1 : 0;
    const useAnd = rng() < 0.5;
    const c1 = sc.op === "<=" ? val <= thresh : val >= thresh;
    const cond = useAnd ? c1 && sw === 1 : c1 || sw === 1;
    const opSym = useAnd ? "&&" : "||";
    return {
      id,
      week: tier,
      index,
      kind: "choice",
      categoryLabel: "Sensör Akademisi",
      accent: "sky",
      prompt: `${sc.name} = ${val} ${sc.unit} ve anahtar = ${sw}. Sistem ne yapar?`,
      hint: `Hem sensör eşiğini hem anahtar durumunu (${opSym}) birlikte değerlendir.`,
      visualCode: [
        `if (olcum ${sc.op} ${thresh} ${opSym} anahtar == 1) {`,
        `  "${sc.yes}";`,
        `} else {`,
        `  "${sc.no}";`,
        `}`,
      ],
      options: shuffle(rng, [sc.yes, sc.no, "Sistemi Kapat"]).map((o) => ({ label: o, value: o })),
      correctValue: cond ? sc.yes : sc.no,
      explanation: `(${c1 ? "1" : "0"} ${opSym} ${sw}) → ${cond ? "DOĞRU" : "YANLIŞ"} → "${cond ? sc.yes : sc.no}".`,
    };
  }
  const cond = sc.op === "<=" ? val <= thresh : val >= thresh;
  return {
    id,
    week: tier,
    index,
    kind: "choice",
    categoryLabel: "Sensör Akademisi",
    accent: "sky",
    prompt: `${sc.name} değeri ${val} ${sc.unit} ölçüldü. Sistem ne yapar?`,
    hint: `${val} sayısını ${thresh} eşik değeriyle karşılaştır.`,
    visualCode: [
      `if (olcum ${sc.op} ${thresh}) {`,
      `  "${sc.yes}";`,
      `} else {`,
      `  "${sc.no}";`,
      `}`,
    ],
    options: shuffle(rng, [sc.yes, sc.no, "Sistemi Kapat"]).map((o) => ({ label: o, value: o })),
    correctValue: cond ? sc.yes : sc.no,
    explanation: `${val} ${sc.op} ${thresh} koşulu ${cond ? "DOĞRU" : "YANLIŞ"} → "${cond ? sc.yes : sc.no}".`,
  };
}

export function generateWeeklyPlan(
  track: TrackId,
  week: number,
  seedOffset = 0,
  totalWeeks: number = TOTAL_WEEKS
): GeneratedTask[] {
  const tier = getDifficultyTier(week, totalWeeks);
  const baseSeed =
    (track === "ortaokul" ? 303900 : track === "ilkokul" ? 202600 : 101300) +
    week * 131 +
    totalWeeks * 17 +
    seedOffset * 1999;
  const rng = createRng(baseSeed);

  type GenFn = (rng: () => number, tier: number, index: number, id: string) => GeneratedTask;

  const generators: GenFn[] =
    track === "okul-oncesi"
      ? [
          genEmojiPattern,
          (r, t, idx, id) => genMemoryMatch(r, t, idx, id, "okul-oncesi"),
          genCountObjects,
          genDirectionStep,
          genSimpleRepeat,
          genOddColor,
          genDailyOrder,
          genSorting,
          genRobotPart,
        ]
      : track === "ortaokul"
        ? [
            genOrtaokulAlgo,
            genOrtaokulDebug,
            genOrtaokulOhm,
            genOrtaokulSensor,
            genLogicGate,
            genBinaryTask,
            genCoordTask,
            genVariableBox,
            genLoopMath,
            (r, t, idx, id) => genMemoryMatch(r, t, idx, id, "ilkokul"),
          ]
        : [
            genNumberPattern,
            (r, t, idx, id) => genMemoryMatch(r, t, idx, id, "ilkokul"),
            genLoopMath,
            genVariableBox,
            genLogicGate,
            genBinaryTask,
            genCoordTask,
            genIfElse,
            genPrimaryQuiz,
            genPrimaryDebug,
            genFlowQuestion,
          ];

  const shuffledGens = shuffle(rng, generators);
  const tasks: GeneratedTask[] = [];
  const seenKeys = new Set<string>();

  // Pass a non-repeating rotation index into banks while keeping difficulty tier smooth
  const taskOffset = (week - 1) * TASKS_PER_WEEK;

  for (let i = 0; i < TASKS_PER_WEEK; i++) {
    const gen = shuffledGens[i % shuffledGens.length];
    let task: GeneratedTask = gen(
      rng,
      tier,
      taskOffset + i,
      `${track}-w${week}-t${totalWeeks}-${i}-${seedOffset}`
    );
    let attempts = 0;
    while (attempts < 16) {
      const key =
        task.kind === "choice"
          ? `${task.categoryLabel}|${task.prompt}|${(task.visualItems || []).join(",")}|${(task.visualCode || []).join(";")}`
          : task.kind === "binary"
            ? `bin|${task.target}`
            : task.kind === "coord"
              ? `coord|${task.gridSize}|${task.targetX},${task.targetY}`
              : `mem|${task.cards.map((c) => c.face).sort().join("")}`;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        break;
      }
      attempts++;
      task = gen(
        rng,
        tier,
        taskOffset + i + attempts * 7,
        `${track}-w${week}-t${totalWeeks}-${i}-${seedOffset}-r${attempts}`
      );
    }
    tasks.push(task);
  }

  return tasks;
}
