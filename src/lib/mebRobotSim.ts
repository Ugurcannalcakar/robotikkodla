/**
 * MEB Robot Yarışmaları & Kodelig Dijital İkiz Fizik Simülatörü
 * Öğrencinin kendi gerçek robotunun fiziksel değerlerini (RPM, teker çapı, ağırlık,
 * pil voltajı, sensör ve PID katsayıları) girerek yarışma pistindeki performansını
 * test etmesini sağlar.
 */

export type RobotCategory = "line" | "sumo";

export interface RobotTwinConfig {
  category: RobotCategory;
  motorRpm: number; // 300..2500
  wheelDiameterMm: number; // 30..65
  weightG: number; // 200..1200
  batteryCells: 2 | 3 | 4; // 7.4V, 11.1V, 14.8V
  sensorType: "qtr3" | "qtr8" | "qtr16" | "mz80" | "vl53";
  usePid: boolean;
  kp: number; // 0.1..5.0
  kd: number; // 0.0..5.0
}

export interface RobotSimResult {
  linearSpeedMs: number;
  pushForceN: number;
  stabilityPct: number; // 0..100
  lapTimeSec: number;
  sumoWinProb: number; // 0..100
  passedTrack: boolean;
  failurePoint: string | null;
  diagnosis: string;
  tuningTips: string[];
}

export function simulateRobotTwin(cfg: RobotTwinConfig): RobotSimResult {
  // Effective RPM scales slightly with battery voltage (baseline 2S = 1.0x, 3S = 1.25x, 4S = 1.45x)
  const voltMultiplier =
    cfg.batteryCells === 2 ? 1.0 : cfg.batteryCells === 3 ? 1.25 : 1.45;
  const effectiveRpm = cfg.motorRpm * voltMultiplier;

  // Linear speed: v = pi * D(m) * RPM / 60
  const wheelMeters = cfg.wheelDiameterMm / 1000;
  const linearSpeedMs = Number(
    ((Math.PI * wheelMeters * effectiveRpm) / 60).toFixed(2)
  );

  // Sumo push force estimate (heavier + lower/medium gear + higher voltage = stronger grip/torque)
  const torqueFactor = Math.max(0.4, 1.8 - effectiveRpm / 2400);
  const pushForceN = Number(
    (((cfg.weightG / 1000) * 9.81 * 0.85) * torqueFactor).toFixed(1)
  );

  if (cfg.category === "line") {
    // Line Follower Stability & Lap Time
    const sensorScore =
      cfg.sensorType === "qtr16" ? 96 : cfg.sensorType === "qtr8" ? 86 : 62;

    // Speed penalty if too fast without enough Kd or sensor resolution
    const speedStress = Math.max(0, (linearSpeedMs - 1.4) * 26);
    const pidQuality = cfg.usePid
      ? Math.max(
          0,
          100 -
            Math.abs(cfg.kp - 1.8) * 14 -
            Math.abs(cfg.kd - Math.max(1.2, linearSpeedMs * 1.1)) * 16
        )
      : 48;

    const stabilityPct = Math.max(
      12,
      Math.min(
        99,
        Math.round(sensorScore * 0.45 + pidQuality * 0.55 - speedStress * 0.65)
      )
    );

    const passedTrack = stabilityPct >= 68;
    const trackLengthM = 18.5; // Typical MEB / Kodelig 18.5m track
    const cornerPenalty = (100 - stabilityPct) * 0.08;
    const lapTimeSec = Number(
      (trackLengthM / Math.max(0.4, linearSpeedMs * 0.82) + cornerPenalty).toFixed(
        2
      )
    );

    const tips: string[] = [];
    let failurePoint: string | null = null;
    let diagnosis = `Robotun ${linearSpeedMs} m/s hızla 18.5 metrelik pisti ${lapTimeSec} saniyede, %${stabilityPct} kararlılıkla tamamladı!`;

    if (!passedTrack) {
      if (linearSpeedMs > 2.2 && cfg.sensorType === "qtr3") {
        failurePoint = "90° Keskin Viraj (Çizgi Kaçırma)";
        diagnosis = `Hız (${linearSpeedMs} m/s) QTR-3 sensörü için çok yüksek — robot çizgiyi göremeden pistten çıktı!`;
        tips.push("Sensörü QTR-8A veya QTR-16A seviyesine yükselt.");
      } else if (!cfg.usePid) {
        failurePoint = "S-Viraj Salınımı (Yalpalama)";
        diagnosis =
          "Aç-Kapa (Bang-Bang) kontrol nedeniyle robot düz yolda bile zikzak çizerek savruldu.";
        tips.push("PID Kontrolü aktif et ve Kd türev katsayısını artır.");
      } else {
        failurePoint = "Yüksek Hız Savrulması";
        diagnosis = `Kp=${cfg.kp.toFixed(1)} / Kd=${cfg.kd.toFixed(
          1
        )} ayarları ${linearSpeedMs} m/s hızdaki merkezkaç kuvvetini toparlayamadı.`;
        tips.push(
          cfg.kd < linearSpeedMs
            ? "Viraj savrulmasını frenlemek için Kd değerini yükselt."
            : "Motor RPM veya pil voltajını bir kademe düşürerek kontrolü artır."
        );
      }
    } else {
      if (cfg.weightG > 750) {
        tips.push(
          "Ağırlığı 500g altına indirirsen ivmelenme ve tur süren 0.5 sn daha iyileşir."
        );
      } else {
        tips.push(
          "Ayarlar yarışma için çok dengeli! İstersen Kp/Kd ince ayarıyla süreyi daha da düşür."
        );
      }
    }

    return {
      linearSpeedMs,
      pushForceN,
      stabilityPct,
      lapTimeSec,
      sumoWinProb: 0,
      passedTrack,
      failurePoint,
      diagnosis,
      tuningTips: tips,
    };
  } else {
    // Mini Sumo (MEB standard: max 500g!)
    const overWeightSumo = cfg.weightG > 500;
    const sensorScore = cfg.sensorType === "vl53" ? 94 : 78;
    const weightScore = overWeightSumo
      ? 0
      : Math.min(100, (cfg.weightG / 500) * 100);
    const sumoWinProb = overWeightSumo
      ? 0
      : Math.max(
          15,
          Math.min(
            98,
            Math.round(
              weightScore * 0.45 +
                Math.min(100, pushForceN * 14) * 0.35 +
                sensorScore * 0.2
            )
          )
        );

    const tips: string[] = [];
    let failurePoint: string | null = null;
    let diagnosis = `Mini Sumo robotun ${pushForceN} N itme kuvveti ve %${sumoWinProb} dohyo kazanma ihtimaliyle hazır!`;

    if (overWeightSumo) {
      failurePoint = "Tartı Kontrolü (Diskalifiye!)";
      diagnosis = `MEB Mini Sumo kuralı gereği ağırlık en fazla 500g olmalıdır! Senin robotun ${cfg.weightG}g.`;
      tips.push("Şasi veya bataryayı hafifleterek ağırlığı 490–500g arasına çek.");
    } else {
      if (cfg.weightG < 440) {
        tips.push(
          "Robotun 500g limitinin altında hafif kalmış; kurşun/pirinç ağırlık ekleyerek sürtünmeyi artırabilirsin."
        );
      }
      if (effectiveRpm > 1800) {
        tips.push(
          "Çok yüksek RPM itme torkunu düşürür; Sumo için 500–1000 RPM redüktörlü motor daha güçlüdür."
        );
      }
    }

    return {
      linearSpeedMs,
      pushForceN,
      stabilityPct: sumoWinProb,
      lapTimeSec: 0,
      sumoWinProb,
      passedTrack: !overWeightSumo && sumoWinProb >= 65,
      failurePoint,
      diagnosis,
      tuningTips: tips,
    };
  }
}
