// Parça kütüphanesi: her bileşenin pinleri, boyutu, varsayılan özellikleri ve açıklaması.
// Tüm pin koordinatları 10 px ızgarasına oturur; böylece breadboard deliklerine ve
// Arduino başlıklarına birebir "takılabilir".

export type PartType =
  | "arduino"
  | "breadboard"
  | "resistor"
  | "led"
  | "rgb_led"
  | "button"
  | "slide_switch"
  | "potentiometer"
  | "battery_9v"
  | "ldr"
  | "temp_sensor"
  | "ultrasonic"
  | "buzzer"
  | "servo"
  | "dc_motor"
  | "lcd_i2c"
  | "multimeter";

export type PropValue = number | string | boolean;

export interface Part {
  id: string;
  type: PartType;
  name: string;
  x: number;
  y: number;
  rot: 0 | 90 | 180 | 270;
  props: Record<string, PropValue>;
}

export interface PinRef {
  c: string; // part id
  p: string; // pin id
}

export interface Wire {
  id: string;
  a: PinRef;
  b: PinRef;
  pts: { x: number; y: number }[];
  color: string;
}

export interface PinDef {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface PartDef {
  type: PartType;
  title: string;
  group: string;
  short: string;
  info: string;
  wiring: string;
  pins: PinDef[];
  pivot: { x: number; y: number };
  box: { x: number; y: number; w: number; h: number };
  defaults: Record<string, PropValue>;
  socket?: boolean; // diğer parçaların bacakları bu parçanın pinlerine takılabilir
}

export const GRID = 10;

// ---------- Arduino Uno R3 ----------
const ARD_TOP: [string, string, number][] = [
  ["GND", "GND", 110],
  ["D13", "13", 120],
  ["D12", "12", 130],
  ["D11", "~11", 140],
  ["D10", "~10", 150],
  ["D9", "~9", 160],
  ["D8", "8", 170],
  ["D7", "7", 190],
  ["D6", "~6", 200],
  ["D5", "~5", 210],
  ["D4", "4", 220],
  ["D3", "~3", 230],
  ["D2", "2", 240],
  ["D1", "TX→1", 250],
  ["D0", "RX←0", 260],
];
const ARD_BOTTOM: [string, string, number][] = [
  ["3V3", "3.3V", 120],
  ["5V", "5V", 130],
  ["GND_2", "GND", 140],
  ["GND_3", "GND", 150],
  ["VIN", "Vin", 160],
  ["A0", "A0", 180],
  ["A1", "A1", 190],
  ["A2", "A2", 200],
  ["A3", "A3", 210],
  ["A4", "A4/SDA", 220],
  ["A5", "A5/SCL", 230],
];

export const ARDUINO_PINS: PinDef[] = [
  ...ARD_TOP.map(([id, label, x]) => ({ id, label, x, y: 10 })),
  ...ARD_BOTTOM.map(([id, label, x]) => ({ id, label, x, y: 200 })),
];

export function arduinoPinId(n: number): string {
  return n < 14 ? `D${n}` : `A${n - 14}`;
}

// ---------- Breadboard (küçük, 30 sütun) ----------
export const BB_COLS = 30;
export const BB_ROWS: Record<string, number> = {
  tp: 10,
  tn: 20,
  a: 50,
  b: 60,
  c: 70,
  d: 80,
  e: 90,
  f: 120,
  g: 130,
  h: 140,
  i: 150,
  j: 160,
  bn: 190,
  bp: 200,
};
export const bbColX = (col: number) => 20 + (col - 1) * GRID;

const BREADBOARD_PINS: PinDef[] = (() => {
  const pins: PinDef[] = [];
  for (const [row, y] of Object.entries(BB_ROWS)) {
    for (let c = 1; c <= BB_COLS; c++) {
      const isRail = row.length === 2;
      const label = isRail
        ? `${row.endsWith("p") ? "+" : "−"} hattı (${row.startsWith("t") ? "üst" : "alt"})`
        : `${row}${c}`;
      pins.push({ id: `${row}${c}`, label, x: bbColX(c), y });
    }
  }
  return pins;
})();

/** Breadboard içindeki elektriksel olarak bağlı delik grupları */
export function breadboardGroups(): string[][] {
  const groups: string[][] = [];
  for (const rail of ["tp", "tn", "bn", "bp"]) {
    groups.push(Array.from({ length: BB_COLS }, (_, i) => `${rail}${i + 1}`));
  }
  for (let c = 1; c <= BB_COLS; c++) {
    groups.push(["a", "b", "c", "d", "e"].map((r) => `${r}${c}`));
    groups.push(["f", "g", "h", "i", "j"].map((r) => `${r}${c}`));
  }
  return groups;
}

export function breadboardGroupOf(pinId: string): string[] {
  const m = pinId.match(/^([a-z]+)(\d+)$/);
  if (!m) return [pinId];
  const [, row, colStr] = m;
  const col = Number(colStr);
  if (row.length === 2) return Array.from({ length: BB_COLS }, (_, i) => `${row}${i + 1}`);
  const rows = "abcde".includes(row) ? ["a", "b", "c", "d", "e"] : ["f", "g", "h", "i", "j"];
  return rows.map((r) => `${r}${col}`);
}

// ---------- Kütüphane ----------
export const PART_DEFS: Record<PartType, PartDef> = {
  arduino: {
    type: "arduino",
    title: "Arduino Uno R3",
    group: "Mikrodenetleyici",
    short: "Programlanabilir kart",
    info: "ATmega328P tabanlı mikrodenetleyici kartı. 14 dijital (6'sı PWM ~) ve 6 analog giriş pini vardır. Yazdığınız kod bu kartta çalışır; 13. pine bağlı dahili 'L' LED'i bulunur.",
    wiring: "Bileşenleri dijital pinlere (0–13), analog sensörleri A0–A5'e bağlayın. Ortak toprak için GND, besleme için 5V veya 3.3V kullanın.",
    pins: ARDUINO_PINS,
    pivot: { x: 150, y: 100 },
    box: { x: -14, y: 0, w: 314, h: 210 },
    defaults: {},
    socket: true,
  },
  breadboard: {
    type: "breadboard",
    title: "Breadboard Küçük",
    group: "Temel",
    short: "Lehimsiz devre tahtası",
    info: "Lehim yapmadan devre kurmayı sağlar. a–e ve f–j satırlarındaki her sütun kendi içinde bağlıdır; üst ve alt +/− hatları boydan boya bağlıdır. Ortadaki kanal iki yarıyı ayırır.",
    wiring: "Bileşen bacaklarını deliklere oturtun (otomatik takılır). Arduino'nun 5V ve GND pinlerini + ve − hatlarına bağlayarak tüm devreye güç dağıtın.",
    pins: BREADBOARD_PINS,
    pivot: { x: 160, y: 100 },
    box: { x: 0, y: 0, w: 330, h: 210 },
    defaults: {},
    socket: true,
  },
  resistor: {
    type: "resistor",
    title: "Direnç",
    group: "Temel",
    short: "Akımı sınırlar",
    info: "Devreden geçen akımı sınırlar. LED'leri korumak için (220 Ω), butonlarda pull-down (10 kΩ) ve gerilim bölücülerde kullanılır. Renk bantları değeri gösterir. Yönü yoktur.",
    wiring: "LED ile Arduino pini arasına seri bağlayın. Buton için pin ile GND arasına 10 kΩ bağlayın.",
    pins: [
      { id: "T1", label: "Uç 1", x: 0, y: 0 },
      { id: "T2", label: "Uç 2", x: 40, y: 0 },
    ],
    pivot: { x: 20, y: 0 },
    box: { x: -2, y: -8, w: 44, h: 16 },
    defaults: { ohms: 220 },
  },
  led: {
    type: "led",
    title: "LED",
    group: "Temel",
    short: "Işık yayan diyot",
    info: "Akım anottan (+, uzun/bükük bacak) katoda (−) aktığında ışık verir. Mutlaka seri bir dirençle kullanılmalıdır; aksi halde aşırı akımdan yanar. Yaklaşık 20 mA'de tam parlaklık verir.",
    wiring: "Anot (+) → direnç → Arduino dijital pini. Katot (−) → GND.",
    pins: [
      { id: "K", label: "Katot (−)", x: 0, y: 40 },
      { id: "A", label: "Anot (+)", x: 10, y: 40 },
    ],
    pivot: { x: 0, y: 20 },
    box: { x: -8, y: 2, w: 26, h: 40 },
    defaults: { color: "red" },
  },
  rgb_led: {
    type: "rgb_led",
    title: "RGB LED",
    group: "Temel",
    short: "3 renkli LED (ortak katot)",
    info: "Tek gövdede kırmızı, yeşil ve mavi LED bulunur. PWM ile her rengin parlaklığı ayarlanarak milyonlarca renk elde edilir. Ortak bacak katottur (−).",
    wiring: "Kırmızı, mavi, yeşil bacakları birer dirençle PWM pinlerine (~3, ~5, ~6, ~9, ~10, ~11), ortak katodu GND'ye bağlayın.",
    pins: [
      { id: "R", label: "Kırmızı", x: 0, y: 40 },
      { id: "K", label: "Katot (ortak −)", x: 10, y: 40 },
      { id: "B", label: "Mavi", x: 20, y: 40 },
      { id: "G", label: "Yeşil", x: 30, y: 40 },
    ],
    pivot: { x: 10, y: 20 },
    box: { x: -6, y: 2, w: 42, h: 40 },
    defaults: {},
  },
  button: {
    type: "button",
    title: "Basmalı Düğme",
    group: "Temel",
    short: "Dijital giriş",
    info: "Basıldığında iki yarısını birbirine bağlar. 1a–1b ve 2a–2b bacak çiftleri her zaman bağlıdır. Simülasyon sırasında üzerine tıklayıp basılı tutarak kullanın.",
    wiring: "Breadboard'un orta kanalına oturtun. Bir taraf 5V'a, diğer taraf hem dijital pine hem de 10 kΩ ile GND'ye (pull-down) bağlanır.",
    pins: [
      { id: "1a", label: "Uç 1a", x: 0, y: 0 },
      { id: "2a", label: "Uç 2a", x: 20, y: 0 },
      { id: "1b", label: "Uç 1b", x: 0, y: 30 },
      { id: "2b", label: "Uç 2b", x: 20, y: 30 },
    ],
    pivot: { x: 10, y: 10 },
    box: { x: -4, y: -4, w: 28, h: 38 },
    defaults: { pressed: false },
  },
  slide_switch: {
    type: "slide_switch",
    title: "Sürgülü Anahtar",
    group: "Temel",
    short: "İki konumlu anahtar",
    info: "Ortadaki ortak bacağı, sürgünün konumuna göre sol veya sağ bacağa bağlar. Simülasyonda üzerine tıklayarak konumunu değiştirin.",
    wiring: "Ortak bacağı (orta) devreye, yan bacakları seçmek istediğiniz iki hatta bağlayın.",
    pins: [
      { id: "T1", label: "Uç 1", x: 0, y: 30 },
      { id: "COM", label: "Ortak", x: 10, y: 30 },
      { id: "T2", label: "Uç 2", x: 20, y: 30 },
    ],
    pivot: { x: 10, y: 20 },
    box: { x: -8, y: 4, w: 36, h: 28 },
    defaults: { pos: 0 },
  },
  potentiometer: {
    type: "potentiometer",
    title: "Potansiyometre",
    group: "Temel",
    short: "Ayarlı direnç",
    info: "Döner ayarlı dirençtir. Uçlar 5V ve GND'ye bağlandığında orta bacak (silecek) 0–5V arası değişken gerilim verir; analogRead ile 0–1023 okunur.",
    wiring: "Uç 1 → GND, Uç 2 → 5V, orta bacak (silecek) → A0.",
    pins: [
      { id: "T1", label: "Uç 1", x: 0, y: 30 },
      { id: "W", label: "Silecek (orta)", x: 10, y: 30 },
      { id: "T2", label: "Uç 2", x: 20, y: 30 },
    ],
    pivot: { x: 10, y: 10 },
    box: { x: -8, y: -6, w: 36, h: 38 },
    defaults: { kohm: 10, pos: 0.5 },
  },
  battery_9v: {
    type: "battery_9v",
    title: "9V Pil",
    group: "Temel",
    short: "Harici güç kaynağı",
    info: "9 volt doğru akım sağlar. Motorlar veya Arduino'dan bağımsız devreler için kullanılır. Arduino ile birlikte kullanılacaksa GND'ler ortak bağlanmalıdır.",
    wiring: "+ ucu devrenin besleme hattına, − ucu toprak (GND) hattına.",
    pins: [
      { id: "NEG", label: "Negatif (−)", x: 0, y: 0 },
      { id: "POS", label: "Pozitif (+)", x: 20, y: 0 },
    ],
    pivot: { x: 10, y: 30 },
    box: { x: -10, y: -4, w: 40, h: 72 },
    defaults: {},
  },
  ldr: {
    type: "ldr",
    title: "Fotodirenç (LDR)",
    group: "Sensörler",
    short: "Işık sensörü",
    info: "Üzerine düşen ışık arttıkça direnci azalır (aydınlıkta ~500 Ω, karanlıkta ~200 kΩ). Sabit bir dirençle gerilim bölücü kurularak ışık seviyesi analogRead ile okunur.",
    wiring: "Bir ucu 5V'a, diğer ucu hem A0'a hem de 10 kΩ direnç üzerinden GND'ye.",
    pins: [
      { id: "T1", label: "Uç 1", x: 0, y: 30 },
      { id: "T2", label: "Uç 2", x: 10, y: 30 },
    ],
    pivot: { x: 0, y: 20 },
    box: { x: -8, y: -4, w: 26, h: 36 },
    defaults: { light: 0.5 },
  },
  temp_sensor: {
    type: "temp_sensor",
    title: "Sıcaklık Sensörü (TMP36)",
    group: "Sensörler",
    short: "Analog sıcaklık",
    info: "−40 °C ile +125 °C arası sıcaklığı ölçer. Çıkış gerilimi = (sıcaklık + 50) / 100 V. Düz yüzü size bakarken soldan sağa: Güç, Vout, GND.",
    wiring: "Güç → 5V, Vout → A0, GND → GND.",
    pins: [
      { id: "VCC", label: "Güç (+Vs)", x: 0, y: 30 },
      { id: "VOUT", label: "Vout", x: 10, y: 30 },
      { id: "GND", label: "GND", x: 20, y: 30 },
    ],
    pivot: { x: 10, y: 20 },
    box: { x: -6, y: 0, w: 32, h: 32 },
    defaults: { temp: 25 },
  },
  ultrasonic: {
    type: "ultrasonic",
    title: "Ultrasonik Mesafe Sensörü",
    group: "Sensörler",
    short: "HC-SR04 (2–400 cm)",
    info: "Ultrason dalgası gönderip yankının dönüş süresini ölçerek mesafeyi bulur. TRIG pinine 10 µs HIGH darbesi verilir, ECHO pininden pulseIn ile süre okunur. Mesafe (cm) ≈ süre × 0.01723.",
    wiring: "VCC → 5V, TRIG → dijital pin (örn. 7), ECHO → dijital pin (örn. 6), GND → GND.",
    pins: [
      { id: "VCC", label: "VCC", x: 0, y: 40 },
      { id: "TRIG", label: "TRIG", x: 10, y: 40 },
      { id: "ECHO", label: "ECHO", x: 20, y: 40 },
      { id: "GND", label: "GND", x: 30, y: 40 },
    ],
    pivot: { x: 10, y: 20 },
    box: { x: -25, y: 0, w: 80, h: 42 },
    defaults: { cm: 100 },
  },
  buzzer: {
    type: "buzzer",
    title: "Piezo",
    group: "Çıkış",
    short: "Ses çıkışı",
    info: "tone() ile gönderilen frekansta ses üretir (ör. 262 Hz = Do). Sabit HIGH sinyalde ses çıkarmaz, frekanslı sinyal gerekir.",
    wiring: "Pozitif (+) → dijital pin (örn. 8), Negatif (−) → GND.",
    pins: [
      { id: "NEG", label: "Negatif (−)", x: 0, y: 30 },
      { id: "POS", label: "Pozitif (+)", x: 10, y: 30 },
    ],
    pivot: { x: 0, y: 10 },
    box: { x: -12, y: -10, w: 34, h: 42 },
    defaults: {},
  },
  servo: {
    type: "servo",
    title: "Mikro Servo",
    group: "Çıkış",
    short: "0–180° konum motoru",
    info: "Verilen açıya (0–180°) dönüp orada kalan motordur. Servo kütüphanesi ile kontrol edilir; robot kollar, kapı ve direksiyon mekanizmalarında kullanılır.",
    wiring: "Kahverengi → GND, Kırmızı → 5V, Turuncu (sinyal) → PWM pini (örn. ~9).",
    pins: [
      { id: "GND", label: "Toprak (kahverengi)", x: 0, y: 60 },
      { id: "VCC", label: "Güç (kırmızı)", x: 10, y: 60 },
      { id: "SIG", label: "Sinyal (turuncu)", x: 20, y: 60 },
    ],
    pivot: { x: 10, y: 30 },
    box: { x: -22, y: -22, w: 64, h: 84 },
    defaults: {},
  },
  dc_motor: {
    type: "dc_motor",
    title: "DC Motor",
    group: "Çıkış",
    short: "Sürekli dönen motor",
    info: "Uçlarına gerilim uygulandığında döner; gerilim yönü dönüş yönünü, büyüklüğü hızı belirler. Gerçek devrelerde Arduino pininden doğrudan değil, transistör veya motor sürücü ile beslenmelidir.",
    wiring: "Uç 1 ve Uç 2'yi güç kaynağına (veya transistör/sürücü çıkışına) bağlayın.",
    pins: [
      { id: "T1", label: "Uç 1", x: 0, y: 40 },
      { id: "T2", label: "Uç 2", x: 20, y: 40 },
    ],
    pivot: { x: 10, y: 20 },
    box: { x: -8, y: -4, w: 36, h: 46 },
    defaults: {},
  },
  lcd_i2c: {
    type: "lcd_i2c",
    title: "LCD 16 x 2 (I2C)",
    group: "Çıkış",
    short: "2 satır metin ekranı",
    info: "16 karakter × 2 satır metin gösterir. I2C arayüzü sayesinde yalnızca 4 kablo ile bağlanır (adres 0x27). LiquidCrystal_I2C kütüphanesi ile kullanılır.",
    wiring: "GND → GND, VCC → 5V, SDA → A4, SCL → A5.",
    pins: [
      { id: "GND", label: "GND", x: 0, y: 0 },
      { id: "VCC", label: "VCC", x: 10, y: 0 },
      { id: "SDA", label: "SDA", x: 20, y: 0 },
      { id: "SCL", label: "SCL", x: 30, y: 0 },
    ],
    pivot: { x: 80, y: 40 },
    box: { x: -20, y: -6, w: 200, h: 88 },
    defaults: {},
  },
  multimeter: {
    type: "multimeter",
    title: "Multimetre",
    group: "Ölçüm",
    short: "Gerilim / akım ölçer",
    info: "Gerilim modunda iki nokta arasındaki gerilimi (paralel bağlanır), akım modunda devreden geçen akımı (seri bağlanır) ölçer.",
    wiring: "Gerilim: COM ve + uçlarını ölçülecek bileşenin iki ucuna. Akım: devreyi açıp multimetreyi araya seri bağlayın.",
    pins: [
      { id: "COM", label: "COM (−)", x: 0, y: 70 },
      { id: "POS", label: "V/A (+)", x: 20, y: 70 },
    ],
    pivot: { x: 10, y: 30 },
    box: { x: -22, y: -2, w: 64, h: 74 },
    defaults: { mode: "V" },
  },
};

export const PART_ORDER: PartType[] = [
  "arduino",
  "breadboard",
  "resistor",
  "led",
  "rgb_led",
  "button",
  "slide_switch",
  "potentiometer",
  "battery_9v",
  "ldr",
  "temp_sensor",
  "ultrasonic",
  "buzzer",
  "servo",
  "dc_motor",
  "lcd_i2c",
  "multimeter",
];

export const LED_COLORS: Record<string, { label: string; hex: string; vf: number }> = {
  red: { label: "Kırmızı", hex: "#ef4444", vf: 1.8 },
  orange: { label: "Turuncu", hex: "#f97316", vf: 2.0 },
  yellow: { label: "Sarı", hex: "#facc15", vf: 2.1 },
  green: { label: "Yeşil", hex: "#22c55e", vf: 2.2 },
  blue: { label: "Mavi", hex: "#3b82f6", vf: 3.0 },
  white: { label: "Beyaz", hex: "#f1f5f9", vf: 3.0 },
};

export function rotatePoint(x: number, y: number, cx: number, cy: number, rot: number): [number, number] {
  const dx = x - cx;
  const dy = y - cy;
  switch (rot) {
    case 90:
      return [cx - dy, cy + dx];
    case 180:
      return [cx - dx, cy - dy];
    case 270:
      return [cx + dy, cy - dx];
    default:
      return [x, y];
  }
}

const pinCache = new Map<PartType, Map<string, PinDef>>();
export function pinDef(type: PartType, pinId: string): PinDef | undefined {
  let m = pinCache.get(type);
  if (!m) {
    m = new Map(PART_DEFS[type].pins.map((p) => [p.id, p]));
    pinCache.set(type, m);
  }
  return m.get(pinId);
}

export function pinWorld(part: Part, pinId: string): { x: number; y: number } | null {
  const def = PART_DEFS[part.type];
  const p = pinDef(part.type, pinId);
  if (!p) return null;
  const [rx, ry] = rotatePoint(p.x, p.y, def.pivot.x, def.pivot.y, part.rot);
  return { x: part.x + rx, y: part.y + ry };
}

export function formatOhms(ohms: number): string {
  if (ohms >= 1e6) return `${+(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${+(ohms / 1e3).toFixed(2)} kΩ`;
  return `${+ohms.toFixed(2)} Ω`;
}

export function midiToHz(note: number): number {
  return 440 * Math.pow(2, (note - 69) / 12);
}
