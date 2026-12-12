// Deterministic Seeded Procedural Task Engine for robotikkodla.com
// Smooth week-by-week difficulty scaling from Week 1 to Week 12+.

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

export function getDifficultyMeta(week: number): {
  label: string;
  color: string;
} {
  if (week <= 4) return { label: `Seviye ${week} • Kolay`, color: "bg-emerald-100 text-emerald-700" };
  if (week <= 8) return { label: `Seviye ${week} • Orta`, color: "bg-amber-100 text-amber-800" };
  return { label: `Seviye ${week} • İleri`, color: "bg-rose-100 text-rose-700" };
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
  const [a, b, c, d] = shuffle(rng, pool);

  let shown: string[];
  let answer: string;
  let ruleName: string;

  if (week <= 2) {
    shown = [a, b, a];
    answer = b;
    ruleName = "İki sembol sırayla tekrar ediyor (A-B).";
  } else if (week <= 4) {
    if (rng() < 0.5) {
      shown = [a, b, a, b, a];
      answer = b;
      ruleName = "İki sembol sırayla tekrar ediyor (A-B).";
    } else {
      shown = [a, a, b, a, a];
      answer = b;
      ruleName = "İki aynı, bir farklı kuralı (A-A-B).";
    }
  } else if (week <= 6) {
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
  } else if (week <= 9) {
    const mode = randInt(rng, 0, 1);
    if (mode === 0) {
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

  const optCount = week >= 7 ? 4 : 3;
  const optSet = new Set<string>([answer]);
  for (const e of shuffle(rng, pool)) {
    if (optSet.size >= optCount) break;
    optSet.add(e);
  }

  return {
    id,
    week,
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

function genCountObjects(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const icons = ["⭐", "🍎", "🎈", "🤖", "🍓", "🦋", "🚀", "🐼"];
  const icon = icons[randInt(rng, 0, icons.length - 1)];

  // Smooth week-by-week range growth
  const min = Math.min(10, Math.max(2, week));
  const max = Math.min(15, week + 3);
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
    options: uniqueNumberOptions(rng, target, week <= 4 ? 2 : 3, week >= 6 ? 4 : 3, false),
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
  const isOpposite = week >= 4 && (week >= 8 || rng() < 0.6);
  const isDouble = week >= 10 && rng() < 0.5;
  const answer = isDouble
    ? chosen
    : isOpposite
      ? dirs.find((d) => d.value === chosen.opposite)!
      : chosen;

  const optCount = week >= 3 ? 4 : 3;
  const opts = shuffle(
    rng,
    [answer, ...shuffle(rng, dirs.filter((d) => d.value !== answer.value)).slice(0, optCount - 1)]
  );

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Yön Bilgisi",
    accent: "emerald",
    prompt: isDouble
      ? "Bu okun TERSİNİN TERSİ hangi yöndür?"
      : isOpposite
        ? "Bu okun TAM TERSİ yön hangisidir?"
        : "Robot hangi yöne bakıyor?",
    hint: isDouble
      ? "İki kez tersine dönmek başlangıç yönüne geri getirir."
      : isOpposite
        ? "Okun gösterdiği yönün karşı tarafını düşünün."
        : "Okun ucunun hangi tarafa baktığına dikkat edin.",
    visualItems: [chosen.arrow],
    options: opts.map((d) => ({ label: d.label, value: d.value })),
    correctValue: answer.value,
    explanation: isDouble
      ? `Tersinin tersi yine ${answer.label} yönüdür.`
      : isOpposite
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
  const times =
    week <= 2
      ? randInt(rng, 2, 3)
      : week <= 5
        ? randInt(rng, 2, 4)
        : week <= 8
          ? randInt(rng, 3, 5)
          : randInt(rng, 4, 6);
  const steps =
    week <= 3
      ? 1
      : week <= 6
        ? randInt(rng, 1, 2)
        : week <= 9
          ? randInt(rng, 2, 3)
          : randInt(rng, 2, 4);
  const total = times * steps;

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Mini Döngü",
    accent: "violet",
    prompt: `${icon} robotu ${times} kez "${steps} adım ileri" giderse toplam kaç adım atar?`,
    hint: "Her tekrarı sırayla toplayarak bulabilirsiniz.",
    visualItems: Array.from({ length: times }, () => `${steps}️⃣`),
    options: uniqueNumberOptions(rng, total, week <= 4 ? 2 : 4, week >= 7 ? 4 : 3, false),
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
  const easyGroups = [
    { main: ["🍎", "🍌", "🍓"], odd: "🚗", why: "Diğerleri meyve, araba bir taşıttır." },
    { main: ["🐶", "🐱", "🐰"], odd: "🚀", why: "Diğerleri hayvan, roket bir araçtır." },
    { main: ["🚗", "🚲", "⛵"], odd: "🍇", why: "Diğerleri ulaşım aracı, üzüm bir meyvedir." },
    { main: ["⭐", "🌙", "☀️"], odd: "🎈", why: "Diğerleri gökyüzünde bulunur." },
    { main: ["🔴", "🔵", "🟢"], odd: "🐱", why: "Diğerleri geometrik renkli dairedir." },
    { main: ["📚", "✏️", "🎒"], odd: "🍦", why: "Diğerleri okul eşyasıdır." },
  ];
  const harderGroups = [
    { main: ["🐦", "🦋", "✈️"], odd: "🐢", why: "Diğerleri uçabilir, kaplumbağa karada yürür." },
    { main: ["🐟", "🐬", "🐙"], odd: "🦁", why: "Diğerleri suda yaşar, aslan karada yaşar." },
    { main: ["☀️", "🔥", "🌋"], odd: "❄️", why: "Diğerleri sıcaktır, kar soğuktur." },
    { main: ["🌲", "🌷", "🌻"], odd: "🤖", why: "Diğerleri canlı bitkidir, robot makinedir." },
    { main: ["🎸", "🥁", "🎺"], odd: "⚽", why: "Diğerleri müzik aletidir, top oyuncaktır." },
    { main: ["🍰", "🍪", "🍩"], odd: "🥕", why: "Diğerleri tatlıdır, havuç sebzedir." },
  ];

  const pool = week <= 4 ? easyGroups : week <= 8 ? [...easyGroups, ...harderGroups] : harderGroups;
  const pick = pool[randInt(rng, 0, pool.length - 1)];
  const all = shuffle(rng, [...pick.main, pick.odd]);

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

  if (week <= 2) {
    const step = week === 1 ? randInt(rng, 1, 2) : randInt(rng, 2, 3);
    const start = randInt(rng, 1, week * 5);
    seq = [0, 1, 2, 3].map((i) => start + i * step);
    nextVal = start + 4 * step;
    explanation = `Sayılar her adımda +${step} artıyor.`;
  } else if (week <= 4) {
    const step = randInt(rng, week, week + 3);
    const start = randInt(rng, 3, 18);
    seq = [0, 1, 2, 3].map((i) => start + i * step);
    nextVal = start + 4 * step;
    explanation = `Sayılar her adımda +${step} artıyor.`;
  } else if (week <= 6) {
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
  } else if (week <= 8) {
    const start = randInt(rng, 2, 6);
    if (rng() < 0.5) {
      const mult = 3;
      seq = [start, start * mult, start * mult * mult, start * mult * mult * mult];
      nextVal = start * mult * mult * mult * mult;
      explanation = "Her sayı bir öncekinin 3 katı (×3).";
    } else {
      const step = randInt(rng, 6, 11);
      const s0 = randInt(rng, 45, 95);
      seq = [0, 1, 2, 3].map((i) => s0 - i * step);
      nextVal = s0 - 4 * step;
      explanation = `Sayılar her adımda -${step} azalıyor.`;
    }
  } else if (week <= 10) {
    const a = randInt(rng, 3, 6);
    const b = randInt(rng, 1, 4);
    const start = randInt(rng, 5, 15);
    seq = [start, start + a, start + a - b, start + 2 * a - b];
    nextVal = start + 2 * a - 2 * b;
    explanation = `Kural sırayla +${a} ve -${b} şeklinde ilerliyor.`;
  } else {
    // Growing difference: +d, +(d+1), +(d+2), +(d+3)...
    const start = randInt(rng, 1, 10);
    const d0 = randInt(rng, 2, 4);
    seq = [
      start,
      start + d0,
      start + d0 + (d0 + 1),
      start + d0 + (d0 + 1) + (d0 + 2),
    ];
    nextVal = seq[3] + (d0 + 3);
    explanation = `Artış miktarı her adımda 1 büyüyor (+${d0}, +${d0 + 1}, +${d0 + 2}, +${d0 + 3}).`;
  }

  return {
    id,
    week,
    index,
    kind: "choice",
    categoryLabel: "Sayısal Örüntü",
    accent: "indigo",
    prompt: "Örüntüyü takip et. Soru işareti (?) yerine hangi sayı gelir?",
    hint: "Komşu iki sayı arasındaki farkın veya katın nasıl değiştiğine bak.",
    visualItems: [...seq.map(String), "?"],
    options: uniqueNumberOptions(rng, nextVal, week <= 4 ? 5 : week <= 8 ? 10 : 15, 4, false),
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
  const start = week <= 3 ? 0 : randInt(rng, 1, week * 2);
  const repeats = Math.min(9, 2 + Math.floor(week / 2) + randInt(rng, 0, 1));
  const step = randInt(rng, 2, Math.min(10, 3 + Math.floor(week / 2)));
  const subtract = week >= 7 && rng() < 0.5;
  const subVal = subtract ? randInt(rng, 2, Math.min(10, step + 3)) : 0;
  const doubleAfter = week >= 10 && rng() < 0.45;

  let total = start + repeats * step;
  const lines = [
    `puan = ${start}`,
    `TEKRARLA (${repeats} kez) {`,
    `  puan = puan + ${step}`,
    `}`,
  ];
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
    week,
    index,
    kind: "choice",
    categoryLabel: "Döngü Matematiği",
    accent: "emerald",
    prompt: "Bu kod çalıştığında 'puan' değişkeninin son değeri kaç olur?",
    hint: "Önce döngü sonucunu hesapla, varsa alttaki satırları sırayla uygula.",
    visualCode: lines,
    options: uniqueNumberOptions(rng, total, week <= 5 ? 6 : 12, 4, false),
    correctValue: String(total),
    explanation: `Adım adım hesaplandığında sonuç ${total} olur.`,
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
  let val = randInt(rng, 2, 6 + week);
  const lines = [`${v} = ${val}`];

  const opsCount = week <= 2 ? 2 : week <= 5 ? 3 : week <= 8 ? 4 : week <= 10 ? 5 : 6;
  for (let i = 0; i < opsCount; i++) {
    const r = rng();
    if (r < 0.45) {
      const add = randInt(rng, 2, 4 + Math.floor(week / 2));
      val += add;
      lines.push(`${v} = ${v} + ${add}`);
    } else if (r < 0.8 && val > 3) {
      const sub = randInt(rng, 1, Math.min(6, val - 1));
      val -= sub;
      lines.push(`${v} = ${v} - ${sub}`);
    } else if (week >= 4) {
      const mult = week >= 10 && val <= 15 && rng() < 0.4 ? 3 : 2;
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
    week,
    index,
    kind: "choice",
    categoryLabel: "Değişken Kutusu",
    accent: "amber",
    prompt: `Satırlar sırayla çalıştığında '${v}' kutusunun son değeri nedir?`,
    hint: "Her satırdan sonra yeni sayıyı not ederek bir alt satıra geç.",
    visualCode: lines,
    options: uniqueNumberOptions(rng, val, week <= 5 ? 6 : 12, 4, false),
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

function genLogicGate(
  rng: () => number,
  week: number,
  index: number,
  id: string
): ChoiceTask {
  const a = randInt(rng, 0, 1);
  const b = randInt(rng, 0, 1);
  const c = randInt(rng, 0, 1);

  let expr = "";
  let result = 0;
  let explain = "";

  if (week <= 2) {
    const gate = rng() < 0.5 ? "VE" : "VEYA";
    result = evalGate(gate, a, b);
    expr = `${a} ${gate} ${b} = ?`;
    explain = gate === "VE" ? "VE: İkisi de 1 ise sonuç 1." : "VEYA: En az biri 1 ise sonuç 1.";
  } else if (week <= 4) {
    const gate = ["VE", "VEYA", "DEĞİL"][randInt(rng, 0, 2)];
    if (gate === "DEĞİL") {
      result = a === 1 ? 0 : 1;
      expr = `DEĞİL (${a}) = ?`;
      explain = "DEĞİL girişin tersini verir (0 → 1, 1 → 0).";
    } else {
      result = evalGate(gate, a, b);
      expr = `${a} ${gate} ${b} = ?`;
      explain = gate === "VE" ? "VE: İkisi de 1 ise sonuç 1." : "VEYA: En az biri 1 ise sonuç 1.";
    }
  } else if (week <= 6) {
    const gate = ["VE", "VEYA", "DEĞİL", "XOR"][randInt(rng, 0, 3)];
    if (gate === "DEĞİL") {
      result = a === 1 ? 0 : 1;
      expr = `DEĞİL (${a}) = ?`;
      explain = "DEĞİL girişin tersini verir.";
    } else {
      result = evalGate(gate, a, b);
      expr = `${a} ${gate} ${b} = ?`;
      explain =
        gate === "XOR"
          ? "XOR: İki giriş farklıysa 1, aynıysa 0."
          : gate === "VE"
            ? "VE: İkisi de 1 ise 1."
            : "VEYA: En az biri 1 ise 1.";
    }
  } else if (week <= 9) {
    // Compound 2-gate expression
    const g1 = rng() < 0.5 ? "VE" : "VEYA";
    const g2 = rng() < 0.5 ? "VE" : "VEYA";
    const inner = evalGate(g1, a, b);
    result = evalGate(g2, inner, c);
    expr = `(${a} ${g1} ${b}) ${g2} ${c} = ?`;
    explain = `Önce parantez içi (${a} ${g1} ${b} = ${inner}), sonra ${inner} ${g2} ${c} = ${result}.`;
  } else {
    // Compound with DEĞİL and/or XOR
    const g1 = ["VE", "VEYA", "XOR"][randInt(rng, 0, 2)];
    const inner = evalGate(g1, a, b);
    result = inner === 1 ? 0 : 1;
    expr = `DEĞİL (${a} ${g1} ${b}) = ?`;
    explain = `Önce (${a} ${g1} ${b} = ${inner}), sonra DEĞİL(${inner}) = ${result}.`;
  }

  return {
    id,
    week,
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

function genBinaryTask(
  rng: () => number,
  week: number,
  index: number,
  id: string
): BinaryTask {
  let bits: number[];
  let min: number;
  let max: number;

  if (week <= 2) {
    bits = [4, 2, 1];
    min = week === 1 ? 1 : 2;
    max = week === 1 ? 5 : 7;
  } else if (week <= 4) {
    bits = [8, 4, 2, 1];
    min = week === 3 ? 3 : 6;
    max = week === 3 ? 11 : 15;
  } else if (week <= 8) {
    bits = [16, 8, 4, 2, 1];
    min = 6 + week;
    max = week <= 6 ? 24 : 31;
  } else {
    bits = [32, 16, 8, 4, 2, 1];
    min = 20 + (week - 9) * 5;
    max = Math.min(63, 42 + (week - 9) * 7);
  }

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
  const gridSize = week <= 2 ? 3 : week <= 5 ? 4 : week <= 8 ? 5 : 6;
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
export const TASKS_PER_WEEK = 24;

export function generateWeeklyPlan(
  track: TrackId,
  week: number,
  seedOffset = 0
): GeneratedTask[] {
  const baseSeed = (track === "ilkokul" ? 202600 : 101300) + week * 97 + seedOffset * 1337;
  const rng = createRng(baseSeed);

  const generators =
    track === "okul-oncesi"
      ? [genEmojiPattern, genCountObjects, genDirectionStep, genSimpleRepeat, genOddColor]
      : [genNumberPattern, genLoopMath, genVariableBox, genLogicGate, genBinaryTask, genCoordTask];

  const tasks: GeneratedTask[] = [];
  for (let i = 0; i < TASKS_PER_WEEK; i++) {
    const gen = generators[i % generators.length];
    tasks.push(gen(rng, week, i, `${track}-w${week}-${i}-${seedOffset}`));
  }
  return tasks;
}
