/**
 * MEB Robot Yarışmaları & Kodelig Şartname Uyumlu Dijital İkiz Simülatörü
 * Gerçek şartname sınırları (kart, motor, tekerlek, boyut, ağırlık) + pist fiziği.
 */

export type RobotCategory =
  | "line_basic"
  | "line_pro"
  | "sumo"
  | "maze";

export interface BoardPreset {
  id: string;
  name: string;
  hasWireless: boolean; // Wi-Fi / BT
  clockMhz: number;
  hasMicroStart: boolean;
  color: string;
  desc: string;
}

export interface MotorPreset {
  id: string;
  name: string;
  rpm: number;
  voltage: string;
  torqueLevel: "Düşük" | "Orta" | "Yüksek" | "Çok Yüksek";
  visualType: "tt" | "n20" | "25d" | "coreless";
  isPlasticGear: boolean; // Temel Çizgi İzleyen kuralı
  color: string;
  desc: string;
}

export interface WheelPreset {
  id: string;
  name: string;
  diameterMm: number;
  widthMm: number;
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

export interface CategoryRulebook {
  id: RobotCategory;
  name: string;
  badge: string;
  maxLengthMm: number;
  maxWidthMm: number;
  maxWeightG: number;
  allowWirelessBoard: boolean;
  requirePlasticTtMotor: boolean;
  maxWheelDiameterMm: number;
  maxQtrCount: number; // 8 for Temel, 16 for Pro
  trackSummary: string;
}

export const CATEGORY_RULEBOOKS: CategoryRulebook[] = [
  {
    id: "line_basic",
    name: "Temel Çizgi İzleyen",
    badge: "MEB / Kodelig",
    maxLengthMm: 280,
    maxWidthMm: 180,
    maxWeightG: 500,
    allowWirelessBoard: false,
    requirePlasticTtMotor: true,
    maxWheelDiameterMm: 65,
    maxQtrCount: 8,
    trackSummary:
      "Beyaz zemin, kesintisiz siyah çizgi. Wi-Fi/BT kart yasak, sadece plastik TT motor, max 8'li sensör, max 500g & 280×180mm.",
  },
  {
    id: "line_pro",
    name: "İleri / Hızlı Çizgi İzleyen",
    badge: "Lise / Pro",
    maxLengthMm: 280,
    maxWidthMm: 200,
    maxWeightG: 800,
    allowWirelessBoard: false,
    requirePlasticTtMotor: false,
    maxWheelDiameterMm: 65,
    maxQtrCount: 16,
    trackSummary:
      "Ters renk (siyah zemin/beyaz çizgi) bölgesi + kesik çizgi boşluğu + keskin virajlar! Metal/Coreless motor ve QTR-16A serbest.",
  },
  {
    id: "sumo",
    name: "Mini Sumo (Dohyo)",
    badge: "10×10 cm • 500g",
    maxLengthMm: 100,
    maxWidthMm: 100,
    maxWeightG: 500,
    allowWirelessBoard: false,
    requirePlasticTtMotor: false,
    maxWheelDiameterMm: 55,
    maxQtrCount: 0,
    trackSummary:
      "77 cm çaplı siyah Dohyo + beyaz kenar çizgisi. Robot max 100×100 mm küpe sığmalı ve max 500g olmalı!",
  },
  {
    id: "maze",
    name: "Labirent Çözen (8×16)",
    badge: "Kodelig / MEB",
    maxLengthMm: 160,
    maxWidthMm: 160,
    maxWeightG: 650,
    allowWirelessBoard: false,
    requirePlasticTtMotor: false,
    maxWheelDiameterMm: 52,
    maxQtrCount: 0,
    trackSummary:
      "8×16 duvarlı labirent hücreleri. Duvar mesafe sensörü (VL53L0X / HC-SR04 / MZ80) ve max 160×160 mm şasi zorunludur.",
  },
];

export const BOARD_PRESETS: BoardPreset[] = [
  {
    id: "b-arduino",
    name: "Arduino Uno / Nano",
    hasWireless: false,
    clockMhz: 16,
    hasMicroStart: false,
    color: "#0284c7",
    desc: "16 MHz • Kablosuz modül yok — Tüm MEB/Kodelig kategorilerinde serbest.",
  },
  {
    id: "b-stm32",
    name: "STM32 / Teensy 4.0",
    hasWireless: false,
    clockMhz: 168,
    hasMicroStart: true,
    color: "#6366f1",
    desc: "168+ MHz • Hızlı PID & Labirent algoritmaları için profesyonel kart.",
  },
  {
    id: "b-esp32",
    name: "ESP32 (Wi-Fi + BT)",
    hasWireless: true,
    clockMhz: 240,
    hasMicroStart: false,
    color: "#e11d48",
    desc: "Dikkat: Dahili Wi-Fi/Bluetooth nedeniyle MEB/Kodelig pistlerinde YASAK!",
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
    isPlasticGear: true,
    color: "#eab308",
    desc: "Temel Çizgi İzleyen şartnamesinde ZORUNLU plastik dişlili motor.",
  },
  {
    id: "m-n20-600",
    name: "N20 Metal Redüktörlü",
    rpm: 600,
    voltage: "6–12V",
    torqueLevel: "Yüksek",
    visualType: "n20",
    isPlasticGear: false,
    color: "#94a3b8",
    desc: "Labirent ve İleri Çizgi için ideal (Temel Çizgi'de yasak!).",
  },
  {
    id: "m-n20-1500",
    name: "N20 Hızlı Yarış Motoru",
    rpm: 1500,
    voltage: "12V",
    torqueLevel: "Orta",
    visualType: "n20",
    isPlasticGear: false,
    color: "#38bdf8",
    desc: "İleri Çizgi İzleyen için yüksek devir metal dişli.",
  },
  {
    id: "m-25d-sumo",
    name: "JSumo / Pololu 25D",
    rpm: 500,
    voltage: "12V",
    torqueLevel: "Çok Yüksek",
    visualType: "25d",
    isPlasticGear: false,
    color: "#f97316",
    desc: "Mini Sumo'da yüksek itme torku sağlar.",
  },
  {
    id: "m-coreless",
    name: "Pro Coreless 2400 RPM",
    rpm: 2400,
    voltage: "11.1V",
    torqueLevel: "Düşük",
    visualType: "coreless",
    isPlasticGear: false,
    color: "#a855f7",
    desc: "Sadece İleri/Hızlı Çizgi İzleyen içindir.",
  },
];

export const WHEEL_PRESETS: WheelPreset[] = [
  {
    id: "w-32",
    name: "32mm Silikon Yarış",
    diameterMm: 32,
    widthMm: 15,
    grip: "Yüksek",
    visualType: "silicone",
    color: "#38bdf8",
  },
  {
    id: "w-42",
    name: "42mm Sünger Çizgi Tekeri",
    diameterMm: 42,
    widthMm: 18,
    grip: "Yüksek",
    visualType: "foam",
    color: "#cbd5e1",
  },
  {
    id: "w-52",
    name: "52mm Sumo Kauçuk Teker",
    diameterMm: 52,
    widthMm: 24,
    grip: "Maksimum",
    visualType: "sumo",
    color: "#f97316",
  },
  {
    id: "w-65",
    name: "65mm Klasik TT Teker",
    diameterMm: 65,
    widthMm: 26,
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
    desc: "Temel Çizgi'de izin verilen maksimum 8'li sensör.",
  },
  {
    id: "qtr16",
    name: "QTR-16A (16'lı Pro)",
    categories: ["line_basic", "line_pro"],
    resolutionScore: 98,
    visualType: "qtr16",
    desc: "Sadece İleri Çizgi'de serbest (Temel'de YASAK!).",
  },
  {
    id: "mz80",
    name: "MZ80 Kızılötesi",
    categories: ["sumo", "maze"],
    resolutionScore: 78,
    visualType: "mz80",
    desc: "80 cm menzilli klasik siyah/turuncu yarışma sensörü.",
  },
  {
    id: "hcsr04",
    name: "HC-SR04 Ultrasonik",
    categories: ["maze"],
    resolutionScore: 84,
    visualType: "hcsr04",
    desc: "Labirent duvarlarını cm hassasiyetinde ölçer.",
  },
  {
    id: "vl53",
    name: "VL53L0X ToF Lazer",
    categories: ["sumo", "maze"],
    resolutionScore: 96,
    visualType: "vl53",
    desc: "2m menzilli milisaniye tepkili lazer sensör.",
  },
];

export interface RobotTwinConfig {
  category: RobotCategory;
  boardId: string;
  motorId: string;
  wheelId: string;
  lengthMm: number;
  widthMm: number;
  weightG: number;
  batteryCells: 2 | 3 | 4;
  sensorId: string;
  usePid: boolean;
  kp: number;
  kd: number;
}

export function checkRulebookCompliance(cfg: RobotTwinConfig): string[] {
  const rule =
    CATEGORY_RULEBOOKS.find((r) => r.id === cfg.category) ??
    CATEGORY_RULEBOOKS[0];
  const board =
    BOARD_PRESETS.find((b) => b.id === cfg.boardId) ?? BOARD_PRESETS[0];
  const motor =
    MOTOR_PRESETS.find((m) => m.id === cfg.motorId) ?? MOTOR_PRESETS[0];
  const wheel =
    WHEEL_PRESETS.find((w) => w.id === cfg.wheelId) ?? WHEEL_PRESETS[0];
  const sensor =
    SENSOR_PRESETS.find((s) => s.id === cfg.sensorId) ?? SENSOR_PRESETS[0];

  const violations: string[] = [];

  if (!rule.allowWirelessBoard && board.hasWireless) {
    violations.push(
      `Kart İhlali: "${board.name}" üzerinde Wi-Fi/Bluetooth bulunduğu için bu kategoride YASAK!`
    );
  }
  if (rule.requirePlasticTtMotor && !motor.isPlasticGear) {
    violations.push(
      `Motor İhlali: ${rule.name} şartnamesinde sadece plastik dişlili Sarı TT Motor zorunludur!`
    );
  }
  if (cfg.weightG > rule.maxWeightG) {
    violations.push(
      `Ağırlık İhlali: ${cfg.weightG}g > ${rule.maxWeightG}g üst sınırı aşıldı!`
    );
  }
  if (cfg.lengthMm > rule.maxLengthMm || cfg.widthMm > rule.maxWidthMm) {
    violations.push(
      `Boyut İhlali: ${cfg.lengthMm}×${cfg.widthMm}mm, maksimum ${rule.maxLengthMm}×${rule.maxWidthMm}mm kutusuna sığmıyor!`
    );
  }
  if (wheel.diameterMm > rule.maxWheelDiameterMm) {
    violations.push(
      `Tekerlek İhlali: ${wheel.diameterMm}mm çap, max ${rule.maxWheelDiameterMm}mm sınırını aşıyor!`
    );
  }
  if (cfg.category === "line_basic" && sensor.id === "qtr16") {
    violations.push(
      "Sensör İhlali: Temel Çizgi İzleyen'de maksimum 8'li sensör kullanılabilir (QTR-16A yasak)!"
    );
  }

  return violations;
}

export interface RobotSimResult {
  violations: string[];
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
  const violations = checkRulebookCompliance(cfg);
  const motor =
    MOTOR_PRESETS.find((m) => m.id === cfg.motorId) ?? MOTOR_PRESETS[0];
  const wheel =
    WHEEL_PRESETS.find((w) => w.id === cfg.wheelId) ?? WHEEL_PRESETS[0];
  const sensor =
    SENSOR_PRESETS.find((s) => s.id === cfg.sensorId) ?? SENSOR_PRESETS[0];
  const board =
    BOARD_PRESETS.find((b) => b.id === cfg.boardId) ?? BOARD_PRESETS[0];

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

  if (violations.length > 0) {
    return {
      violations,
      linearSpeedMs,
      pushForceN,
      stabilityPct: 0,
      lapTimeSec: 0,
      passedTrack: false,
      failurePoint: "Hakem Masası: Şartname İhlali (Diskalifiye)",
      diagnosis: violations[0],
      tuningTips: violations.slice(1).length > 0
        ? violations.slice(1)
        : ["Şartname kurallarına uymayan parçayı değiştirip tekrar dene."],
    };
  }

  if (cfg.category === "line_basic" || cfg.category === "line_pro") {
    const reqSpeed = cfg.category === "line_pro" ? 1.3 : 0.45;
    const speedStress = Math.max(0, (linearSpeedMs - 1.55) * 22);
    const boardBonus = board.clockMhz >= 100 ? 6 : 0;
    const pidScore = cfg.usePid
      ? Math.max(
          0,
          100 -
            Math.abs(cfg.kp - 1.8) * 12 -
            Math.abs(cfg.kd - Math.max(1.2, linearSpeedMs * 1.1)) * 14
        )
      : 46;

    const stabilityPct = Math.max(
      14,
      Math.min(
        99,
        Math.round(
          sensor.resolutionScore * 0.44 +
            pidScore * 0.56 +
            boardBonus -
            speedStress * 0.6
        )
      )
    );

    const tooSlowForPro =
      cfg.category === "line_pro" && linearSpeedMs < reqSpeed;
    const passedTrack = stabilityPct >= 68 && !tooSlowForPro;
    const trackLen = cfg.category === "line_pro" ? 22.0 : 12.0;
    const lapTimeSec = Number(
      (
        trackLen / Math.max(0.35, linearSpeedMs * 0.82) +
        (100 - stabilityPct) * 0.07
      ).toFixed(2)
    );

    const tips: string[] = [];
    let failurePoint: string | null = null;
    let diagnosis = `Robotun şartnameyi geçti! ${linearSpeedMs} m/s hızla ${trackLen}m pisti ${lapTimeSec} sn'de, %${stabilityPct} kararlılıkla bitirdi.`;

    if (tooSlowForPro) {
      failurePoint = "Süre Barajı (Çok Yavaş!)";
      diagnosis = `İleri Çizgi İzleyen etabı için ${linearSpeedMs} m/s hız yetersiz (hedef ≥ 1.3 m/s).`;
      tips.push("1500+ RPM metal motor veya 3S/4S LiPo pil seç.");
    } else if (!passedTrack) {
      failurePoint = !cfg.usePid
        ? "S-Viraj Yalpalama"
        : "Ters Renk / Keskin Viraj Savrulması";
      diagnosis = !cfg.usePid
        ? "PID kapalı olduğu için robot çizgide salınım yapıp pistten çıktı."
        : `${linearSpeedMs} m/s hızda sensör/Kd dengesi yetmedi ve robot virajdan savruldu!`;
      tips.push("Kd (Viraj Freni) değerini yükselt veya QTR-8A/16A kullan.");
    } else {
      tips.push("Şartnameye %100 uygun ve yarışma için çok dengeli bir robot!");
    }

    return {
      violations: [],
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
    const weightScore = Math.min(100, (cfg.weightG / 500) * 100);
    const stabilityPct = Math.max(
      20,
      Math.min(
        98,
        Math.round(
          weightScore * 0.4 +
            Math.min(100, pushForceN * 12) * 0.4 +
            sensor.resolutionScore * 0.2
        )
      )
    );
    const passedTrack = stabilityPct >= 65;
    return {
      violations: [],
      linearSpeedMs,
      pushForceN,
      stabilityPct,
      lapTimeSec: 0,
      passedTrack,
      failurePoint: passedTrack ? null : "İtme Gücü Yetersiz (Dohyo Dışı!)",
      diagnosis: passedTrack
        ? `Mini Sumo robotun 10×10 cm ölçüm kutusundan geçti! ${pushForceN} N itme kuvvetiyle rakibi dohyodan itti.`
        : `Rakip robot daha ağır/torklu olduğu için robotun beyaz Tawara çizgisinden dışarı itildi.`,
      tuningTips: passedTrack
        ? ["Harika Sumo kurulumu!"]
        : ["JSumo 25D motor + 52mm Sumo Teker + 490g ağırlık dene."],
    };
  }

  // Maze
  const boardBonus = board.clockMhz >= 100 ? 8 : 0;
  const stabilityPct = Math.max(
    25,
    Math.min(
      98,
      Math.round(
        sensor.resolutionScore * 0.65 +
          boardBonus +
          (linearSpeedMs <= 1.7 ? 26 : 12)
      )
    )
  );
  const passedTrack = stabilityPct >= 68;
  const lapTimeSec = Number(
    (16.0 / Math.max(0.4, Math.min(1.7, linearSpeedMs * 0.75))).toFixed(2)
  );

  return {
    violations: [],
    linearSpeedMs,
    pushForceN,
    stabilityPct,
    lapTimeSec,
    passedTrack,
    failurePoint: passedTrack ? null : "Labirent Duvar Çarpışması",
    diagnosis: passedTrack
      ? `8×16 labirenti ${lapTimeSec} saniyede duvarlara çarpmadan %${stabilityPct} başarıyla çözdü!`
      : `Hız (${linearSpeedMs} m/s) ve sensör tepkisi dar hücre dönüşünde duvara sürtmeye yol açtı.`,
    tuningTips: passedTrack
      ? ["STM32 + VL53L0X ToF Lazer ile en hızlı Flood-Fill çözümünü alırsın."]
      : ["600 RPM N20 motor + VL53L0X / HC-SR04 sensör kombinasyonunu dene."],
  };
}

export function buildMebRobotCode(cfg: RobotTwinConfig): {
  filename: string;
  code: string;
} {
  const board =
    BOARD_PRESETS.find((b) => b.id === cfg.boardId) ?? BOARD_PRESETS[0];
  const motor =
    MOTOR_PRESETS.find((m) => m.id === cfg.motorId) ?? MOTOR_PRESETS[0];
  const sensor =
    SENSOR_PRESETS.find((s) => s.id === cfg.sensorId) ?? SENSOR_PRESETS[0];

  if (cfg.category === "line_basic" || cfg.category === "line_pro") {
    const numSensors =
      sensor.id === "qtr16" ? 16 : sensor.id === "qtr8" ? 8 : 3;
    const basePwm = cfg.category === "line_pro" ? 210 : 155;
    const filename =
      cfg.category === "line_pro"
        ? "meb_ileri_cizgi_pid.ino"
        : "meb_temel_cizgi.ino";

    const code = `// ==========================================================
// robotikkodla.com — MEB / Kodelig Cizgi Izleyen Kodu (.ino)
// Kart: ${board.name} | Motor: ${motor.name}
// Sensor: ${sensor.name} (${numSensors} Goz) | Pil: ${cfg.batteryCells}S LiPo
// ==========================================================
const int NUM_SENSORS = ${numSensors};
const int BASE_SPEED = ${basePwm};   // Temel hiz (0 - 255)
const float KP = ${cfg.usePid ? cfg.kp.toFixed(1) : "0.0"};         // Oransal katsayi
const float KD = ${cfg.usePid ? cfg.kd.toFixed(1) : "0.0"};         // Turev (viraj freni)

const int SOL_PWM = 5, SOL_DIR = 4;
const int SAG_PWM = 6, SAG_DIR = 7;

int lastError = 0;

void setup() {
  pinMode(SOL_PWM, OUTPUT); pinMode(SOL_DIR, OUTPUT);
  pinMode(SAG_PWM, OUTPUT); pinMode(SAG_DIR, OUTPUT);
  Serial.begin(9600);
}

void motorSur(int sol, int sag) {
  sol = constrain(sol, -255, 255);
  sag = constrain(sag, -255, 255);
  digitalWrite(SOL_DIR, sol >= 0 ? HIGH : LOW);
  digitalWrite(SAG_DIR, sag >= 0 ? HIGH : LOW);
  analogWrite(SOL_PWM, abs(sol));
  analogWrite(SAG_PWM, abs(sag));
}

int cizgiHatasiOku() {
  // ${numSensors} adet QTR sensorden agirlikli ortalama pozisyon okur
  long toplam = 0; int aktif = 0;
  for (int i = 0; i < NUM_SENSORS; i++) {
    int val = analogRead(A0 + (i % 6)) > 500 ? 1 : 0;
    toplam += val * (i * 100);
    aktif += val;
  }
  if (aktif == 0) return lastError;
  int merkez = ((NUM_SENSORS - 1) * 100) / 2;
  return (toplam / aktif) - merkez;
}

void loop() {
  int error = cizgiHatasiOku();
  ${
    cfg.usePid
      ? `float duzeltme = (KP * error) + (KD * (error - lastError));\n  lastError = error;\n  motorSur(BASE_SPEED + duzeltme, BASE_SPEED - duzeltme);`
      : `if (error > 50) motorSur(BASE_SPEED, 40);\n  else if (error < -50) motorSur(40, BASE_SPEED);\n  else motorSur(BASE_SPEED, BASE_SPEED);`
  }
}
`;
    return { filename, code };
  }

  if (cfg.category === "sumo") {
    return {
      filename: "meb_mini_sumo.ino",
      code: `// ==========================================================
// robotikkodla.com — MEB Mini Sumo Kodu (.ino)
// Kart: ${board.name} | Motor: ${motor.name} | Sensor: ${sensor.name}
// ==========================================================
const int START_MODUL_PIN = 2; // Hakem MicroStart Modulu
const int RAKIP_SENSOR_PIN = 3;
const int CIZGI_SOL = A0, CIZGI_SAG = A1; // Beyaz Tawara algilama
const int SOL_PWM = 5, SAG_PWM = 6;

void setup() {
  pinMode(START_MODUL_PIN, INPUT);
  pinMode(RAKIP_SENSOR_PIN, INPUT);
  pinMode(SOL_PWM, OUTPUT); pinMode(SAG_PWM, OUTPUT);
  // Hakem baslatana kadar bekle:
  while (digitalRead(START_MODUL_PIN) == LOW) { delay(5); }
}

void motorSur(int sol, int sag) {
  analogWrite(SOL_PWM, constrain(sol, 0, 255));
  analogWrite(SAG_PWM, constrain(sag, 0, 255));
}

void loop() {
  if (analogRead(CIZGI_SOL) < 250 || analogRead(CIZGI_SAG) < 250) {
    // Beyaz kenar cizgisi! Geri cekil ve don
    motorSur(0, 0); delay(80);
    motorSur(180, 0); delay(240);
    return;
  }
  if (digitalRead(RAKIP_SENSOR_PIN) == HIGH) {
    motorSur(255, 255); // Rakip goruldu: Tam guc it!
  } else {
    motorSur(140, 40);  // Etrafta rakip ara
  }
}
`,
    };
  }

  // Maze
  return {
    filename: "kodelig_labirent_cozen.ino",
    code: `// ==========================================================
// robotikkodla.com — Kodelig / MEB Labirent Cozen Kodu (.ino)
// Kart: ${board.name} | Motor: ${motor.name} | Sensor: ${sensor.name}
// ==========================================================
const int TRIG_ON = 9, ECHO_ON = 10;
const int TRIG_SAG = 11, ECHO_SAG = 12;
const int SOL_PWM = 5, SAG_PWM = 6;
const int DUVAR_ESIK_CM = 14;

long mesafeOku(int trig, int echo) {
  digitalWrite(trig, LOW); delayMicroseconds(2);
  digitalWrite(trig, HIGH); delayMicroseconds(10);
  digitalWrite(trig, LOW);
  long d = pulseIn(echo, HIGH, 15000);
  return d == 0 ? 200 : (d * 0.034) / 2;
}

void setup() {
  pinMode(TRIG_ON, OUTPUT); pinMode(ECHO_ON, INPUT);
  pinMode(TRIG_SAG, OUTPUT); pinMode(ECHO_SAG, INPUT);
  pinMode(SOL_PWM, OUTPUT); pinMode(SAG_PWM, OUTPUT);
}

void loop() {
  long onMesafe = mesafeOku(TRIG_ON, ECHO_ON);
  long sagMesafe = mesafeOku(TRIG_SAG, ECHO_SAG);

  // Sag El Kurali (Right-Hand Rule) ile labirent cozumu:
  if (sagMesafe > DUVAR_ESIK_CM) {
    analogWrite(SOL_PWM, 160); analogWrite(SAG_PWM, 50);  // Saga don
  } else if (onMesafe > DUVAR_ESIK_CM) {
    analogWrite(SOL_PWM, 170); analogWrite(SAG_PWM, 170); // Ileri git
  } else {
    analogWrite(SOL_PWM, 50);  analogWrite(SAG_PWM, 160); // Sola don
  }
  delay(30);
}
`,
  };
}
