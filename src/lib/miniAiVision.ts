/**
 * Lightweight, zero-dependency in-browser Vision AI engine (~5 KB).
 * Converts hand-drawn canvas strokes into centered, normalized 16x16 feature vectors
 * and trains a fast hybrid Centroid + weighted k-NN classifier in milliseconds.
 */

export const GRID_SIZE = 16;
export const VECTOR_LENGTH = GRID_SIZE * GRID_SIZE;

export interface AiClassDef {
  id: string;
  name: string;
  color: string;
  hint: string;
}

export interface AiSample {
  id: string;
  classId: string;
  vector: number[]; // 256 floats in [0, 1]
  previewDataUrl: string;
}

export interface AiScenario {
  id: string;
  title: string;
  badge: string;
  description: string;
  classes: AiClassDef[];
}

export interface ClassPrediction {
  classId: string;
  name: string;
  color: string;
  probability: number; // 0..100
  similarity: number; // 0..100
}

export interface TrainedAiModel {
  trainedAt: number;
  algorithm: "hybrid-knn" | "centroid";
  sensitivity: number; // 1..10
  sampleCount: number;
  crossValAccuracy: number; // 0..100
  centroids: Record<string, number[]>;
}

export const AI_SCENARIOS: AiScenario[] = [
  {
    id: "shapes",
    title: "Geometrik Şekil Tanıma",
    badge: "Başlangıç",
    description:
      "Üçgen, Kare ve Daire çizerek kendi görüntü işleme modelini sıfırdan eğit.",
    classes: [
      { id: "c1", name: "Üçgen", color: "#8b5cf6", hint: "3 köşeli üçgen çiz" },
      { id: "c2", name: "Kare", color: "#0ea5e9", hint: "4 köşeli kare çiz" },
      { id: "c3", name: "Daire", color: "#10b981", hint: "Yuvarlak daire çiz" },
    ],
  },
  {
    id: "traffic",
    title: "Otonom Araç İşaretleri",
    badge: "TEKNOFEST",
    description:
      "Otonom aracın kamerası için Dur (X), Sağa Dön (→) ve Sola Dön (←) işaretlerini öğret.",
    classes: [
      { id: "c1", name: "Dur (X)", color: "#ef4444", hint: "Çarpı (X) işareti çiz" },
      { id: "c2", name: "Sağa Dön (→)", color: "#3b82f6", hint: "Sağa bakan ok çiz" },
      { id: "c3", name: "Sola Dön (←)", color: "#f59e0b", hint: "Sola bakan ok çiz" },
    ],
  },
  {
    id: "digits",
    title: "El Yazısı Rakamlar (1-2-3)",
    badge: "Klasik ML",
    description:
      "Kendi el yazınla 1, 2 ve 3 rakamlarını öğret; yapay zekâ yazım tarzını öğrensin.",
    classes: [
      { id: "c1", name: "Rakam 1", color: "#6366f1", hint: "El yazısıyla 1 çiz" },
      { id: "c2", name: "Rakam 2", color: "#ec4899", hint: "El yazısıyla 2 çiz" },
      { id: "c3", name: "Rakam 3", color: "#14b8a6", hint: "El yazısıyla 3 çiz" },
    ],
  },
  {
    id: "custom",
    title: "Serbest Mod (Kendi Sınıfını Yaz)",
    badge: "Özgür Lab",
    description:
      "Sınıf isimlerini kendin belirle (ör. Gülen Yüz, Kalp, Yıldız) ve kendi modelini kur.",
    classes: [
      { id: "c1", name: "Sınıf A", color: "#8b5cf6", hint: "1. sembolünü çiz" },
      { id: "c2", name: "Sınıf B", color: "#0ea5e9", hint: "2. sembolünü çiz" },
      { id: "c3", name: "Sınıf C", color: "#10b981", hint: "3. sembolünü çiz" },
    ],
  },
];

/**
 * Extracts a centered, bounding-box-cropped, smoothed 16x16 intensity vector
 * from an HTMLCanvasElement. Returns null if the canvas is blank.
 */
export function extractVectorFromCanvas(
  canvas: HTMLCanvasElement
): { vector: number[]; previewDataUrl: string } | null {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h).data;

  // Find bounding box of drawn strokes (alpha > 20)
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = img[(y * w + x) * 4 + 3];
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return null; // Blank canvas
  }

  // Create centered square crop with padding so aspect ratio is preserved
  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  const size = Math.max(boxW, boxH);
  const pad = Math.max(8, Math.round(size * 0.16));
  const squareSize = size + pad * 2;

  const normCanvas = document.createElement("canvas");
  normCanvas.width = GRID_SIZE;
  normCanvas.height = GRID_SIZE;
  const nCtx = normCanvas.getContext("2d", { willReadFrequently: true });
  if (!nCtx) return null;

  // Draw cropped region centered into 16x16
  const offsetX = Math.round((squareSize - boxW) / 2);
  const offsetY = Math.round((squareSize - boxH) / 2);

  // Use an intermediate square canvas for clean resampling
  const tmpCanvas = document.createElement("canvas");
  tmpCanvas.width = squareSize;
  tmpCanvas.height = squareSize;
  const tCtx = tmpCanvas.getContext("2d");
  if (!tCtx) return null;

  tCtx.drawImage(
    canvas,
    minX,
    minY,
    boxW,
    boxH,
    offsetX,
    offsetY,
    boxW,
    boxH
  );

  nCtx.imageSmoothingEnabled = true;
  nCtx.imageSmoothingQuality = "high";
  nCtx.drawImage(tmpCanvas, 0, 0, GRID_SIZE, GRID_SIZE);

  const nData = nCtx.getImageData(0, 0, GRID_SIZE, GRID_SIZE).data;
  const raw: number[] = new Array(VECTOR_LENGTH);
  let maxVal = 0;

  for (let i = 0; i < VECTOR_LENGTH; i++) {
    const val = nData[i * 4 + 3] / 255;
    raw[i] = val;
    if (val > maxVal) maxVal = val;
  }

  // Normalize max intensity to 1.0 and apply light 3x3 smoothing for tolerance
  const norm = raw.map((v) => (maxVal > 0 ? v / maxVal : 0));
  const smoothed: number[] = new Array(VECTOR_LENGTH).fill(0);

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      let sum = norm[y * GRID_SIZE + x] * 0.6;
      let weight = 0.6;
      const neighbors = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ];
      for (const [nx, ny] of neighbors) {
        if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
          sum += norm[ny * GRID_SIZE + nx] * 0.1;
          weight += 0.1;
        }
      }
      smoothed[y * GRID_SIZE + x] = Math.min(1, sum / weight);
    }
  }

  return {
    vector: smoothed,
    previewDataUrl: canvas.toDataURL("image/png"),
  };
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function computeCentroids(
  samples: AiSample[],
  classIds: string[]
): Record<string, number[]> {
  const centroids: Record<string, number[]> = {};
  for (const cid of classIds) {
    const clsSamples = samples.filter((s) => s.classId === cid);
    const vec = new Array(VECTOR_LENGTH).fill(0);
    if (clsSamples.length > 0) {
      for (const s of clsSamples) {
        for (let i = 0; i < VECTOR_LENGTH; i++) {
          vec[i] += s.vector[i];
        }
      }
      for (let i = 0; i < VECTOR_LENGTH; i++) {
        vec[i] /= clsSamples.length;
      }
    }
    centroids[cid] = vec;
  }
  return centroids;
}

/**
 * Trains the model & computes Leave-One-Out Cross-Validation accuracy.
 */
export function trainMiniAiModel(
  samples: AiSample[],
  classes: AiClassDef[],
  algorithm: "hybrid-knn" | "centroid",
  sensitivity: number
): TrainedAiModel {
  const classIds = classes.map((c) => c.id);
  const centroids = computeCentroids(samples, classIds);

  // Leave-One-Out accuracy check
  let correct = 0;
  if (samples.length >= 2) {
    for (let i = 0; i < samples.length; i++) {
      const target = samples[i];
      const others = samples.filter((_, idx) => idx !== i);
      const tempCentroids = computeCentroids(others, classIds);
      const preds = predictWithSet(
        target.vector,
        others,
        classes,
        tempCentroids,
        algorithm,
        sensitivity
      );
      if (preds[0]?.classId === target.classId) {
        correct++;
      }
    }
  }

  const accuracy =
    samples.length >= 2 ? Math.round((correct / samples.length) * 100) : 100;

  return {
    trainedAt: Date.now(),
    algorithm,
    sensitivity,
    sampleCount: samples.length,
    crossValAccuracy: accuracy,
    centroids,
  };
}

function predictWithSet(
  vector: number[],
  samples: AiSample[],
  classes: AiClassDef[],
  centroids: Record<string, number[]>,
  algorithm: "hybrid-knn" | "centroid",
  sensitivity: number
): ClassPrediction[] {
  const temperature = 4 + sensitivity * 1.4; // Higher = sharper confidence

  const rawScores = classes.map((cls) => {
    const centroidSim = cosineSimilarity(
      vector,
      centroids[cls.id] ?? new Array(VECTOR_LENGTH).fill(0)
    );

    let finalSim = centroidSim;
    if (algorithm === "hybrid-knn") {
      const clsSamples = samples.filter((s) => s.classId === cls.id);
      if (clsSamples.length > 0) {
        const sims = clsSamples
          .map((s) => cosineSimilarity(vector, s.vector))
          .sort((a, b) => b - a);
        const topK = sims.slice(0, Math.min(3, sims.length));
        const knnAvg = topK.reduce((acc, v) => acc + v, 0) / topK.length;
        finalSim = knnAvg * 0.65 + centroidSim * 0.35;
      }
    }

    return {
      classId: cls.id,
      name: cls.name,
      color: cls.color,
      similarity: Math.max(0, Math.min(1, finalSim)),
    };
  });

  // Softmax normalization
  const maxSim = Math.max(...rawScores.map((r) => r.similarity));
  const exps = rawScores.map((r) =>
    Math.exp((r.similarity - maxSim) * temperature)
  );
  const sumExp = exps.reduce((a, b) => a + b, 0) || 1;

  const results: ClassPrediction[] = rawScores.map((r, idx) => ({
    classId: r.classId,
    name: r.name,
    color: r.color,
    probability: Math.round((exps[idx] / sumExp) * 100),
    similarity: Math.round(r.similarity * 100),
  }));

  // Ensure probabilities sum nicely to 100
  const totalProb = results.reduce((acc, r) => acc + r.probability, 0);
  if (results.length > 0 && totalProb !== 100) {
    results[0].probability += 100 - totalProb;
  }

  return results.sort((a, b) => b.probability - a.probability);
}

export function predictVector(
  vector: number[],
  samples: AiSample[],
  classes: AiClassDef[],
  model: TrainedAiModel
): ClassPrediction[] {
  return predictWithSet(
    vector,
    samples,
    classes,
    model.centroids,
    model.algorithm,
    model.sensitivity
  );
}

/**
 * Generates realistic synthetic hand-drawn samples for instant 1-click demo testing.
 */
export function generateDemoSamplesForScenario(
  scenarioId: string,
  classes: AiClassDef[]
): AiSample[] {
  const off = document.createElement("canvas");
  off.width = 220;
  off.height = 220;
  const ctx = off.getContext("2d");
  if (!ctx) return [];

  const samples: AiSample[] = [];
  const jitter = (amount: number) => (Math.random() - 0.5) * amount;

  const drawShape = (type: string, variant: number) => {
    ctx.clearRect(0, 0, 220, 220);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 14 + (variant % 3) * 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();

    const cx = 110 + jitter(16);
    const cy = 110 + jitter(16);
    const r = 60 + jitter(14);

    if (type === "triangle") {
      ctx.moveTo(cx + jitter(10), cy - r + jitter(10));
      ctx.lineTo(cx + r + jitter(10), cy + r * 0.85 + jitter(10));
      ctx.lineTo(cx - r + jitter(10), cy + r * 0.85 + jitter(10));
      ctx.closePath();
    } else if (type === "square") {
      const s = r * 1.55;
      ctx.rect(cx - s / 2 + jitter(8), cy - s / 2 + jitter(8), s, s);
    } else if (type === "circle") {
      ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
    } else if (type === "stop-x") {
      ctx.moveTo(cx - r * 0.8, cy - r * 0.8);
      ctx.lineTo(cx + r * 0.8, cy + r * 0.8);
      ctx.moveTo(cx + r * 0.8, cy - r * 0.8);
      ctx.lineTo(cx - r * 0.8, cy + r * 0.8);
    } else if (type === "arrow-right") {
      ctx.moveTo(cx - r * 0.85, cy);
      ctx.lineTo(cx + r * 0.85, cy);
      ctx.moveTo(cx + r * 0.25, cy - r * 0.55);
      ctx.lineTo(cx + r * 0.85, cy);
      ctx.lineTo(cx + r * 0.25, cy + r * 0.55);
    } else if (type === "arrow-left") {
      ctx.moveTo(cx + r * 0.85, cy);
      ctx.lineTo(cx - r * 0.85, cy);
      ctx.moveTo(cx - r * 0.25, cy - r * 0.55);
      ctx.lineTo(cx - r * 0.85, cy);
      ctx.lineTo(cx - r * 0.25, cy + r * 0.55);
    } else if (type === "digit-1") {
      ctx.moveTo(cx - 22, cy - r * 0.55);
      ctx.lineTo(cx + 4, cy - r * 0.9);
      ctx.lineTo(cx + 4, cy + r * 0.9);
    } else if (type === "digit-2") {
      ctx.moveTo(cx - r * 0.6, cy - r * 0.45);
      ctx.quadraticCurveTo(cx + 10, cy - r * 1.15, cx + r * 0.55, cy - r * 0.3);
      ctx.lineTo(cx - r * 0.6, cy + r * 0.8);
      ctx.lineTo(cx + r * 0.65, cy + r * 0.8);
    } else if (type === "digit-3") {
      ctx.moveTo(cx - r * 0.5, cy - r * 0.75);
      ctx.lineTo(cx + r * 0.45, cy - r * 0.75);
      ctx.lineTo(cx - 5, cy - 5);
      ctx.quadraticCurveTo(cx + r * 0.7, cy + 5, cx + r * 0.4, cy + r * 0.75);
      ctx.lineTo(cx - r * 0.5, cy + r * 0.75);
    } else {
      // fallback custom patterns
      ctx.arc(cx, cy, r * 0.75, 0, Math.PI * 1.5);
    }
    ctx.stroke();
  };

  const shapeMap: Record<string, string[]> = {
    shapes: ["triangle", "square", "circle"],
    traffic: ["stop-x", "arrow-right", "arrow-left"],
    digits: ["digit-1", "digit-2", "digit-3"],
    custom: ["triangle", "square", "circle"],
  };

  const types = shapeMap[scenarioId] ?? shapeMap.shapes;

  classes.forEach((cls, idx) => {
    const shapeType = types[idx] ?? "circle";
    for (let v = 0; v < 4; v++) {
      drawShape(shapeType, v);
      const extracted = extractVectorFromCanvas(off);
      if (extracted) {
        samples.push({
          id: `demo-${cls.id}-${v}-${Date.now()}-${Math.random()}`,
          classId: cls.id,
          vector: extracted.vector,
          previewDataUrl: extracted.previewDataUrl,
        });
      }
    }
  });

  return samples;
}

export interface ExamClassBreakdown {
  classId: string;
  name: string;
  color: string;
  correct: number;
  total: number;
  accuracy: number;
}

export interface ModelExamResult {
  score: number; // 0..100
  passed: boolean;
  xpEarned: number;
  correctTests: number;
  totalTests: number;
  feedback: string;
  breakdown: ExamClassBreakdown[];
}

function perturbVector(vec: number[]): number[] {
  // Subtle 1-pixel shift + slight noise to test generalization
  const out = new Array(VECTOR_LENGTH).fill(0);
  const dx = Math.random() > 0.5 ? 1 : -1;
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const sx = x + dx;
      const val =
        sx >= 0 && sx < GRID_SIZE ? vec[y * GRID_SIZE + sx] : 0;
      out[y * GRID_SIZE + x] = Math.max(
        0,
        Math.min(1, val + (Math.random() - 0.5) * 0.08)
      );
    }
  }
  return out;
}

/**
 * Evaluates the student's trained model against unseen blind test cases.
 */
export function runModelExam(
  scenarioId: string,
  model: TrainedAiModel,
  samples: AiSample[],
  classes: AiClassDef[]
): ModelExamResult {
  const breakdown: ExamClassBreakdown[] = [];
  let totalCorrect = 0;
  let totalTests = 0;

  if (scenarioId === "custom") {
    for (const cls of classes) {
      const clsSamples = samples.filter((s) => s.classId === cls.id);
      const tests = clsSamples.slice(0, 3);
      let clsCorrect = 0;
      for (const s of tests) {
        const others = samples.filter((item) => item.id !== s.id);
        const perturbed = perturbVector(s.vector);
        const preds = predictVector(perturbed, others, classes, model);
        if (preds[0]?.classId === cls.id) {
          clsCorrect++;
        }
      }
      const count = tests.length;
      totalCorrect += clsCorrect;
      totalTests += count;
      breakdown.push({
        classId: cls.id,
        name: cls.name,
        color: cls.color,
        correct: clsCorrect,
        total: count,
        accuracy: count > 0 ? Math.round((clsCorrect / count) * 100) : 0,
      });
    }
  } else {
    const blindPool = generateDemoSamplesForScenario(scenarioId, classes);
    for (const cls of classes) {
      const tests = blindPool.filter((s) => s.classId === cls.id).slice(0, 3);
      let clsCorrect = 0;
      for (const t of tests) {
        const preds = predictVector(t.vector, samples, classes, model);
        if (preds[0]?.classId === cls.id) {
          clsCorrect++;
        }
      }
      totalCorrect += clsCorrect;
      totalTests += tests.length;
      breakdown.push({
        classId: cls.id,
        name: cls.name,
        color: cls.color,
        correct: clsCorrect,
        total: tests.length,
        accuracy:
          tests.length > 0 ? Math.round((clsCorrect / tests.length) * 100) : 0,
      });
    }
  }

  const score =
    totalTests > 0 ? Math.round((totalCorrect / totalTests) * 100) : 0;
  const passed = score >= 78;
  const weakest = [...breakdown].sort((a, b) => a.accuracy - b.accuracy)[0];

  let feedback = "";
  if (passed) {
    feedback =
      score === 100
        ? "Mükemmel! Yapay zekân hiç görmediği tüm test şekillerini %100 doğru tanıdı."
        : "Tebrikler! Modelin barajı (%78) geçti ve otonom görev için onay aldı.";
  } else if (weakest) {
    feedback = `"${weakest.name}" sınıfında doğruluk %${weakest.accuracy} kaldı. Bu sınıfa daha net ve farklı boyutlarda 2-3 örnek daha ekle!`;
  }

  return {
    score,
    passed,
    xpEarned: passed ? (score === 100 ? 200 : 150) : 0,
    correctTests: totalCorrect,
    totalTests,
    feedback,
    breakdown,
  };
}
