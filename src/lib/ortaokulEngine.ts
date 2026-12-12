// Deterministic 37-Week MEB Ortaokul Lab Engine (Sensör, Mantık Devreleri, Hata Avcısı)

export const ORTAOKUL_TOTAL_WEEKS = 37;

export type SensorType = "distance" | "light" | "temp";
export type GateType = "AND" | "OR" | "XOR" | "NAND" | "NOR";

export interface SensorMission {
  id: string;
  week: number;
  sensor: SensorType;
  title: string;
  goal: string;
  threshold: number;
  compare: "lte" | "gte";
  initialVal: number;
  hint: string;
}

export interface LogicMission {
  id: string;
  week: number;
  title: string;
  goal: string;
  targetGate: GateType;
  requiredA?: boolean;
  requiredB?: boolean;
  hint: string;
}

export interface DebugChallenge {
  id: string;
  week: number;
  lang: "Arduino C++" | "MicroPython" | "Elektronik Devre";
  title: string;
  prompt: string;
  lines: string[];
  bugLine: number;
  fix: string;
  explain: string;
}

export interface RobotMission {
  id: string;
  week: number;
  title: string;
  gridSize: number;
  start: { x: number; y: number };
  goal: { x: number; y: number };
  obstacles: { x: number; y: number }[];
  hint: string;
}

export interface ElectronicsMission {
  id: string;
  week: number;
  title: string;
  voltage: number; // 3.3, 5, or 9
  ledForwardV: number; // e.g. 2.0
  minMa: number;
  maxMa: number;
  goal: string;
  hint: string;
}

export interface AlgoMission {
  id: string;
  week: number;
  title: string;
  code: string[];
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getOrtaokulTier(week: number): {
  tier: number;
  label: string;
  color: string;
} {
  const tier = Math.min(12, Math.max(1, Math.round(((week - 1) / (ORTAOKUL_TOTAL_WEEKS - 1)) * 11) + 1));
  if (tier <= 4) return { tier, label: `Seviye ${tier} • Kolay`, color: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30" };
  if (tier <= 8) return { tier, label: `Seviye ${tier} • Orta`, color: "bg-amber-500/20 text-amber-300 border-amber-400/30" };
  return { tier, label: `Seviye ${tier} • İleri`, color: "bg-rose-500/20 text-rose-300 border-rose-400/30" };
}

const DEBUG_BANK: Omit<DebugChallenge, "id" | "week">[] = [
  {
    lang: "Arduino C++",
    title: "LED Hiç Yanmıyor",
    prompt: "Hangi satırda pin çıkışı yanlış tanımlanmış?",
    lines: ["int ledPin = 13;", "void setup() {", "  pinMode(ledPin, INPUT);", "}", "void loop() {", "  digitalWrite(ledPin, HIGH);", "}"],
    bugLine: 2,
    fix: "pinMode(ledPin, OUTPUT);",
    explain: "LED'e sinyal göndermek için pin `INPUT` değil `OUTPUT` yapılmalıdır.",
  },
  {
    lang: "MicroPython",
    title: "Engelde Robot Durmuyor",
    prompt: "Mesafe 15 cm altındayken robotun DURMASI gerekiyor. Hatalı satırı seç!",
    lines: ["mesafe = sensor.oku()", "if mesafe > 15:", "    motor.dur()", "else:", "    motor.ileri()"],
    bugLine: 1,
    fix: "if mesafe < 15:",
    explain: "Koşul operatörü ters yazılmış: `>` yerine `<` kullanılmalıdır.",
  },
  {
    lang: "Arduino C++",
    title: "Sıcaklık Alarmı Çalmıyor",
    prompt: "Sıcaklık 35°C, eşik 30°C. Hangi satırda mantık hatası var?",
    lines: ["int sicaklik = 35;", "int esik = 30;", "if (sicaklik == esik) {", "  tone(8, 1000);", "}"],
    bugLine: 2,
    fix: "if (sicaklik >= esik) {",
    explain: "`==` sadece tam 30'da çalışır; 35'te alarm için `>=` gerekir.",
  },
  {
    lang: "Elektronik Devre",
    title: "Güç Bağlantısı Hatası",
    prompt: "Aşağıdaki adımlardan hangisi karta zarar verir?",
    lines: ["1. LED anot bacağı 220Ω dirençle Pin 9'a bağlandı.", "2. LED katot bacağı GND hattına bağlandı.", "3. 9V pil doğrudan 3.3V pinine bağlandı.", "4. Yüklemeden önce doğru kart ve port seçildi."],
    bugLine: 2,
    fix: "9V pil yalnızca VIN pinine veya DC jakına bağlanmalıdır.",
    explain: "3.3V pini yüksek voltajı kaldırmaz; kartı yakabilir!",
  },
  {
    lang: "Arduino C++",
    title: "Noktalı Virgül Eksik",
    prompt: "Derleme hatası veren satırı bul!",
    lines: ["int buzzer = 8;", "void setup() {", "  pinMode(buzzer, OUTPUT)", "}", "void loop() {", "  digitalWrite(buzzer, HIGH);", "}"],
    bugLine: 2,
    fix: "pinMode(buzzer, OUTPUT);",
    explain: "C++ dilinde her komut satırı noktalı virgül (`;`) ile biter.",
  },
  {
    lang: "MicroPython",
    title: "Yanlış Döngü Sayısı",
    prompt: "LED'in 5 kez yanıp sönmesi isteniyor. Hatalı satır hangisi?",
    lines: ["for i in range(4):", "    led.on()", "    sleep(0.5)", "    led.off()", "    sleep(0.5)"],
    bugLine: 0,
    fix: "for i in range(5):",
    explain: "`range(4)` 0,1,2,3 değerlerini üretir (4 kez). 5 kez için `range(5)` gerekir.",
  },
  {
    lang: "Arduino C++",
    title: "Döngüde Değişken Sıfırlanıyor",
    prompt: "Sayaç hep 1 olarak kalıyor. Hatalı satırı seç!",
    lines: ["void loop() {", "  int sayac = 0;", "  sayac = sayac + 1;", "  Serial.println(sayac);", "  delay(1000);", "}"],
    bugLine: 1,
    fix: "int sayac = 0; // setup() dışına (global) taşınmalı",
    explain: "`sayac` her `loop()` turunda yeniden 0 olarak oluşturulduğu için hiç artmaz.",
  },
  {
    lang: "Elektronik Devre",
    title: "Dirençsiz LED",
    prompt: "Hangi bağlantı LED'in aşırı akımdan yanmasına neden olur?",
    lines: ["1. Breadboard güç rayları (+ ve -) kontrol edildi.", "2. LED doğrudan 5V ve GND arasına bağlandı.", "3. Ultrasonik sensör Echo pini D6'ya bağlandı.", "4. Ortak GND hattı oluşturuldu."],
    bugLine: 1,
    fix: "LED'e seri olarak 220Ω – 330Ω direnç eklenmelidir.",
    explain: "Dirençsiz bağlanan LED fazla akım çeker ve kısa sürede bozulur.",
  },
  {
    lang: "MicroPython",
    title: "Atama ve Karşılaştırma Hatası",
    prompt: "Koşul satırında sözdizimi (SyntaxError) hatası var!",
    lines: ["buton = 1", "if buton = 1:", "    print('Basıldı')", "else:", "    print('Beklemede')"],
    bugLine: 1,
    fix: "if buton == 1:",
    explain: "`=` atama yapar; eşitlik kontrolü için çift eşittir (`==`) kullanılır.",
  },
  {
    lang: "Arduino C++",
    title: "Servo Açısı Sınır Dışı",
    prompt: "Standart SG90 servo motor hangi satırda hatalı sürülüyor?",
    lines: ["#include <Servo.h>", "Servo motor;", "void setup() { motor.attach(9); }", "void loop() {", "  motor.write(250);", "}"],
    bugLine: 4,
    fix: "motor.write(180); // veya 0–180 arası bir açı",
    explain: "Standart servo motorlar yalnızca **0° ile 180°** arasında çalışır.",
  },
];

const ALGO_BANK: Omit<AlgoMission, "id" | "week">[] = [
  {
    title: "For Döngüsü Çıktısı",
    code: ["int toplam = 0;", "for (int i = 1; i <= 4; i++) {", "  toplam += i;", "}"],
    prompt: "Döngü bittiğinde `toplam` kaç olur?",
    options: ["6", "10", "12", "15"],
    answer: "10",
    explain: "1 + 2 + 3 + 4 = 10.",
  },
  {
    title: "While Kaç Kez Çalışır?",
    code: ["x = 1", "while x < 16:", "    x = x * 2"],
    prompt: "Döngü toplam kaç kez döner?",
    options: ["3", "4", "5", "6"],
    answer: "4",
    explain: "x değerleri: 1 → 2 → 4 → 8 → 16 (4 adım).",
  },
  {
    title: "Dizi (Array) İndeksi",
    code: ["int notlar[] = {70, 85, 90, 100};", "Serial.print(notlar[2]);"],
    prompt: "Ekrana hangi sayı yazılır?",
    options: ["70", "85", "90", "100"],
    answer: "90",
    explain: "Dizilerde indeks 0'dan başlar: [0]=70, [1]=85, [2]=90.",
  },
  {
    title: "Mod (%) Operatörü",
    code: ["sayi = 17", "kalan = sayi % 5"],
    prompt: "`kalan` değişkeninin değeri nedir?",
    options: ["1", "2", "3", "4"],
    answer: "2",
    explain: "17'nin 5'e bölümünden kalan 2'dir.",
  },
  {
    title: "Fonksiyon Çağrısı",
    code: ["def kare(n):", "    return n * n", "print(kare(3) + kare(2))"],
    prompt: "Ekran çıktısı nedir?",
    options: ["10", "13", "15", "25"],
    answer: "13",
    explain: "3² + 2² = 9 + 4 = 13.",
  },
  {
    title: "İç İçe Koşul",
    code: ["int a = 8, b = 12;", "if (a > 5) {", "  if (b < 10) Serial.print(\"A\");", "  else Serial.print(\"B\");", "}"],
    prompt: "Ekrana hangi harf yazılır?",
    options: ["A", "B", "Hiçbiri", "AB"],
    answer: "B",
    explain: "a>5 doğru; b<10 yanlış olduğu için `else` bloğu (`B`) çalışır.",
  },
];

export function generateOrtaokulWeek(week: number): {
  sensors: SensorMission[];
  logics: LogicMission[];
  debugs: DebugChallenge[];
  robots: RobotMission[];
  electronics: ElectronicsMission[];
  algos: AlgoMission[];
} {
  const rng = createRng(55000 + week * 211);
  const distThresh = 12 + Math.floor(rng() * 35); // 12..46 cm
  const lightThresh = 150 + Math.floor(rng() * 500); // 150..650 lux
  const tempThresh = 24 + Math.floor(rng() * 16); // 24..39 C

  const sensors: SensorMission[] = [
    {
      id: `s-${week}-1`,
      week,
      sensor: "distance",
      title: `${week}. Hafta • Park Sensörü`,
      goal: `Engeli ${distThresh} cm veya altına yaklaştırarak alarm LED'ini yak!`,
      threshold: distThresh,
      compare: "lte",
      initialVal: Math.min(95, distThresh + 32),
      hint: `Kaydırıcıyı ${distThresh} cm veya daha küçük bir değere çek.`,
    },
    {
      id: `s-${week}-2`,
      week,
      sensor: "light",
      title: `${week}. Hafta • Gece Lambası`,
      goal: `Ortam ışığını ${lightThresh} lux altına düşürerek sokak lambasını aç!`,
      threshold: lightThresh,
      compare: "lte",
      initialVal: Math.min(950, lightThresh + 260),
      hint: `LDR sensörü karanlıkta (${lightThresh} lux ve altı) ışığı yakar.`,
    },
    {
      id: `s-${week}-3`,
      week,
      sensor: "temp",
      title: `${week}. Hafta • Akıllı Sera Fanı`,
      goal: `Sıcaklığı ${tempThresh} °C üzerine çıkarıp soğutma fanını çalıştır!`,
      threshold: tempThresh,
      compare: "gte",
      initialVal: Math.max(12, tempThresh - 10),
      hint: `Sıcaklığı ${tempThresh} °C veya üstüne getirdiğinde fan hızla döner.`,
    },
  ];

  const gateSpecs: { gate: GateType; title: string; goal: string; hint: string }[] = [
    { gate: "AND", title: "İkili Güvenlik Kilidi", goal: "Sistem sadece A=1 VE B=1 iken aktif olsun.", hint: "Her iki girişin de 1 olmasını şart koşan kapı: AND." },
    { gate: "OR", title: "Çift Butonlu Zil", goal: "A veya B butonundan en az biri 1 olunca zil çalsın.", hint: "En az biri 1 ise çıkış 1 veren kapı: OR." },
    { gate: "XOR", title: "Merdiven Anahtarı", goal: "İki anahtar birbirinden farklı konumdayken (A≠B) lamba yansın.", hint: "Farklı girişlerde 1 üreten kapı: XOR." },
    { gate: "NAND", title: "Ters Güvenlik (Durdurma)", goal: "Sadece ikisi de 1 iken sistem dursun (0), diğerlerinde çalışsın (1).", hint: "AND kapısının tam tersi: NAND." },
    { gate: "NOR", title: "Sıfır Alarmı", goal: "Sadece A=0 VE B=0 iken çıkış 1 olsun.", hint: "OR kapısının tam tersi: NOR." },
  ];

  const startGate = (week - 1) % gateSpecs.length;
  const logics: LogicMission[] = [0, 1, 2].map((i) => {
    const g = gateSpecs[(startGate + i) % gateSpecs.length];
    return {
      id: `l-${week}-${i}`,
      week,
      title: `${week}. Hafta • ${g.title}`,
      goal: g.goal,
      targetGate: g.gate,
      hint: g.hint,
    };
  });

  const startDebug = (week - 1) * 2;
  const debugs: DebugChallenge[] = [0, 1, 2].map((i) => {
    const d = DEBUG_BANK[(startDebug + i) % DEBUG_BANK.length];
    return { ...d, id: `d-${week}-${i}`, week };
  });

  const robots: RobotMission[] = [
    {
      id: `r-${week}-0`,
      week,
      title: `${week}. Hafta • Engelsiz Rota`,
      gridSize: 4,
      start: { x: 0, y: 3 },
      goal: { x: 3, y: 3 },
      obstacles: [{ x: 1, y: 2 }, { x: 2, y: 1 }],
      hint: "Robot başlangıçta SAĞA bakıyor. 'İleri' ile yıldıza doğrudan ulaş!",
    },
    {
      id: `r-${week}-1`,
      week,
      title: `${week}. Hafta • Köşe Dönüşü`,
      gridSize: 4,
      start: { x: 0, y: 3 },
      goal: { x: 2, y: 1 },
      obstacles: [{ x: 2, y: 3 }, { x: 1, y: 1 }],
      hint: "Önce sağa ilerle, sonra sola dönüp yukarı çık.",
    },
  ];

  const voltages = [3.3, 5, 9];
  const electronics: ElectronicsMission[] = [0, 1].map((i) => {
    const v = voltages[(week + i) % voltages.length];
    return {
      id: `e-${week}-${i}`,
      week,
      title: `${week}. Hafta • ${v}V LED Koruma`,
      voltage: v,
      ledForwardV: 2.0,
      minMa: 5,
      maxMa: 25,
      goal: `${v}V kaynakta LED akımını güvenli aralıkta (5–25 mA) tutacak direnci seç!`,
      hint: "Ohm Kanunu: I = (V - 2V) / R. Akım 25 mA üstüne çıkarsa LED yanar!",
    };
  });

  const algos: AlgoMission[] = [0, 1].map((i) => {
    const a = ALGO_BANK[(week + i) % ALGO_BANK.length];
    return { ...a, id: `a-${week}-${i}`, week };
  });

  return { sensors, logics, debugs, robots, electronics, algos };
}
