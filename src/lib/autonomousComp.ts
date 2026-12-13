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

/**
 * Simulates a 5-checkpoint autonomous competition track combining
 * the student's selected hardware + their live-trained AI model.
 */
export function runCompetitionTrack(
  scenarioId: string,
  model: TrainedAiModel,
  samples: AiSample[],
  classes: AiClassDef[],
  stats: VehicleStats
): TrackRaceReport {
  // Build 5 track checkpoints mapped to classes
  const c1 = classes[0];
  const c2 = classes[1] ?? classes[0];
  const c3 = classes[2] ?? classes[0];

  const missionPlan = [
    {
      step: 1,
      title: "1. İstasyon: Ani Engel & Durma Testi",
      target: c1,
      requiresDistanceSensor: true,
      maxReactionMs: 320,
    },
    {
      step: 2,
      title: "2. İstasyon: Sağ Viraj Tabelası",
      target: c2,
      requiresDistanceSensor: false,
      maxReactionMs: 360,
    },
    {
      step: 3,
      title: "3. İstasyon: Sol Viraj & Dar Geçit",
      target: c3,
      requiresDistanceSensor: false,
      maxReactionMs: 360,
    },
    {
      step: 4,
      title: "4. İstasyon: Çift Şeritli Kavşak",
      target: c2,
      requiresDistanceSensor: true,
      maxReactionMs: 280,
    },
    {
      step: 5,
      title: "5. İstasyon: Bitiş Çizgisi Freni",
      target: c1,
      requiresDistanceSensor: true,
      maxReactionMs: 280,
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
      const preds = predictVector(sample.vector, samples, classes, model);
      if (preds[0]) {
        predictedClassId = preds[0].classId;
        predictedName = preds[0].name;
        confidence = preds[0].probability;
      }
    }

    const aiCorrect = predictedClassId === cp.target.id;
    const sensorOk = !cp.requiresDistanceSensor || stats.hasDistanceSensor;
    const speedOk = stats.reactionMs <= cp.maxReactionMs;
    const hardwareOk = stats.isValid && sensorOk && speedOk;
    const passed = aiCorrect && hardwareOk;

    let reason = "Kusursuz geçiş!";
    if (!stats.isValid) {
      reason = stats.overBudget
        ? "Bütçe sınırı (12.000 TL) aşıldı — diskalifiye!"
        : "Ağırlık sınırı (4.500g) aşıldı — araç hareket edemedi!";
    } else if (!aiCorrect) {
      reason = `AI Hatası: Kamera "${cp.target.name}" yerine "${predictedName}" (%${confidence}) sandı!`;
    } else if (!sensorOk) {
      reason =
        "Donanım Hatası: Mesafe sensörü (Ultrasonik/LiDAR) olmadığı için engele çarptı!";
    } else if (!speedOk) {
      reason = `Donanım Hatası: Tepki süresi (${stats.reactionMs} ms) bu viraj/fren için çok yavaş (hedef ≤ ${cp.maxReactionMs} ms)!`;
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
    xpEarned: won ? 250 : passedCount * 30,
    checkpoints,
    fixSuggestion,
  };
}
