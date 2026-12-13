/**
 * Lightweight in-browser AI engines for 4 diverse Lise domains:
 * 1. Game Bot (Imitation Learning k-NN for Flappy Drone)
 * 2. Cyber Phishing Detector (Turkish Token Naive-Bayes / Weighted Scorer)
 * 3. Turkish Sentiment Analyzer (Positive / Negative / Urgent)
 * 4. Smart Health / ECG & Motion Signal Classifier
 */

/* ===================== 1. GAME BOT (IMITATION LEARNING) ===================== */
export interface GameStateSample {
  dy: number; // droneY - gapCenterY (-1..1)
  dist: number; // distance to next pipe (0..1)
  vy: number; // vertical velocity (-1..1)
  action: 0 | 1; // 0 = coast, 1 = jump
}

export function predictGameBotAction(
  state: { dy: number; dist: number; vy: number },
  samples: GameStateSample[]
): { action: 0 | 1; confidence: number } {
  const hasJump = samples.some((s) => s.action === 1);
  const hasCoast = samples.some((s) => s.action === 0);

  if (samples.length < 6 || !hasJump || !hasCoast) {
    const act: 0 | 1 = state.dy > 0.06 ? 1 : 0;
    return { action: act, confidence: 65 };
  }

  const scored = samples
    .map((s) => {
      const d =
        Math.pow(s.dy - state.dy, 2) * 5.0 +
        Math.pow(s.vy - state.vy, 2) * 1.2 +
        Math.pow(s.dist - state.dist, 2) * 0.5;
      return { action: s.action, dist: d };
    })
    .sort((a, b) => a.dist - b.dist);

  const k = Math.min(5, scored.length);
  const topK = scored.slice(0, k);
  let jumpWeight = 0;
  let totalWeight = 0;

  for (const item of topK) {
    const w = 1 / (item.dist + 0.02);
    totalWeight += w;
    if (item.action === 1) jumpWeight += w;
  }

  const jumpProb = totalWeight > 0 ? jumpWeight / totalWeight : 0.5;
  return {
    action: jumpProb >= 0.5 ? 1 : 0,
    confidence: Math.round(Math.max(jumpProb, 1 - jumpProb) * 100),
  };
}

export const DEMO_GAME_SAMPLES: GameStateSample[] = [
  { dy: 0.35, dist: 0.4, vy: 0.3, action: 1 },
  { dy: 0.22, dist: 0.3, vy: 0.2, action: 1 },
  { dy: 0.12, dist: 0.5, vy: 0.25, action: 1 },
  { dy: 0.45, dist: 0.2, vy: 0.4, action: 1 },
  { dy: -0.25, dist: 0.4, vy: -0.2, action: 0 },
  { dy: -0.15, dist: 0.3, vy: -0.1, action: 0 },
  { dy: -0.05, dist: 0.6, vy: -0.15, action: 0 },
  { dy: -0.35, dist: 0.25, vy: -0.3, action: 0 },
];

/* ===================== 2 & 3. TURKISH TEXT AI (PHISHING & SENTIMENT) ===================== */
export interface TextSample {
  id: string;
  text: string;
  label: string;
}

export interface TextPrediction {
  label: string;
  probability: number;
  matchedTokens: string[];
}

function tokenizeTr(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-zçğıöşü0-9\s]/gi, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}

export interface TrainedTextModel {
  labels: string[];
  tokenCounts: Record<string, Record<string, number>>;
  labelTotals: Record<string, number>;
  vocabSize: number;
}

export function trainTextClassifier(
  samples: TextSample[],
  labels: string[]
): TrainedTextModel {
  const tokenCounts: Record<string, Record<string, number>> = {};
  const labelTotals: Record<string, number> = {};
  const vocab = new Set<string>();

  for (const lbl of labels) {
    tokenCounts[lbl] = {};
    labelTotals[lbl] = 0;
  }

  for (const s of samples) {
    if (!tokenCounts[s.label]) continue;
    const tokens = tokenizeTr(s.text);
    for (const t of tokens) {
      vocab.add(t);
      tokenCounts[s.label][t] = (tokenCounts[s.label][t] ?? 0) + 1;
      labelTotals[s.label] += 1;
    }
  }

  return {
    labels,
    tokenCounts,
    labelTotals,
    vocabSize: Math.max(1, vocab.size),
  };
}

export function predictText(
  text: string,
  model: TrainedTextModel
): TextPrediction[] {
  const tokens = tokenizeTr(text);
  const logScores = model.labels.map((lbl) => {
    let score = 0;
    const matched: string[] = [];
    const denom = model.labelTotals[lbl] + model.vocabSize;

    for (const t of tokens) {
      const count = model.tokenCounts[lbl][t] ?? 0;
      if (count > 0) matched.push(t);
      score += Math.log((count + 1) / denom);
    }

    return { label: lbl, score, matchedTokens: Array.from(new Set(matched)) };
  });

  const maxLog = Math.max(...logScores.map((s) => s.score));
  const exps = logScores.map((s) => Math.exp(s.score - maxLog));
  const sumExp = exps.reduce((a, b) => a + b, 0) || 1;

  return logScores
    .map((s, idx) => ({
      label: s.label,
      probability: Math.round((exps[idx] / sumExp) * 100),
      matchedTokens: s.matchedTokens,
    }))
    .sort((a, b) => b.probability - a.probability);
}

export const PHISHING_TRAIN_POOL: TextSample[] = [
  {
    id: "p1",
    text: "Kargonuz gümrükte bekliyor, 49 TL ödemek için hemen linke tıklayın",
    label: "Oltalama",
  },
  {
    id: "p2",
    text: "Tebrikler! Çekilişten telefon kazandınız, şifrenizi girip onaylayın",
    label: "Oltalama",
  },
  {
    id: "p3",
    text: "Banka hesabınız bloke edildi acil giriş yapıp kart bilgisi doğrulayın",
    label: "Oltalama",
  },
  {
    id: "p4",
    text: "Ücretsiz hediye bakiye tanımlandı son 10 dakika hemen tıkla",
    label: "Oltalama",
  },
  {
    id: "p5",
    text: "Yarın saat 10:00'da okul konferans salonunda robotik toplantısı var",
    label: "Güvenli",
  },
  {
    id: "p6",
    text: "Matematik ödevi teslim tarihi cuma günü saat 17:00 olarak güncellendi",
    label: "Güvenli",
  },
  {
    id: "p7",
    text: "Kütüphaneden aldığınız kitabın iade süresi 3 gün sonra doluyor",
    label: "Güvenli",
  },
  {
    id: "p8",
    text: "Bilim fuarı proje sunumları için afiş şablonu sisteme yüklendi",
    label: "Güvenli",
  },
];

export const PHISHING_LIVE_STREAM: { text: string; expected: string }[] = [
  {
    text: "Acil! Hesabınız askıya alındı, şifrenizi doğrulamak için hemen tıklayın",
    expected: "Oltalama",
  },
  {
    text: "Cuma günü laboratuvar dersinde Arduino malzemelerinizi getirmeyi unutmayın",
    expected: "Güvenli",
  },
  {
    text: "Sürpriz hediye kazandınız! Ücretsiz kargo için kart bilgisi girin",
    expected: "Oltalama",
  },
  {
    text: "Okul spor salonu antrenman saati 16:30 olarak belirlendi",
    expected: "Güvenli",
  },
];

export const SENTIMENT_TRAIN_POOL: TextSample[] = [
  {
    id: "s1",
    text: "Ürün harika çalışıyor, kargo çok hızlı ve paketleme süperdi teşekkürler",
    label: "Pozitif",
  },
  {
    id: "s2",
    text: "Sensör kalitesi mükemmel, projemde sorunsuz kullandım çok beğendim",
    label: "Pozitif",
  },
  {
    id: "s3",
    text: "Fiyat performans olarak çok iyi, herkese tavsiye ederim",
    label: "Pozitif",
  },
  {
    id: "s4",
    text: "Kutu ezik geldi, parçalar eksik ve müşteri hizmetleri cevap vermiyor",
    label: "Negatif",
  },
  {
    id: "s5",
    text: "Maalesef beklentimi karşılamadı, kablo kalitesi çok zayıf",
    label: "Negatif",
  },
  {
    id: "s6",
    text: "Acil yardım! Cihaz duman çıkardı ve iade kodu çalışmıyor hemen ulaşın",
    label: "Acil Şikâyet",
  },
  {
    id: "s7",
    text: "Siparişim yanlış adrese gitti, acil iptal ve ücret iadesi istiyorum",
    label: "Acil Şikâyet",
  },
];

export const SENTIMENT_LIVE_STREAM: { text: string; expected: string }[] = [
  {
    text: "Gerçekten çok hızlı geldi ve sensörler süper çalışıyor!",
    expected: "Pozitif",
  },
  {
    text: "Paket eksik geldi, parça kalitesi de zayıf çıktı",
    expected: "Negatif",
  },
  {
    text: "Acil destek! Siparişim yanlış gitti hemen ücret iadesi istiyorum",
    expected: "Acil Şikâyet",
  },
];

/* ===================== 4. SMART HEALTH / MOTION SIGNAL AI ===================== */
export type HealthClass = "normal" | "run" | "fall";

export interface HealthSignalSample {
  id: string;
  label: HealthClass;
  wave: number[]; // 16 normalized points [0..1]
}

export function generateHealthWave(type: HealthClass): number[] {
  const arr: number[] = [];
  for (let i = 0; i < 16; i++) {
    const noise = (Math.random() - 0.5) * 0.08;
    if (type === "normal") {
      // Calm periodic heartbeat
      const v = i === 5 || i === 12 ? 0.82 : i === 6 || i === 13 ? 0.2 : 0.45;
      arr.push(Math.max(0.05, Math.min(0.98, v + noise)));
    } else if (type === "run") {
      // Rapid high-frequency oscillation
      const v = i % 3 === 0 ? 0.88 : i % 3 === 1 ? 0.25 : 0.6;
      arr.push(Math.max(0.05, Math.min(0.98, v + noise)));
    } else {
      // Sudden high spike followed by flatline
      const v = i === 3 || i === 4 ? 0.96 : i > 6 ? 0.14 : 0.35;
      arr.push(Math.max(0.05, Math.min(0.98, v + noise)));
    }
  }
  return arr;
}

export function predictHealthWave(
  wave: number[],
  samples: HealthSignalSample[]
): { label: HealthClass; probability: number }[] {
  const labels: HealthClass[] = ["normal", "run", "fall"];
  const scores = labels.map((lbl) => {
    const cls = samples.filter((s) => s.label === lbl);
    if (cls.length === 0) return { label: lbl, dist: 99 };
    const minDist = Math.min(
      ...cls.map((s) =>
        s.wave.reduce((acc, v, idx) => acc + Math.abs(v - wave[idx]), 0)
      )
    );
    return { label: lbl, dist: minDist };
  });

  const exps = scores.map((s) => Math.exp(-s.dist * 1.4));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return scores
    .map((s, idx) => ({
      label: s.label,
      probability: Math.round((exps[idx] / sum) * 100),
    }))
    .sort((a, b) => b.probability - a.probability);
}
