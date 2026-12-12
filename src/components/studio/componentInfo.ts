import { CanvasComponent, CodeBlock, CompType, Wire } from "./types";

export interface ComponentInfo {
  title: string;
  whatItDoes: string;
  howToWire: string;
}

export const COMPONENT_INFO: Record<CompType, ComponentInfo> = {
  led: {
    title: "LED (Işık Yayan Diyot)",
    whatItDoes: "Elektrik akımı geçtiğinde ışık verir. Durum göstergesi ve trafik lambası projelerinde kullanılır.",
    howToWire: "Uzun bacak (Anot +) 220Ω direnç üzerinden dijital pine (örn. D13), kısa bacak (Katot -) GND'ye bağlanır.",
  },
  rgb_led: {
    title: "RGB LED",
    whatItDoes: "Tek gövdede Kırmızı, Yeşil ve Mavi renkleri karıştırarak binlerce renk üretir.",
    howToWire: "R, G, B bacakları PWM pinlerine (D11, D10, D9), ortak bacak (Katot) GND'ye bağlanır.",
  },
  resistor: {
    title: "Direnç (220Ω)",
    whatItDoes: "Devreden geçen akımı sınırlandırarak LED ve sensörlerin yanmasını önler.",
    howToWire: "Yönü yoktur. Genellikle LED'in Anot (+) bacağı ile Arduino dijital pini arasına seri bağlanır.",
  },
  potentiometer: {
    title: "Potansiyometre",
    whatItDoes: "Döndürüldükçe direncini değiştirerek 0–1023 arası analog sinyal üretir (ses/ışık/servo ayarı).",
    howToWire: "Yan bacaklar 5V ve GND'ye, orta bacak (Sinyal) analog pine (A0) bağlanır.",
  },
  button: {
    title: "Basmalı Buton",
    whatItDoes: "Basıldığında devreyi tamamlayarak Arduino'ya dijital giriş (HIGH/LOW) gönderir.",
    howToWire: "Bir bacağı 5V veya GND'ye, diğer bacağı dijital giriş pinine (örn. D2) bağlanır.",
  },
  buzzer: {
    title: "Piezo Buzzer (Hoparlör)",
    whatItDoes: "Elektrik sinyallerini farklı frekanslarda (Hz) ses ve bip uyarılarına dönüştürür.",
    howToWire: "Pozitif (+) bacağı dijital pine (örn. D8), negatif (-) bacağı GND'ye bağlanır.",
  },
  servo: {
    title: "Mikro Servo Motor (SG90)",
    whatItDoes: "0° ile 180° arasında hassas açısal hareket yapar. Robot kol ve direksiyon projelerinde kullanılır.",
    howToWire: "Kahverengi GND'ye, Kırmızı 5V'a, Turuncu (Sinyal) PWM pinine (örn. D9) bağlanır.",
  },
  ultrasonic: {
    title: "Ultrasonik Mesafe Sensörü (HC-SR04)",
    whatItDoes: "Ses dalgaları gönderip yansıma süresini ölçerek 2–400 cm arası mesafeyi bulur.",
    howToWire: "VCC→5V, GND→GND, TRIG→D8, ECHO→D7 pinlerine bağlanır.",
  },
  temp_sensor: {
    title: "Sıcaklık Sensörü (TMP36)",
    whatItDoes: "Ortam sıcaklığını (-40°C ile +125°C arası) analog voltaj olarak ölçer.",
    howToWire: "Sol bacak 5V'a, sağ bacak GND'ye, orta bacak (Vout) A1 pinine bağlanır.",
  },
  ldr: {
    title: "Fotoresistör (LDR)",
    whatItDoes: "Üzerine düşen ışık miktarına göre direnci değişir. Otomatik gece lambası yapımında kullanılır.",
    howToWire: "Bir ucu 5V'a, diğer ucu hem analog pine (A0) hem 10kΩ dirençle GND'ye bağlanır.",
  },
  breadboard: {
    title: "Breadboard (Devre Tahtası)",
    whatItDoes: "Lehim yapmadan bileşenleri ve kabloları hızlıca takıp çıkararak devre kurmayı sağlar.",
    howToWire: "Üst/alt +/- şeritlerine Arduino'dan 5V ve GND taşıyarak tüm devreye güç dağıtabilirsiniz.",
  },
  lcd16x2: {
    title: "16x2 LCD Ekran (I2C)",
    whatItDoes: "2 satır x 16 karakter metin ve sensör verisi gösteren ekrandır.",
    howToWire: "GND→GND, VCC→5V, SDA→A4, SCL→A5 pinlerine bağlanır.",
  },
  dc_motor: {
    title: "DC Motor",
    whatItDoes: "Doğru akım verildiğinde sürekli dönerek tekerlek, fan veya pervane çevirir.",
    howToWire: "Doğrudan pinden değil, transistör veya motor sürücü (L298N) üzerinden beslenmelidir.",
  },
  battery_9v: {
    title: "9V Pil",
    whatItDoes: "Motor ve yüksek akımlı projeler için harici DC güç kaynağı sağlar.",
    howToWire: "Pozitif (+) ucu güç girişine, negatif (-) ucu ortak GND hattına bağlanır.",
  },
};

export interface CircuitPreset {
  id: string;
  name: string;
  description: string;
  components: CanvasComponent[];
  wires: Wire[];
  blocks: CodeBlock[];
}

export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: "blink",
    name: "LED Yak-Söndür (Blink)",
    description: "D13 pininden 220Ω dirençle korunan LED 1 saniye aralıklarla yanıp söner.",
    components: [
      { id: "res-1", type: "resistor", name: "Direnç 220Ω", x: 515, y: 120, rotation: 0, resistance: 220 },
      { id: "led-1", type: "led", name: "LED 1", x: 635, y: 95, rotation: 0, color: "#EF4444" },
    ],
    wires: [
      { id: "w-1", fromComp: "arduino", fromPin: "D13", toComp: "res-1", toPin: "T1", color: "#22C55E" },
      { id: "w-2", fromComp: "res-1", fromPin: "T2", toComp: "led-1", toPin: "A", color: "#22C55E" },
      { id: "w-3", fromComp: "arduino", fromPin: "GND", toComp: "led-1", toPin: "K", color: "#1E293B" },
    ],
    blocks: [
      { id: "b1", category: "output", type: "builtin_led", state: "HIGH" },
      { id: "b2", category: "control", type: "delay", seconds: 1 },
      { id: "b3", category: "output", type: "builtin_led", state: "LOW" },
      { id: "b4", category: "control", type: "delay", seconds: 1 },
    ],
  },
  {
    id: "traffic",
    name: "Trafik Lambası",
    description: "Kırmızı (D13), Sarı (D12) ve Yeşil (D11) LED sırayla yanar.",
    components: [
      { id: "led-r", type: "led", name: "Kırmızı LED", x: 540, y: 80, rotation: 0, color: "#EF4444" },
      { id: "led-y", type: "led", name: "Sarı LED", x: 620, y: 80, rotation: 0, color: "#EAB308" },
      { id: "led-g", type: "led", name: "Yeşil LED", x: 700, y: 80, rotation: 0, color: "#22C55E" },
    ],
    wires: [
      { id: "wr1", fromComp: "arduino", fromPin: "D13", toComp: "led-r", toPin: "A", color: "#EF4444" },
      { id: "wr2", fromComp: "arduino", fromPin: "GND", toComp: "led-r", toPin: "K", color: "#1E293B" },
      { id: "wy1", fromComp: "arduino", fromPin: "D12", toComp: "led-y", toPin: "A", color: "#EAB308" },
      { id: "wy2", fromComp: "arduino", fromPin: "GND", toComp: "led-y", toPin: "K", color: "#1E293B" },
      { id: "wg1", fromComp: "arduino", fromPin: "D11", toComp: "led-g", toPin: "A", color: "#22C55E" },
      { id: "wg2", fromComp: "arduino", fromPin: "GND", toComp: "led-g", toPin: "K", color: "#1E293B" },
    ],
    blocks: [
      { id: "t1", category: "output", type: "digital_write", pin: 13, state: "HIGH" },
      { id: "t2", category: "control", type: "delay", seconds: 2 },
      { id: "t3", category: "output", type: "digital_write", pin: 13, state: "LOW" },
      { id: "t4", category: "output", type: "digital_write", pin: 12, state: "HIGH" },
      { id: "t5", category: "control", type: "delay", seconds: 1 },
      { id: "t6", category: "output", type: "digital_write", pin: 12, state: "LOW" },
      { id: "t7", category: "output", type: "digital_write", pin: 11, state: "HIGH" },
      { id: "t8", category: "control", type: "delay", seconds: 2 },
      { id: "t9", category: "output", type: "digital_write", pin: 11, state: "LOW" },
    ],
  },
  {
    id: "parking",
    name: "Park Sensörü & Servo",
    description: "Ultrasonik sensör, Buzzer ve Servo ile tam kablolu uyarı sistemi.",
    components: [
      { id: "us-1", type: "ultrasonic", name: "Ultrasonik", x: 520, y: 40, rotation: 0, value: 45 },
      { id: "bz-1", type: "buzzer", name: "Buzzer", x: 650, y: 185, rotation: 0 },
      { id: "sv-1", type: "servo", name: "Servo", x: 520, y: 310, rotation: 0 },
    ],
    wires: [
      // Ultrasonic (VCC->5V, TRIG->D7, ECHO->D6, GND->GND2)
      { id: "wu1", fromComp: "arduino", fromPin: "5V", toComp: "us-1", toPin: "VCC", color: "#EF4444" },
      { id: "wu2", fromComp: "arduino", fromPin: "D7", toComp: "us-1", toPin: "TRIG", color: "#EAB308" },
      { id: "wu3", fromComp: "arduino", fromPin: "D6", toComp: "us-1", toPin: "ECHO", color: "#22C55E" },
      { id: "wu4", fromComp: "arduino", fromPin: "GND2", toComp: "us-1", toPin: "GND", color: "#1E293B" },
      // Buzzer (POS->D8, NEG->GND)
      { id: "wb1", fromComp: "arduino", fromPin: "D8", toComp: "bz-1", toPin: "POS", color: "#F97316" },
      { id: "wb2", fromComp: "arduino", fromPin: "GND", toComp: "bz-1", toPin: "NEG", color: "#1E293B" },
      // Servo (SIG->D9, VCC->5V, GND->GND2)
      { id: "ws1", fromComp: "arduino", fromPin: "D9", toComp: "sv-1", toPin: "SIG", color: "#3B82F6" },
      { id: "ws2", fromComp: "arduino", fromPin: "5V", toComp: "sv-1", toPin: "VCC", color: "#EF4444" },
      { id: "ws3", fromComp: "arduino", fromPin: "GND2", toComp: "sv-1", toPin: "GND", color: "#1E293B" },
    ],
    blocks: [
      { id: "p1", category: "input", type: "read_ultrasonic" },
      { id: "p2", category: "output", type: "servo_write", pin: 9, angle: 90 },
      { id: "p3", category: "output", type: "buzzer_tone", pin: 8, toneHz: 523 },
      { id: "p4", category: "control", type: "delay", seconds: 0.5 },
      { id: "p5", category: "output", type: "buzzer_off", pin: 8 },
      { id: "p6", category: "output", type: "servo_write", pin: 9, angle: 0 },
      { id: "p7", category: "control", type: "delay", seconds: 0.5 },
    ],
  },
];
