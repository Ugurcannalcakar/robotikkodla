import {
  AiClassDef,
  AiSample,
  TrainedAiModel,
  generateDemoSamplesForScenario,
  predictVector,
} from "@/lib/miniAiVision";

export interface HardwareOption {
  id: string;
  category: "cpu" | "sensor" | "power";
  name: string;
  costTl: number;
  weightG: number;
  aiSpeedScore: number; // 1..10
  brakingBonusMs: number; // reduces reaction time
  batteryMinutes: number;
  note: string;
}

export const COMPETITION_BUDGET_TL = 12000;
export const COMPETITION_MAX_WEIGHT_G = 4500;

export const HARDWARE_OPTIONS: HardwareOption[] = [
  // CPUs
  {
    id: "cpu-arduino",
    category: "cpu",
    name: "Arduino Uno R3",
    costTl: 650,
    weightG: 120,
    aiSpeedScore: 3,
    brakingBonusMs: 0,
    batteryMinutes: 5,
    note: "Ucuz ve hafif ama görüntü işlemede gecikme (340 ms) yaşar.",
  },
  {
    id: "cpu-esp32",
    category: "cpu",
    name: "ESP32-S3 AI Cam",
    costTl: 1850,
    weightG: 180,
    aiSpeedScore: 7,
    brakingBonusMs: 90,
    batteryMinutes: 3,
    note: "Dengeli: Wi-Fi + dahili AI hızlandırıcı ile hızlı karar verir.",
  },
  {
    id: "cpu-jetson",
    category: "cpu",
    name: "Jetson Orin Nano",
    costTl: 6200,
    weightG: 420,
    aiSpeedScore: 10,
    brakingBonusMs: 170,
    batteryMinutes: -4,
    note: "Yüksek GPU gücü: Gerçek zamanlı milisaniye tepki, ama pahalı & pil tüketir.",
  },
  // Sensors
  {
    id: "sen-cam",
    category: "sensor",
    name: "Sadece RGB Kamera",
    costTl: 750,
    weightG: 150,
    aiSpeedScore: 0,
    brakingBonusMs: 0,
    batteryMinutes: 2,
    note: "İşaretleri görür ama mesafe ölçemediği için ani engelde risklidir.",
  },
  {
    id: "sen-ultra",
    category: "sensor",
    name: "Kamera + Ultrasonik Mesafe",
    costTl: 1400,
    weightG: 260,
    aiSpeedScore: 0,
    brakingBonusMs: 70,
    batteryMinutes: 1,
    note: "Öndeki engeli 2m kala algılar; temel yarışma güvenliği sağlar.",
  },
  {
    id: "sen-lidar",
    category: "sensor",
    name: "Kamera + 360° LiDAR",
    costTl: 4100,
    weightG: 520,
    aiSpeedScore: 0,
    brakingBonusMs: 140,
    batteryMinutes: -3,
    note: "Profesyonel haritalama & kusursuz engel kaçınma.",
  },
  // Power & Drive
  {
    id: "pwr-std",
    category: "power",
    name: "2200mAh LiPo + Standart DC",
    costTl: 1200,
    weightG: 680,
    aiSpeedScore: 0,
    brakingBonusMs: 20,
    batteryMinutes: 10,
    note: "Hafif ve ekonomik; uzun pistlerde pil sınırda kalabilir.",
  },
  {
    id: "pwr-pro",
    category: "power",
    name: "5000mAh LiPo + Fırçasız BLDC",
    costTl: 2900,
    weightG: 1250,
    aiSpeedScore: 0,
    brakingBonusMs: 60,
    batteryMinutes: 22,
    note: "Yüksek torklu ani fren ve uzun yarışma menzili.",
  },
];

export interface VehicleStats {
  totalCostTl: number;
  totalWeightG: number;
  reactionMs: number;
  batteryMinutes: number;
  overBudget: boolean;
  overWeight: boolean;
  hasDistanceSensor: boolean;
  isValid: boolean;
}

export function computeVehicleStats(
  cpuId: string,
  sensorId: string,
  powerId: string
): VehicleStats {
  const baseWeight = 1600; // chassis + wheels
  const baseCost = 1100; // chassis + frame
  const baseReactionMs = 420;

  const picked = [cpuId, sensorId, powerId]
    .map((id) => HARDWARE_OPTIONS.find((o) => o.id === id))
    .filter((o): o is HardwareOption => Boolean(o));

  const totalCostTl =
    baseCost + picked.reduce((acc, o) => acc + o.costTl, 0);
  const totalWeightG =
    baseWeight + picked.reduce((acc, o) => acc + o.weightG, 0);
  const brakingBonus = picked.reduce((acc, o) => acc + o.brakingBonusMs, 0);
  const batteryMinutes = Math.max(
    4,
    picked.reduce((acc, o) => acc + o.batteryMinutes, 0)
  );

  // Heavier vehicles brake slightly slower
  const weightPenaltyMs = totalWeightG > 3600 ? 45 : 0;
  const reactionMs = Math.max(
    65,
    baseReactionMs - brakingBonus + weightPenaltyMs
  );

  const overBudget = totalCostTl > COMPETITION_BUDGET_TL;
  const overWeight = totalWeightG > COMPETITION_MAX_WEIGHT_G;
  const hasDistanceSensor = sensorId !== "sen-cam";

  return {
    totalCostTl,
    totalWeightG,
    reactionMs,
    batteryMinutes,
    overBudget,
    overWeight,
    hasDistanceSensor,
    isValid: !overBudget && !overWeight,
  };
}

export interface TrackCheckpointResult {
  step: number;
  title: string;
  expectedClassId: string;
  expectedName: string;
  predictedClassId: string | null;
  predictedName: string;
  confidence: number;
  aiCorrect: boolean;
  hardwareOk: boolean;
  passed: boolean;
  reason: string;
}

export interface TrackRaceReport {
  passedCount: number;
  totalCount: number;
  won: boolean;
  score: number;
  xpEarned: number;
  checkpoints: TrackCheckpointResult[];
  fixSuggestion: string;
}

export type TrackMode = "day" | "night" | "final";

export const TRACK_MODES: {
  id: TrackMode;
  label: string;
  badge: string;
  noiseLevel: number;
  maxReactionPenalty: number;
  minConfidence: number;
  xpBonus: number;
  desc: string;
}[] = [
  {
    id: "day",
    label: "1. Şehir İçi Gündüz",
    badge: "Standart",
    noiseLevel: 0.04,
    maxReactionPenalty: 0,
    minConfidence: 40,
    xpBonus: 250,
    desc: "Net görüş, 5 istasyonlu standart otonom sürüş etabı.",
  },
  {
    id: "night",
    label: "2. Gece & Yağmur Testi",
    badge: "Zorlu",
    noiseLevel: 0.22,
    maxReactionPenalty: 50,
    minConfidence: 52,
    xpBonus: 400,
    desc: "Kamerada %22 yağmur/gürültü paraziti! Sağlam veri seti ve hızlı sensör gerekir.",
  },
  {
    id: "final",
    label: "3. TEKNOFEST Final Etabı",
    badge: "Pro",
    noiseLevel: 0.30,
    maxReactionPenalty: 90,
    minConfidence: 60,
    xpBonus: 650,
    desc: "Yüksek hız + %30 gürültülü kamera + sıkı 190–250ms tepki sınırı!",
  },
];

function applyCameraNoise(vector: number[], noiseLevel: number): number[] {
  if (noiseLevel <= 0) return vector;
  return vector.map((v) => {
    const jitter = (Math.random() - 0.5) * noiseLevel * 1.4;
    return Math.max(0, Math.min(1, v + jitter));
  });
}

/**
 * Simulates a 5-checkpoint autonomous competition track combining
 * the student's selected hardware + their live-trained AI model.
 */
export function runCompetitionTrack(
  scenarioId: string,
  model: TrainedAiModel,
  samples: AiSample[],
  classes: AiClassDef[],
  stats: VehicleStats,
  trackMode: TrackMode = "day"
): TrackRaceReport {
  const modeCfg =
    TRACK_MODES.find((m) => m.id === trackMode) ?? TRACK_MODES[0];

  const c1 = classes[0];
  const c2 = classes[1] ?? classes[0];
  const c3 = classes[2] ?? classes[0];

  const missionPlan = [
    {
      step: 1,
      title: "1. İstasyon: Ani Engel & Durma Testi",
      target: c1,
      requiresDistanceSensor: true,
      maxReactionMs: 320 - modeCfg.maxReactionPenalty,
    },
    {
      step: 2,
      title: "2. İstasyon: Sağ Viraj Tabelası",
      target: c2,
      requiresDistanceSensor: false,
      maxReactionMs: 360 - modeCfg.maxReactionPenalty,
    },
    {
      step: 3,
      title: "3. İstasyon: Sol Viraj & Dar Geçit",
      target: c3,
      requiresDistanceSensor: false,
      maxReactionMs: 360 - modeCfg.maxReactionPenalty,
    },
    {
      step: 4,
      title: "4. İstasyon: Çift Şeritli Kavşak",
      target: c2,
      requiresDistanceSensor: true,
      maxReactionMs: 280 - modeCfg.maxReactionPenalty,
    },
    {
      step: 5,
      title: "5. İstasyon: Bitiş Çizgisi Freni",
      target: c1,
      requiresDistanceSensor: true,
      maxReactionMs: 280 - modeCfg.maxReactionPenalty,
    },
  ];

  // Generate unseen test vectors (or perturbed custom vectors)
  const blindSamples =
    scenarioId === "custom"
      ? samples
      : generateDemoSamplesForScenario(scenarioId, classes);

  const checkpoints: TrackCheckpointResult[] = missionPlan.map((cp, idx) => {
    const pool = blindSamples.filter((s) => s.classId === cp.target.id);
    const sample = pool[idx % Math.max(1, pool.length)];

    let predictedClassId: string | null = null;
    let predictedName = "Algılanamadı";
    let confidence = 0;

    if (sample) {
      const noisyVec = applyCameraNoise(sample.vector, modeCfg.noiseLevel);
      const preds = predictVector(noisyVec, samples, classes, model);
      if (preds[0]) {
        predictedClassId = preds[0].classId;
        predictedName = preds[0].name;
        confidence = preds[0].probability;
      }
    }

    const aiCorrect =
      predictedClassId === cp.target.id && confidence >= modeCfg.minConfidence;
    const sensorOk = !cp.requiresDistanceSensor || stats.hasDistanceSensor;
    const speedOk = stats.reactionMs <= cp.maxReactionMs;
    const batteryOk =
      trackMode !== "final" || stats.batteryMinutes >= 12;
    const hardwareOk = stats.isValid && sensorOk && speedOk && batteryOk;
    const passed = aiCorrect && hardwareOk;

    let reason = "Kusursuz geçiş!";
    if (!stats.isValid) {
      reason = stats.overBudget
        ? "Bütçe sınırı (12.000 TL) aşıldı — diskalifiye!"
        : "Ağırlık sınırı (4.500g) aşıldı — araç hareket edemedi!";
    } else if (predictedClassId !== cp.target.id) {
      reason = `AI Hatası: Kamera "${cp.target.name}" yerine "${predictedName}" (%${confidence}) sandı!`;
    } else if (confidence < modeCfg.minConfidence) {
      reason = `Düşük Güven (%${confidence} < %${modeCfg.minConfidence}): Yağmur/parazit yüzünden model kararsız kaldı — daha fazla örnek çiz!`;
    } else if (!sensorOk) {
      reason =
        "Donanım Hatası: Mesafe sensörü (Ultrasonik/LiDAR) olmadığı için engele çarptı!";
    } else if (!speedOk) {
      reason = `Donanım Hatası: Tepki süresi (${stats.reactionMs} ms) bu etap için yavaş (hedef ≤ ${cp.maxReactionMs} ms)!`;
    } else if (!batteryOk) {
      reason = `Pil Hatası: Final etabı için pil ömrü (${stats.batteryMinutes} dk) yetersiz (hedef ≥ 12 dk)!`;
    }

    return {
      step: cp.step,
      title: cp.title,
      expectedClassId: cp.target.id,
      expectedName: cp.target.name,
      predictedClassId,
      predictedName,
      confidence,
      aiCorrect,
      hardwareOk,
      passed,
      reason,
    };
  });

  const passedCount = checkpoints.filter((c) => c.passed).length;
  const won = passedCount === checkpoints.length;
  const score = Math.round((passedCount / checkpoints.length) * 100);

  const firstFail = checkpoints.find((c) => !c.passed);
  let fixSuggestion =
    "Tebrikler! Hem donanımın hem de yapay zekâ modelin TEKNOFEST parkurunu hatasız bitirdi!";
  if (firstFail) {
    if (!firstFail.aiCorrect) {
      fixSuggestion = `Hata Avı: "${firstFail.expectedName}" işareti pistte karıştırıldı. 2. Adım'a dönüp bu sınıfa 2–3 net örnek daha ekle ve "Modeli Yeniden Eğit"e bas!`;
    } else {
      fixSuggestion = `Donanım İyileştirmesi: ${firstFail.reason} 1. Adım'daki garajdan işlemci veya sensörünü yükselt!`;
    }
  }

  return {
    passedCount,
    totalCount: checkpoints.length,
    won,
    score,
    xpEarned: won ? modeCfg.xpBonus : passedCount * 35,
    checkpoints,
    fixSuggestion,
  };
}

export function buildModelJsonExport(
  model: TrainedAiModel,
  classes: AiClassDef[],
  scenarioId: string
): string {
  return JSON.stringify(
    {
      platform: "robotikkodla.com",
      exportedAt: new Date().toISOString(),
      scenarioId,
      gridSize: 16,
      algorithm: model.algorithm,
      crossValAccuracy: model.crossValAccuracy,
      classes: classes.map((c) => ({
        id: c.id,
        name: c.name,
        centroid: (model.centroids[c.id] ?? []).map((v) =>
          Number(v.toFixed(4))
        ),
      })),
    },
    null,
    2
  );
}

export function buildPythonInferenceCode(
  model: TrainedAiModel,
  classes: AiClassDef[]
): string {
  const dictEntries = classes
    .map((c) => {
      const vec = (model.centroids[c.id] ?? [])
        .map((v) => v.toFixed(3))
        .join(", ");
      return `    "${c.name}": [${vec}]`;
    })
    .join(",\n");

  return `# robotikkodla.com — Egitilmis 16x16 Otonom Goruntu Siniflandirici (Python)
import math

CENTROIDS = {
${dictEntries}
}

def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    mag_a = math.sqrt(sum(x * x for x in a))
    mag_b = math.sqrt(sum(y * y for y in b))
    if mag_a == 0 or mag_b == 0:
        return 0.0
    return dot / (mag_a * mag_b)

def predict_16x16(input_vector_256):
    best_label = None
    best_score = -1.0
    for label, centroid in CENTROIDS.items():
        score = cosine_similarity(input_vector_256, centroid)
        if score > best_score:
            best_score = score
            best_label = label
    return best_label, round(best_score * 100, 1)

# Ornek kullanim:
# label, guven = predict_16x16(kamera_16x16_vektoru)
# print(f"Tahmin: {label} (%{guven})")
`;
}

export function buildArduinoInferenceCode(
  model: TrainedAiModel,
  classes: AiClassDef[]
): string {
  const arrays = classes
    .map((c, idx) => {
      const vec = (model.centroids[c.id] ?? [])
        .map((v) => v.toFixed(3))
        .join(", ");
      return `// Sinif ${idx + 1}: ${c.name}\nconst float CENTROID_${idx}[256] = {${vec}};`;
    })
    .join("\n\n");

  const namesList = classes.map((c) => `"${c.name}"`).join(", ");

  return `// robotikkodla.com — ESP32 / Arduino Otonom Goruntu Siniflandirici
#include <math.h>

const int NUM_CLASSES = ${classes.length};
const char* CLASS_NAMES[${classes.length}] = {${namesList}};

${arrays}

const float* ALL_CENTROIDS[${classes.length}] = {${classes
    .map((_, idx) => `CENTROID_${idx}`)
    .join(", ")}};

float cosineSimilarity(const float* a, const float* b) {
  float dot = 0, magA = 0, magB = 0;
  for (int i = 0; i < 256; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA == 0 || magB == 0) return 0;
  return dot / (sqrt(magA) * sqrt(magB));
}

int predictClass(const float* input256) {
  int bestIdx = 0;
  float bestScore = -1.0;
  for (int c = 0; c < NUM_CLASSES; c++) {
    float s = cosineSimilarity(input256, ALL_CENTROIDS[c]);
    if (s > bestScore) {
      bestScore = s;
      bestIdx = c;
    }
  }
  return bestIdx; // CLASS_NAMES[bestIdx] ile komutu uygula
}
`;
}

export interface HardwareCodeTuning {
  speedPwm: number; // 100..255
  safeDistanceCm: number; // 15..120
  confidenceThreshold: number; // 40..95
}

export function buildHardwareAwareCode(
  model: TrainedAiModel,
  classes: AiClassDef[],
  cpuId: string,
  sensorId: string,
  powerId: string,
  tuning: HardwareCodeTuning
): { filename: string; language: "cpp" | "python"; code: string } {
  const cpuName =
    HARDWARE_OPTIONS.find((o) => o.id === cpuId)?.name ?? "ESP32-S3 AI Cam";
  const sensorName =
    HARDWARE_OPTIONS.find((o) => o.id === sensorId)?.name ?? "Kamera";
  const powerName =
    HARDWARE_OPTIONS.find((o) => o.id === powerId)?.name ?? "Standart DC";

  if (cpuId === "cpu-jetson") {
    const dictEntries = classes
      .map((c) => {
        const vec = (model.centroids[c.id] ?? [])
          .map((v) => v.toFixed(3))
          .join(", ");
        return `    "${c.name}": [${vec}]`;
      })
      .join(",\n");

    const code = `# ==========================================================
# robotikkodla.com — Otonom Arac Tam Surus Kodu (Python)
# Donanim: ${cpuName} | Sensor: ${sensorName}
# Guc/Motor: ${powerName}
# ==========================================================
import math, time

SPEED_PWM = ${tuning.speedPwm}            # Motor hizi (0-255)
SAFE_DISTANCE_CM = ${tuning.safeDistanceCm}    # Acil fren mesafesi (cm)
CONFIDENCE_MIN = ${(tuning.confidenceThreshold / 100).toFixed(2)}      # Minimum AI guven esigi

CENTROIDS = {
${dictEntries}
}

def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    mag_a = math.sqrt(sum(x * x for x in a))
    mag_b = math.sqrt(sum(y * y for y in b))
    return dot / (mag_a * mag_b) if mag_a and mag_b else 0.0

def predict_sign(frame_16x16):
    best_lbl, best_score = "BILINMIYOR", -1.0
    for lbl, vec in CENTROIDS.items():
        s = cosine_similarity(frame_16x16, vec)
        if s > best_score:
            best_lbl, best_score = lbl, s
    return best_lbl, best_score

def drive_motors(command):
    if "Dur" in command or "Fren" in command:
        print("[MOTOR] ACIL FREN -> PWM: 0")
    elif "Sağa" in command:
        print(f"[MOTOR] SAGA DON -> Sol:{SPEED_PWM}, Sag:{int(SPEED_PWM * 0.35)}")
    elif "Sola" in command:
        print(f"[MOTOR] SOLA DON -> Sol:{int(SPEED_PWM * 0.35)}, Sag:{SPEED_PWM}")
    else:
        print(f"[MOTOR] ILERI -> PWM:{SPEED_PWM}")

def main_loop(camera_frame_256, distance_cm=100):
    ${
      sensorId === "sen-cam"
        ? "# Sadece kamera aktif (mesafe sensoru yok)"
        : `if distance_cm < SAFE_DISTANCE_CM:\n        print(f"[SENSOR] Engel {distance_cm}cm! Acil fren!")\n        drive_motors("Dur")\n        return`
    }
    label, score = predict_sign(camera_frame_256)
    if score >= CONFIDENCE_MIN:
        drive_motors(label)
    else:
        print(f"[AI] Dusuk guven ({score:.2f}), guvenli yavaslama")
`;
    return {
      filename: "jetson_otonom_surus.py",
      language: "python",
      code,
    };
  }

  // Arduino Uno or ESP32-S3 C++ Sketch
  const isEsp = cpuId === "cpu-esp32";
  const arrays = classes
    .map((c, idx) => {
      const vec = (model.centroids[c.id] ?? [])
        .map((v) => v.toFixed(3))
        .join(", ");
      return `// Sinif ${idx + 1}: ${c.name}\nconst float CENTROID_${idx}[256] = {${vec}};`;
    })
    .join("\n\n");

  const namesList = classes.map((c) => `"${c.name}"`).join(", ");
  const leftPin = isEsp ? 12 : 5;
  const rightPin = isEsp ? 13 : 6;
  const trigPin = isEsp ? 14 : 9;
  const echoPin = isEsp ? 27 : 10;

  const code = `// ==========================================================
// robotikkodla.com — Otonom Arac Karta Yuklenebilir Kod (.ino)
// Kart: ${cpuName} | Sensor: ${sensorName}
// Motor/Pil: ${powerName}
// ==========================================================
#include <math.h>

// --- INCE AYAR PARAMETRELERI (Buradan Degistirebilirsin) ---
const int SPEED_PWM = ${tuning.speedPwm};          // Motor hizi (100 - 255)
const int SAFE_DISTANCE_CM = ${tuning.safeDistanceCm};   // Engel fren mesafesi (cm)
const float CONFIDENCE_MIN = ${(tuning.confidenceThreshold / 100).toFixed(2)}; // AI guven esigi

// --- DONANIM PIN BAGLANTILARI ---
const int MOTOR_SOL_PWM = ${leftPin};
const int MOTOR_SAG_PWM = ${rightPin};
${
  sensorId !== "sen-cam"
    ? `const int TRIG_PIN = ${trigPin};\nconst int ECHO_PIN = ${echoPin};`
    : "// Mesafe sensoru secilmedi"
}

const int NUM_CLASSES = ${classes.length};
const char* CLASS_NAMES[${classes.length}] = {${namesList}};

${arrays}

const float* ALL_CENTROIDS[${classes.length}] = {${classes
    .map((_, idx) => `CENTROID_${idx}`)
    .join(", ")}};

void setup() {
  Serial.begin(${isEsp ? "115200" : "9600"});
  pinMode(MOTOR_SOL_PWM, OUTPUT);
  pinMode(MOTOR_SAG_PWM, OUTPUT);
  ${
    sensorId !== "sen-cam"
      ? "pinMode(TRIG_PIN, OUTPUT);\n  pinMode(ECHO_PIN, INPUT);"
      : ""
  }
  Serial.println("Otonom Arac Hazir!");
}

float cosineSimilarity(const float* a, const float* b) {
  float dot = 0, magA = 0, magB = 0;
  for (int i = 0; i < 256; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA == 0 || magB == 0) return 0;
  return dot / (sqrt(magA) * sqrt(magB));
}

${
  sensorId !== "sen-cam"
    ? `long mesafeOlcCm() {
  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long sure = pulseIn(ECHO_PIN, HIGH, 20000);
  return sure == 0 ? 999 : (sure * 0.034) / 2;
}`
    : ""
}

void motorSur(int solHiz, int sagHiz) {
  analogWrite(MOTOR_SOL_PWM, solHiz);
  analogWrite(MOTOR_SAG_PWM, sagHiz);
}

void loop() {
  ${
    sensorId !== "sen-cam"
      ? `if (mesafeOlcCm() < SAFE_DISTANCE_CM) {\n    motorSur(0, 0); // Acil Fren!\n    return;\n  }`
      : ""
  }
  // Kamera matrisini (input256) modele ver:
  float input256[256] = {0}; // Kamera modulunden gelen 16x16 veri
  int bestIdx = 0;
  float bestScore = -1.0;
  for (int c = 0; c < NUM_CLASSES; c++) {
    float s = cosineSimilarity(input256, ALL_CENTROIDS[c]);
    if (s > bestScore) { bestScore = s; bestIdx = c; }
  }

  if (bestScore >= CONFIDENCE_MIN) {
    if (bestIdx == 0) motorSur(0, 0);                  // Dur / Fren
    else if (bestIdx == 1) motorSur(SPEED_PWM, 70);    // Saga Don
    else motorSur(70, SPEED_PWM);                      // Sola Don
  }
  delay(40);
}
`;

  return {
    filename: isEsp ? "esp32_otonom_arac.ino" : "arduino_otonom_arac.ino",
    language: "cpp",
    code,
  };
}
