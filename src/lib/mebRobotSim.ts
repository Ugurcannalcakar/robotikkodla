/**
 * MEB Robot Yarışmaları & Kodelig Dijital İkiz Fizik Simülatörü
 * Gerçek motor, tekerlek, pil ve sensör profilleriyle 5 farklı yarışma kategorisi.
 */

export type RobotCategory =
  | "line_basic"
  | "line_pro"
  | "sumo"
  | "maze"
  | "obstacle";

export interface MotorPreset {
  id: string;
  name: string;
  rpm: number;
  voltage: string;
  torqueLevel: "Düşük" | "Orta" | "Yüksek" | "Çok Yüksek";
  visualType: "tt" | "n20" | "25d" | "coreless";
  color: string;
  desc: string;
}

export interface WheelPreset {
  id: string;
  name: string;
  diameterMm: number;
  grip: "Orta" | "Yüksek" | "Maksimum";
  visualType: "tt" | "silicone" | "foam" | "sumo";
  color: string;
}

export interface SensorPreset {
  id: string;
  name: string;
  categories: RobotCategory[];
  resolutionScore: number;
  visualType: "qtr3" | "qtr8" | "qtr16" | "mz80" | "vl53" | "hcsr04";
  desc: string;
}

export const ROBOT_CATEGORIES: {
  id: RobotCategory;
  name: string;
  badge: string;
  desc: string;
}[] = [
  {
    id: "line_basic",
    name: "Temel Çizgi İzleyen",
    badge: "MEB / Kodelig",
    desc: "Siyah zemin/beyaz çizgi veya klasik pistte dengeli sürüş.",
  },
  {
    id: "line_pro",
    name: "Hızlı Çizgi İzleyen",
    badge: "İleri Seviye",
    desc: "Yüksek RPM + QTR-8A/16A + PID ile 18.5m pistte süre rekoru.",
  },
  {
    id: "sumo",
    name: "Mini Sumo (500g)",
    badge: "Klasik",
    desc: "Maksimum 500g ağırlık kuralı! Yüksek torklu itme ve rakip algılama.",
  },
  {
    id: "maze",
    name: "Labirent Çözen",
    badge: "Micromouse",
    desc: "Duvar mesafesi ölçerek en kısa yoldan çıkışa ulaşma.",
  },
  {
    id: "obstacle",
    name: "Engelden Kaçan",
    badge: "Otonom",
    desc: "Pistteki dinamik engellere çarpmadan manevra yapma.",
  },
];

export const MOTOR_PRESETS: MotorPreset[] = [
  {
    id: "m-tt",
    name: "Sarı TT Plastik Motor",
    rpm: 200,
    voltage: "6V",
    torqueLevel: "Orta",
    visualType: "tt",
    color: "#eab308",
    desc: "Başlangıç & Temel Çizgi İzleyen için ekonomik motor.",
  },
  {
    id: "m-n20-600",
    name: "N20 Metal Redüktörlü",
    rpm: 600,
    voltage: "6–12V",
    torqueLevel: "Yüksek",
    visualType: "n20",
    color: "#94a3b8",
    desc: "Labirent ve Temel Çizgi İzleyen'de en çok tercih edilen dengeli motor.",
  },
  {
    id: "m-n20-1500",
    name: "N20 Hızlı Yarış Motoru",
    rpm: 1500,
    voltage: "12V",
    torqueLevel: "Orta",
    visualType: "n20",
    color: "#38bdf8",
    desc: "Hızlı Çizgi İzleyen için yüksek devir; iyi PID gerektirir.",
  },
  {
    id: "m-25d-sumo",
    name: "JSumo / Pololu 25D",
    rpm: 500,
    voltage: "12V",
    torqueLevel: "Çok Yüksek",
    visualType: "25d",
    color: "#f97316",
    desc: "Mini Sumo'da rakibi dohyodan itmek için dev tork!",
  },
  {
    id: "m-coreless",
    name: "Pro Coreless 2400 RPM",
    rpm: 2400,
    voltage: "11.1V",
    torqueLevel: "Düşük",
    visualType: "coreless",
    color: "#a855f7",
    desc: "Şampiyonluk hızı; mutlaka QTR-16A ve ince PID ayarı ister.",
  },
];

export const WHEEL_PRESETS: WheelPreset[] = [
  {
    id: "w-32",
    name: "32mm Silikon Yarış",
    diameterMm: 32,
    grip: "Yüksek",
    visualType: "silicone",
    color: "#38bdf8",
  },
  {
    id: "w-42",
    name: "42mm Sünger Çizgi Tekeri",
    diameterMm: 42,
    grip: "Yüksek",
    visualType: "foam",
    color: "#cbd5e1",
  },
  {
    id: "w-52",
    name: "52mm Sumo Kauçuk Teker",
    diameterMm: 52,
    grip: "Maksimum",
    visualType: "sumo",
    color: "#f97316",
  },
  {
    id: "w-65",
    name: "65mm Klasik TT Teker",
    diameterMm: 65,
    grip: "Orta",
    visualType: "tt",
    color: "#eab308",
  },
];

export const SENSOR_PRESETS: SensorPreset[] = [
  {
    id: "qtr3",
    name: "QTR-3 (3'lü Sensör)",
    categories: ["line_basic", "line_pro"],
    resolutionScore: 60,
    visualType: "qtr3",
    desc: "Temel çizgi takibi için 3 kızılötesi göz.",
  },
  {
    id: "qtr8",
    name: "QTR-8A (8'li Dizi)",
    categories: ["line_basic", "line_pro"],
    resolutionScore: 88,
    visualType: "qtr8",
    desc: "MEB ve Kodelig'de standart yüksek hassasiyetli 8 göz.",
  },
  {
    id: "qtr16",
    name: "QTR-16A (16'lı Pro)",
    categories: ["line_basic", "line_pro"],
    resolutionScore: 98,
    visualType: "qtr16",
    desc: "Yüksek hızda bile çizgiyi kaçırmayan 16 gözlü profesyonel bar.",
  },
  {
    id: "mz80",
    name: "MZ80 Kızılötesi",
    categories: ["sumo", "obstacle", "maze"],
    resolutionScore: 78,
    visualType: "mz80",
    desc: "80 cm menzilli klasik siyah/turuncu yarışma sensörü.",
  },
  {
    id: "hcsr04",
    name: "HC-SR04 Ultrasonik",
    categories: ["maze", "obstacle"],
    resolutionScore: 84,
    visualType: "hcsr04",
    desc: "Ses dalgasıyla cm hassasiyetinde duvar/engel ölçümü.",
  },
  {
    id: "vl53",
    name: "VL53L0X ToF Lazer",
    categories: ["sumo", "maze", "obstacle"],
    resolutionScore: 96,
    visualType: "vl53",
    desc: "2 metreye kadar milisaniye tepkili lazer mesafe sensörü.",
  },
];

export interface RobotTwinConfig {
  category: RobotCategory;
  motorId: string;
  wheelId: string;
  weightG: number;
  batteryCells: 2 | 3 | 4;
  sensorId: string;
  usePid: boolean;
  kp: number;
  kd: number;
}

export interface RobotSimResult {
  linearSpeedMs: number;
  pushForceN: number;
  stabilityPct: number;
  lapTimeSec: number;
  passedTrack: boolean;
  failurePoint: string | null;
  diagnosis: string;
  tuningTips: string[];
}

export function simulateRobotTwin(cfg: RobotTwinConfig): RobotSimResult {
  const motor =
    MOTOR_PRESETS.find((m) => m.id === cfg.motorId) ?? MOTOR_PRESETS[1];
  const wheel =
    WHEEL_PRESETS.find((w) => w.id === cfg.wheelId) ?? WHEEL_PRESETS[1];
  const sensor =
    SENSOR_PRESETS.find((s) => s.id === cfg.sensorId) ?? SENSOR_PRESETS[1];

  const voltMult =
    cfg.batteryCells === 2 ? 1.0 : cfg.batteryCells === 3 ? 1.25 : 1.45;
  const effectiveRpm = motor.rpm * voltMult;
  const linearSpeedMs = Number(
    ((Math.PI * (wheel.diameterMm / 1000) * effectiveRpm) / 60).toFixed(2)
  );

  const gripBonus =
    wheel.grip === "Maksimum" ? 1.2 : wheel.grip === "Yüksek" ? 1.05 : 0.88;
  const torqueFactor =
    motor.torqueLevel === "Çok Yüksek"
      ? 1.55
      : motor.torqueLevel === "Yüksek"
      ? 1.2
      : motor.torqueLevel === "Orta"
      ? 0.9
      : 0.6;
  const pushForceN = Number(
    ((cfg.weightG / 1000) * 9.81 * gripBonus * torqueFactor).toFixed(1)
  );

  if (cfg.category === "line_basic" || cfg.category === "line_pro") {
    const reqSpeed = cfg.category === "line_pro" ? 1.4 : 0.5;
    const speedStress = Math.max(0, (linearSpeedMs - 1.5) * 24);
    const pidScore = cfg.usePid
      ? Math.max(
          0,
          100 -
            Math.abs(cfg.kp - 1.8) * 13 -
            Math.abs(cfg.kd - Math.max(1.2, linearSpeedMs * 1.1)) * 15
        )
      : 45;

    const stabilityPct = Math.max(
      14,
      Math.min(
        99,
        Math.round(
          sensor.resolutionScore * 0.45 + pidScore * 0.55 - speedStress * 0.6
        )
      )
    );

    const tooSlowForPro =
      cfg.category === "line_pro" && linearSpeedMs < reqSpeed;
    const passedTrack = stabilityPct >= 68 && !tooSlowForPro;
    const trackLen = cfg.category === "line_pro" ? 18.5 : 12.0;
    const lapTimeSec = Number(
      (
        trackLen / Math.max(0.35, linearSpeedMs * 0.82) +
        (100 - stabilityPct) * 0.07
      ).toFixed(2)
    );

    const tips: string[] = [];
    let failurePoint: string | null = null;
    let diagnosis = `Robotun ${linearSpeedMs} m/s hızla ${trackLen}m pisti ${lapTimeSec} saniyede, %${stabilityPct} kararlılıkla bitirdi!`;

    if (tooSlowForPro) {
      failurePoint = "Süre Barajı (Çok Yavaş!)";
      diagnosis = `Hızlı Çizgi İzleyen etabı için ${linearSpeedMs} m/s hız yetersiz (hedef ≥ 1.4 m/s).`;
      tips.push("1500+ RPM motor veya 3S/4S LiPo batarya seç.");
    } else if (!passedTrack) {
      failurePoint = !cfg.usePid
        ? "S-Viraj Salınımı"
        : "90° Viraj Savrulması";
      diagnosis = !cfg.usePid
        ? "PID kapalı olduğu için robot çizgide zikzak çizip pistten çıktı."
        : `${linearSpeedMs} m/s hızda sensör/Kd dengesi yetmedi ve robot virajdan savruldu!`;
      tips.push(
        sensor.resolutionScore < 80
          ? "QTR-8A veya QTR-16A sensöre geç."
          : "Kd (Viraj Freni) değerini artır veya motor RPM'ini bir kademe düşür."
      );
    } else {
      tips.push("Harika denge! Yarışma günü pistte çok iddialı bir kurulum.");
    }

    return {
      linearSpeedMs,
      pushForceN,
      stabilityPct,
      lapTimeSec,
      passedTrack,
      failurePoint,
      diagnosis,
      tuningTips: tips,
    };
  }

  if (cfg.category === "sumo") {
    const overWeight = cfg.weightG > 500;
    const weightScore = overWeight ? 0 : Math.min(100, (cfg.weightG / 500) * 100);
    const stabilityPct = overWeight
      ? 0
      : Math.max(
          15,
          Math.min(
            98,
            Math.round(
              weightScore * 0.4 +
                Math.min(100, pushForceN * 12) * 0.4 +
                sensor.resolutionScore * 0.2
            )
          )
        );
    const passedTrack = !overWeight && stabilityPct >= 65;
    return {
      linearSpeedMs,
      pushForceN,
      stabilityPct,
      lapTimeSec: 0,
      passedTrack,
      failurePoint: overWeight ? "Tartı Diskalifiyesi (>500g)" : null,
      diagnosis: overWeight
        ? `MEB Mini Sumo kuralı gereği ağırlık en fazla 500g olmalıdır! (${cfg.weightG}g)`
        : `Mini Sumo robotun ${pushForceN} N itme kuvveti ve %${stabilityPct} dohyo kazanma oranıyla hazır!`,
      tuningTips: overWeight
        ? ["Ağırlığı 480–500g arasına düşür."]
        : ["En güçlü itme için JSumo 25D motor + 52mm Sumo Kauçuk Teker önerilir."],
    };
  }

  // Maze or Obstacle
  const stabilityPct = Math.max(
    25,
    Math.min(
      98,
      Math.round(
        sensor.resolutionScore * 0.65 +
          (linearSpeedMs <= 1.8 ? 32 : 14) -
          (cfg.weightG > 700 ? 10 : 0)
      )
    )
  );
  const passedTrack = stabilityPct >= 68;
  const lapTimeSec = Number(
    (14.0 / Math.max(0.4, Math.min(1.8, linearSpeedMs * 0.75))).toFixed(2)
  );

  return {
    linearSpeedMs,
    pushForceN,
    stabilityPct,
    lapTimeSec,
    passedTrack,
    failurePoint: passedTrack ? null : "Dar Koridor / Engel Çarpışması",
    diagnosis: passedTrack
      ? `Robotun ${lapTimeSec} saniyede tüm engelleri/duvarları %${stabilityPct} başarıyla geçti!`
      : `Hız (${linearSpeedMs} m/s) ve sensör tepkisi dar dönüşte duvara sürtmeye yol açtı.`,
    tuningTips: passedTrack
      ? ["VL53L0X ToF Lazer sensör ile çok hızlı tepki alırsın."]
      : ["600 RPM N20 motor + VL53L0X / HC-SR04 sensör kombinasyonunu dene."],
  };
}
