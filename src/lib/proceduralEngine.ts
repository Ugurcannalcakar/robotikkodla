// Deterministic Seeded Procedural Task Engine for robotikkodla.com
// Supports unlimited reproducible tasks organized by week and track.

export type TrackId = "okul-oncesi" | "ilkokul";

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
  bits: number[]; // e.g. [8,4,2,1] or [16,8,4,2,1]
  target: number;
  explanation: string;
};

export type CoordTask = TaskBase & {
  kind: "coord";
  gridSize: number; // 3, 4, or 5
  targetX: number; // 1-indexed from left
  targetY: number; // 1-indexed from bottom
  explanation: string;
};

export type GeneratedTask = ChoiceTask | BinaryTask | CoordTask;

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
  while (set.size < count && guard < 100) {
    guard++;
    const delta = randInt(rng, 1, spread) * (rng() < 0.5 ? -1 : 1);
    const candidate = correct + delta;
    if (!allowNegative && candidate < 0) continue;
    set.add(candidate);
  }
  return shuffle(rng, Array.from(set)).map((n) => ({
    label: String(n),
    value: String(n),
  }));
}

export function getDifficultyMeta(week: number): {
  label: "Kolay" | "Orta" | "İleri";
  color: string;
} {
  if (week <= 4) return { label: "Kolay", color: "bg-emerald-100 text-emerald-700" };
  if (week <= 8) return { label: "Orta", color: "bg-amber-100 text-amber-800" };
  return { label: "İleri", color: "bg-rose-100 text-rose-700" };
}

const EMOJI_SETS: string[][] = [
  ["🔴", "🔵", "🟡", "🟢"],
  ["🍎", "🍌", "🍇", "🍓"],
  ["🐱", "🐶", "🐰", "🐼"],
  ["⭐", "🌙", "☀️", "☁️"],
  ["🚗", "🚀", "🚲", "⛵"],
  ["🔺", "🟦", "🟢", "🔶"],
];

function genEmojiPattern(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const pool = EMOJI_SETS[randInt(rng, 0, EMOJI_SETS.length - 1)];
  const [a, b, c] = shuffle(rng, pool);

  let template: string[];
  let ruleName: string;
  if (week <= 3) {
    template = [a, b, a, b, a];
    ruleName = "İki sembol sırayla tekrar ediyor (A-B).";
  } else if (week <= 6) {
    const pick = randInt(rng, 0, 1);
    if (pick === 0) {
      template = [a, a, b, a, a];
      ruleName = "İki aynı, bir farklı kuralı (A-A-B).";
    } else {
      template = [a, b, b, a, b];
      ruleName = "Bir farklı, iki aynı kuralı (A-B-B).";
    }
  } else {
    template = [a, b, c, a, b];
    ruleName = "Üç sembol sırayla tekrar ediyor (A-B-C).";
  }

  const shown = template;
  const answer =
    week <= 3 ? b : week <= 6 ? b : c;
  const displaySeq = [...shown, "❓"];

  const optionEmojis = shuffle(rng, Array.from(new Set([answer, a, b, c])).slice(0, 3));
  if (optionEmojis.length < 3) {
    const extra = pool.find((e) => !optionEmojis.includes(e));
    if (extra) optionEmojis.push(extra);
  }

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Örüntü",
    accent: "amber",
    prompt: "Soru işareti (?) yerine hangisi gelmeli?",
    hint: "Baştan itibaren sırayı yüksek sesle okuyarak tekrar eden parçayı bulun.",
    visualItems: displaySeq,
    options: shuffle(rng, optionEmojis).map((e) => ({ label: e, value: e })),
    correctValue: answer,
    explanation: ruleName,
  };
}

function genCountObjects(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const icons = ["⭐", "🍎", "🎈", "🤖", "🍓", "🦋"];
  const icon = icons[randInt(rng, 0, icons.length - 1)];
  const min = week <= 3 ? 2 : week <= 7 ? 4 : 6;
  const max = week <= 3 ? 5 : week <= 7 ? 8 : 10;
  const target = randInt(rng, min, max);
  const items = Array.from({ length: target }, () => icon);

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Sayma & Miktar",
    accent: "sky",
    prompt: `Aşağıda kaç tane ${icon} var?`,
    hint: "Her şekle parmağınızla tek tek dokunarak sayın.",
    visualItems: items,
    options: uniqueNumberOptions(rng, target, 2, 3, false),
    correctValue: String(target),
    explanation: `Toplam ${target} adet ${icon} bulunuyor.`,
  };
}

function genDirectionStep(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const dirs = [
    { label: "Sağa ➡️", value: "right", arrow: "➡️", opposite: "left" },
    { label: "Sola ⬅️", value: "left", arrow: "⬅️", opposite: "right" },
    { label: "Yukarı ⬆️", value: "up", arrow: "⬆️", opposite: "down" },
    { label: "Aşağı ⬇️", value: "down", arrow: "⬇️", opposite: "up" },
  ];
  const chosen = dirs[randInt(rng, 0, dirs.length - 1)];
  const isOpposite = week >= 5 && rng() < 0.5;
  const answer = isOpposite
    ? dirs.find((d) => d.value === chosen.opposite)!
    : chosen;

  const opts = shuffle(
    rng,
    [answer, ...shuffle(rng, dirs.filter((d) => d.value !== answer.value)).slice(0, 2)]
  );

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Yön Bilgisi",
    accent: "emerald",
    prompt: isOpposite
      ? `Bu okun TAM TERSİ yön hangisidir?`
      : `Robot hangi yöne bakıyor?`,
    hint: isOpposite
      ? "Okun gösterdiği yönün karşı tarafını düşünün."
      : "Okun ucunun hangi tarafa baktığına dikkat edin.",
    visualItems: [chosen.arrow],
    options: opts.map((d) => ({ label: d.label, value: d.value })),
    correctValue: answer.value,
    explanation: isOpposite
      ? `${chosen.label} yönünün tersi ${answer.label} yönüdür.`
      : `Doğru yön ${answer.label}.`,
  };
}

function genSimpleRepeat(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const icon = ["🚀", "🚗", "🐢", "🐰"][randInt(rng, 0, 3)];
  const times = week <= 4 ? randInt(rng, 2, 3) : randInt(rng, 2, 4);
  const steps = week <= 4 ? 1 : randInt(rng, 1, 2);
  const total = times * steps;

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Mini Döngü",
    accent: "violet",
    prompt: `${icon} robotu ${times} kez "${steps} adım ileri" giderse toplam kaç adım atar?`,
    hint: "Her tekrarı parmaklarınızla sayarak toplayabilirsiniz.",
    visualItems: Array.from({ length: times }, () => `${steps}️⃣`),
    options: uniqueNumberOptions(rng, total, 2, 3, false),
    correctValue: String(total),
    explanation: `${times} kez ${steps} adım = ${total} adım eder.`,
  };
}

function genOddColor(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const pairs: [string, string, string][] = [
    ["🍎", "🚗", "Diğerleri meyve / yiyecek"],
    ["🐶", "🐱", "Diğerleri araç"],
    ["⭐", "🌙", "Diğerleri gökyüzü"],
    ["🔵", "🔴", "Diğerleri aynı şekil/renk grubu"],
  ];
  const groupItems = [
    { main: ["🍎", "🍌", "🍓"], odd: "🚗", why: "Diğerleri meyve, araba bir taşıttır." },
    { main: ["🐶", "🐱", "🐰"], odd: "🚀", why: "Diğerleri hayvan, roket bir araçtır." },
    { main: ["🚗", "🚲", "⛵"], odd: "🍇", why: "Diğerleri ulaşım aracı, üzüm bir meyvedir." },
    { main: ["⭐", "🌙", "☀️"], odd: "🎈", why: "Diğerleri gökyüzünde bulunur." },
    { main: ["🔴", "🔵", "🟢"], odd: "🐱", why: "Diğerleri geometrik renkli dairedir." },
    { main: ["📚", "✏️", "🎒"], odd: "🍦", why: "Diğerleri okul eşyasıdır." },
  ];
  void pairs;
  const pick = groupItems[randInt(rng, 0, groupItems.length - 1)];
  const chosen3 = shuffle(rng, pick.main).slice(0, 3);
  const all = shuffle(rng, [...chosen3, pick.odd]);

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Farklıyı Bul",
    accent: "rose",
    prompt: "Hangi kart diğerlerinden FARKLIDIR?",
    hint: "Kartlardan üçü aynı gruptadır. Ortak özelliği konuşun.",
    options: all.map((e) => ({ label: e, value: e })),
    correctValue: pick.odd,
    explanation: pick.why,
  };
}

function genNumberPattern(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  let seq: number[] = [];
  let nextVal = 0;
  let explanation = "";

  if (week <= 4) {
    const step = randInt(rng, 2, 5);
    const start = randInt(rng, 1, 10);
    seq = [0, 1, 2, 3].map((i) => start + i * step);
    nextVal = start + 4 * step;
    explanation = `Sayılar her adımda +${step} artıyor.`;
  } else if (week <= 8) {
    const mode = randInt(rng, 0, 1);
    if (mode === 0) {
      const step = randInt(rng, 3, 7);
      const start = randInt(rng, 35, 70);
      seq = [0, 1, 2, 3].map((i) => start - i * step);
      nextVal = start - 4 * step;
      explanation = `Sayılar her adımda -${step} azalıyor.`;
    } else {
      const start = randInt(rng, 2, 5);
      seq = [start, start * 2, start * 4, start * 8];
      nextVal = start * 16;
      explanation = "Her sayı bir öncekinin 2 katı (×2).";
    }
  } else {
    const a = randInt(rng, 2, 4);
    const b = randInt(rng, 5, 9);
    const start = randInt(rng, 2, 8);
    seq = [start, start + a, start + a + b, start + 2 * a + b];
    nextVal = start + 2 * a + 2 * b;
    explanation = `Kural sırayla +${a} ve +${b} şeklinde ilerliyor.`;
  }

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Sayısal Örüntü",
    accent: "indigo",
    prompt: "Örüntüyü takip et. Soru işareti (?) yerine hangi sayı gelir?",
    hint: "Komşu iki sayı arasındaki farkı veya katı kontrol et.",
    visualItems: [...seq.map(String), "?"],
    options: uniqueNumberOptions(rng, nextVal, week <= 4 ? 6 : 12, 4, false),
    correctValue: String(nextVal),
    explanation,
  };
}

function genLoopMath(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const start = week <= 4 ? 0 : randInt(rng, 2, 10);
  const repeats = week <= 4 ? randInt(rng, 2, 4) : week <= 8 ? randInt(rng, 3, 6) : randInt(rng, 4, 8);
  const step = week <= 4 ? randInt(rng, 2, 5) : randInt(rng, 3, 8);
  const subtract = week >= 9 && rng() < 0.4;
  const total = subtract ? start + repeats * step - step : start + repeats * step;

  const lines = [
    `puan = ${start}`,
    `TEKRARLA (${repeats} kez) {`,
    `  puan = puan + ${step}`,
    `}`,
  ];
  if (subtract) {
    lines.push(`puan = puan - ${step}`);
  }

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Döngü Matematiği",
    accent: "emerald",
    prompt: "Bu kod çalıştığında 'puan' değişkeninin son değeri kaç olur?",
    hint: "Döngü bloğunun içindeki işlemi parantezdeki sayı kadar tekrarla.",
    visualCode: lines,
    options: uniqueNumberOptions(rng, total, 6, 4, false),
    correctValue: String(total),
    explanation: subtract
      ? `${start} + (${repeats} × ${step}) - ${step} = ${total}.`
      : `${start} + (${repeats} × ${step}) = ${total}.`,
  };
}

function genVariableBox(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const names = ["skor", "elma", "enerji", "altin", "adim"];
  const v = names[randInt(rng, 0, names.length - 1)];
  let val = randInt(rng, 3, 12);
  const lines = [`${v} = ${val}`];

  const opsCount = week <= 4 ? 2 : week <= 8 ? 3 : 4;
  for (let i = 0; i < opsCount; i++) {
    const r = rng();
    if (r < 0.45) {
      const add = randInt(rng, 2, 7);
      val += add;
      lines.push(`${v} = ${v} + ${add}`);
    } else if (r < 0.8 && val > 3) {
      const sub = randInt(rng, 1, Math.min(5, val - 1));
      val -= sub;
      lines.push(`${v} = ${v} - ${sub}`);
    } else {
      val *= 2;
      lines.push(`${v} = ${v} × 2`);
    }
  }

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Değişken Kutusu",
    accent: "amber",
    prompt: `Satırlar sırayla çalıştığında '${v}' kutusunun son değeri nedir?`,
    hint: "Her satırdan sonra yeni sayıyı aklında tutarak bir alt satıra geç.",
    visualCode: lines,
    options: uniqueNumberOptions(rng, val, 6, 4, false),
    correctValue: String(val),
    explanation: `Tüm işlemler sırayla uygulandığında sonuç ${val} olur.`,
  };
}

function genLogicGate(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const a = randInt(rng, 0, 1);
  const b = randInt(rng, 0, 1);
  const gates = week <= 4 ? ["VE", "VEYA"] : week <= 8 ? ["VE", "VEYA", "DEĞİL"] : ["VE", "VEYA", "DEĞİL", "XOR"];
  const gate = gates[randInt(rng, 0, gates.length - 1)];

  let result = 0;
  let expr = "";
  let explain = "";

  if (gate === "VE") {
    result = a & b;
    expr = `${a} VE ${b} = ?`;
    explain = "VE kapısında sonucun 1 olması için iki girişin de 1 olması gerekir.";
  } else if (gate === "VEYA") {
    result = a | b;
    expr = `${a} VEYA ${b} = ?`;
    explain = "VEYA kapısında en az bir giriş 1 ise sonuç 1 olur.";
  } else if (gate === "DEĞİL") {
    result = a === 1 ? 0 : 1;
    expr = `DEĞİL (${a}) = ?`;
    explain = "DEĞİL kapısı girişin tersini verir (0 → 1, 1 → 0).";
  } else {
    result = a ^ b;
    expr = `${a} XOR ${b} = ?`;
    explain = "XOR kapısında girişler birbirinden farklıysa sonuç 1 olur.";
  }

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Mantık Kapısı",
    accent: "rose",
    prompt: "Mantık kapısının çıkışı 0 mı, 1 mi olur?",
    hint:
      gate === "VE"
        ? "VE: Her ikisi de 1 ise sonuç 1'dir."
        : gate === "VEYA"
          ? "VEYA: En az biri 1 ise sonuç 1'dir."
          : gate === "DEĞİL"
            ? "DEĞİL: Değerin tam tersini al."
            : "XOR: İkisi farklıysa 1, aynıysa 0.",
    visualItems: [expr],
    options: [
      { label: "0 (Kapalı)", value: "0" },
      { label: "1 (Açık)", value: "1" },
    ],
    correctValue: String(result),
    explanation: `${expr.replace("?", String(result))} — ${explain}`,
  };
}

function genBinaryTask(
  rng: () => number,
  week: number,
  index: number,
  id: string
): BinaryTask {
  const bits = week <= 4 ? [8, 4, 2, 1] : [16, 8, 4, 2, 1];
  const min = week <= 4 ? 2 : week <= 8 ? 6 : 12;
  const max = week <= 4 ? 12 : week <= 8 ? 24 : 31;
  const target = randInt(rng, min, max);

  return {
    id,
    week,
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

function genCoordTask(
  rng: () => number,
  week: number,
  index: number,
  id: string
): CoordTask {
  const gridSize = week <= 4 ? 3 : week <= 8 ? 4 : 5;
  const targetX = randInt(rng, 1, gridSize);
  const targetY = randInt(rng, 1, gridSize);

  return {
    id,
    week,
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

export const TOTAL_WEEKS = 12;

export function generateWeeklyPlan(
  track: TrackId,
  week: number,
  seedOffset = 0
): GeneratedTask[] {
  const baseSeed = (track === "ilkokul" ? 202600 : 101300) + week * 97 + seedOffset * 1337;
  const rng = createRng(baseSeed);

  if (track === "okul-oncesi") {
    return [
      genEmojiPattern(rng, week, 0, `${track}-w${week}-0-${seedOffset}`),
      genCountObjects(rng, week, 1, `${track}-w${week}-1-${seedOffset}`),
      genDirectionStep(rng, week, 2, `${track}-w${week}-2-${seedOffset}`),
      genSimpleRepeat(rng, week, 3, `${track}-w${week}-3-${seedOffset}`),
      genOddColor(rng, week, 4, `${track}-w${week}-4-${seedOffset}`),
      genEmojiPattern(rng, week + 1, 5, `${track}-w${week}-5-${seedOffset}`),
    ];
  }

  return [
    genNumberPattern(rng, week, 0, `${track}-w${week}-0-${seedOffset}`),
    genLoopMath(rng, week, 1, `${track}-w${week}-1-${seedOffset}`),
    genVariableBox(rng, week, 2, `${track}-w${week}-2-${seedOffset}`),
    genLogicGate(rng, week, 3, `${track}-w${week}-3-${seedOffset}`),
    genBinaryTask(rng, week, 4, `${track}-w${week}-4-${seedOffset}`),
    genCoordTask(rng, week, 5, `${track}-w${week}-5-${seedOffset}`),
  ];
}
