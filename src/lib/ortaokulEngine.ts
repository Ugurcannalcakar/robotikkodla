// Deterministic 37-Week MEB Ortaokul Lab Engine (Sensör, Mantık Devreleri, Hata Avcısı)

export const ORTAOKUL_TOTAL_WEEKS = 37;

export type SensorType = "distance" | "light" | "temp" | "soil" | "gas" | "sound";
export type GateType = "AND" | "OR" | "XOR" | "NAND" | "NOR";

export interface SensorMission {
  id: string;
  week: number;
  sensor: SensorType;
  stage: 1 | 2 | 3;
  title: string;
  goal: string;
  threshold: number;
  thresholdMax?: number; // Stage 2+ band upper bound
  requireSwitch?: boolean; // Stage 3 dual-condition automation switch
  switchLabel?: string;
  compare: "lte" | "gte" | "band";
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
  kind: "ohm" | "quiz";
  title: string;
  voltage: number;
  ledForwardV: number;
  minMa: number;
  maxMa: number;
  goal: string;
  hint: string;
  options?: string[];
  answer?: string;
  formula?: string;
}

export interface BinaryMission {
  id: string;
  week: number;
  title: string;
  bits: number[];
  target: number;
  hint: string;
}

export interface ServoMission {
  id: string;
  week: number;
  title: string;
  targetAngle: number;
  tolerance: number;
  goal: string;
  hint: string;
}

export interface IotMission {
  id: string;
  week: number;
  title: string;
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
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
  {
    lang: "Arduino C++",
    title: "Analog Pin Dijital Okuma",
    prompt: "Potansiyometre değeri 0–1023 arası okunmalı. Hatalı satırı bul!",
    lines: ["int potPin = A0;", "void setup() { Serial.begin(9600); }", "void loop() {", "  int deger = digitalRead(potPin);", "  Serial.println(deger);", "}"],
    bugLine: 3,
    fix: "int deger = analogRead(potPin);",
    explain: "0–1023 arası sürekli değer okumak için **`analogRead()`** kullanılır.",
  },
  {
    lang: "MicroPython",
    title: "Girinti (Indentation) Hatası",
    prompt: "Python'da hangi satırda blok girintisi eksik?",
    lines: ["sicaklik = 32", "if sicaklik > 30:", "print('Fan açıldı')", "else:", "    print('Normal')"],
    bugLine: 2,
    fix: "    print('Fan açıldı')",
    explain: "Python'da `if` bloğu altındaki kod 4 boşluk içeride yazılmalıdır.",
  },
  {
    lang: "Elektronik Devre",
    title: "Kısa Devre Tehlikesi",
    prompt: "Hangi bağlantı Arduino'da kısa devreye yol açar?",
    lines: ["1. 5V ve GND pinleri doğrudan tek kabloyla birleştirildi.", "2. Butonun bir ucu GND'ye, diğer ucu D2'ye bağlandı.", "3. Buzzer (+) ucu D8'e, (-) ucu GND'ye bağlandı.", "4. Ultrasonik VCC 5V hattına bağlandı."],
    bugLine: 0,
    fix: "5V ve GND arasına mutlaka yük (LED+direnç, sensör vb.) bağlanmalıdır.",
    explain: "5V ile GND'yi doğrudan bağlamak **kısa devre** yapar ve karta zarar verir.",
  },
  {
    lang: "Arduino C++",
    title: "delay() Birimi Yanlış",
    prompt: "LED 1 saniye açık kalmalı. Hangi satır hatalı?",
    lines: ["digitalWrite(13, HIGH);", "delay(1);", "digitalWrite(13, LOW);", "delay(1000);"],
    bugLine: 1,
    fix: "delay(1000);",
    explain: "`delay()` milisaniye cinsinden çalışır: **1 saniye = 1000 ms**.",
  },
  {
    lang: "MicroPython",
    title: "String ve Sayı Toplama",
    prompt: "Hangi satır TypeError hatası verir?",
    lines: ["puan = 50", "mesaj = 'Puanınız: '", "ekran = mesaj + puan", "print(ekran)"],
    bugLine: 2,
    fix: "ekran = mesaj + str(puan)",
    explain: "Python'da metin (`str`) ile sayı (`int`) doğrudan toplanmaz; `str(puan)` gerekir.",
  },
  {
    lang: "Arduino C++",
    title: "PWM Desteklemeyen Pin",
    prompt: "Arduino Uno'da `analogWrite()` için hangi satır hatalı?",
    lines: ["int led = 2;", "void loop() {", "  analogWrite(led, 128);", "  delay(500);", "}"],
    bugLine: 0,
    fix: "int led = 9; // PWM pinleri (~): 3, 5, 6, 9, 10, 11",
    explain: "Uno'da Pin 2 PWM (`~`) desteklemez; parlaklık ayarı için 3, 5, 6, 9, 10 veya 11 seçilmelidir.",
  },
  {
    lang: "Elektronik Devre",
    title: "Ortak GND Eksikliği",
    prompt: "Harici pil ile beslenen servo titriyor. Eksik adım hangisi?",
    lines: ["1. Harici 5V adaptör servonun (+) ucuna bağlandı.", "2. Arduino D9 pini servo sinyal ucuna bağlandı.", "3. Harici adaptör GND ile Arduino GND birleştirilmedi.", "4. Kodda Servo kütüphanesi eklendi."],
    bugLine: 2,
    fix: "Harici güç kaynağının GND hattı Arduino GND'sine bağlanmalıdır.",
    explain: "İki farklı güç kaynağının doğru sinyal okuyabilmesi için **ortak GND** şarttır.",
  },
  {
    lang: "MicroPython",
    title: "Liste İndeks Taşması",
    prompt: "Hangi satır `IndexError` hatası üretir?",
    lines: ["renkler = ['kirmizi', 'yesil', 'mavi']", "print(renkler[0])", "print(renkler[2])", "print(renkler[3])"],
    bugLine: 3,
    fix: "print(renkler[2])  # Son eleman indeksi 2'dir",
    explain: "3 elemanlı listede geçerli indeksler `0, 1, 2`'dir; `[3]` sınır dışıdır.",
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
  {
    title: "Çift Sayı Toplamı",
    code: ["s = 0", "for i in range(2, 9, 2):", "    s += i"],
    prompt: "Sonuç `s` kaç olur?",
    options: ["12", "18", "20", "24"],
    answer: "20",
    explain: "i değerleri: 2, 4, 6, 8 → 2+4+6+8 = 20.",
  },
  {
    title: "Değişken Takası",
    code: ["a = 3", "b = 7", "a, b = b, a"],
    prompt: "İşlem sonunda `a - b` kaç olur?",
    options: ["-4", "4", "0", "10"],
    answer: "4",
    explain: "Takastan sonra a=7, b=3 → 7 - 3 = 4.",
  },
  {
    title: "Map() Fonksiyonu",
    code: ["int v = map(512, 0, 1024, 0, 100);"],
    prompt: "`v` değeri yaklaşık kaç olur?",
    options: ["25", "50", "75", "100"],
    answer: "50",
    explain: "512, 0–1024 aralığının tam yarısıdır → 0–100'de 50.",
  },
  {
    title: "Mantıksal Öncelik",
    code: ["x = (True and False) or True"],
    prompt: "`x` değeri nedir?",
    options: ["True", "False", "0", "Hata"],
    answer: "True",
    explain: "Önce parantez içi False; False or True = True.",
  },
  {
    title: "String Uzunluğu",
    code: ["kelime = 'ROBOT'", "print(len(kelime) * 2)"],
    prompt: "Ekrana ne yazılır?",
    options: ["5", "8", "10", "12"],
    answer: "10",
    explain: "'ROBOT' 5 harflidir → 5 × 2 = 10.",
  },
  {
    title: "Geriye Sayım Döngüsü",
    code: ["for i in range(10, 0, -3):", "    print(i)"],
    prompt: "Kaç adet sayı ekrana yazılır?",
    options: ["2", "3", "4", "5"],
    answer: "4",
    explain: "10, 7, 4, 1 olmak üzere toplam 4 sayı yazılır.",
  },
  {
    title: "Faktöriyel Hesabı",
    code: ["int f = 1;", "for (int i = 1; i <= 4; i++) f *= i;"],
    prompt: "`f` değeri kaç olur?",
    options: ["10", "16", "24", "32"],
    answer: "24",
    explain: "4! = 1 × 2 × 3 × 4 = 24.",
  },
  {
    title: "İkili Sayı Dönüşümü",
    code: ["int n = 0b1011;"],
    prompt: "`n` onluk tabanda kaçtır?",
    options: ["9", "10", "11", "13"],
    answer: "11",
    explain: "8 + 0 + 2 + 1 = 11.",
  },
];

const ROBOT_BOARDS: Omit<RobotMission, "id" | "week">[] = [
  { title: "Engelsiz Rota", gridSize: 4, start: { x: 0, y: 3 }, goal: { x: 3, y: 3 }, obstacles: [{ x: 1, y: 2 }, { x: 2, y: 1 }], hint: "Robot başlangıçta SAĞA bakıyor." },
  { title: "Köşe Dönüşü", gridSize: 4, start: { x: 0, y: 3 }, goal: { x: 2, y: 1 }, obstacles: [{ x: 2, y: 3 }, { x: 1, y: 1 }], hint: "Önce sağa git, sonra sola dönüp yukarı çık." },
  { title: "Üst Geçit", gridSize: 4, start: { x: 0, y: 2 }, goal: { x: 3, y: 2 }, obstacles: [{ x: 1, y: 2 }, { x: 2, y: 2 }], hint: "Ortadaki duvarın üstünden dolan!" },
  { title: "L Labirenti", gridSize: 4, start: { x: 0, y: 0 }, goal: { x: 3, y: 3 }, obstacles: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 3 }], hint: "Aşağı inip sağa dönerek yıldıza ulaş." },
  { title: "Zikzak Parkur", gridSize: 4, start: { x: 0, y: 3 }, goal: { x: 3, y: 0 }, obstacles: [{ x: 0, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 1 }], hint: "Sağ-Sol-İleri kombinasyonunu dikkatle planla." },
  { title: "Kule Çevresi", gridSize: 4, start: { x: 0, y: 1 }, goal: { x: 3, y: 1 }, obstacles: [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 0 }], hint: "Alt koridoru kullanarak hedefe ulaş." },
];

const SENSOR_TITLES: Record<SensorType, string[]> = {
  distance: ["Park Sensörü", "Otomatik Kapı", "Akıllı Musluk", "Engel Kaçınan Robot", "Geri Görüş Uyarısı"],
  light: ["Gece Lambası", "Akıllı Perde", "Otomatik Far", "Sera Işık Kontrolü", "Bahçe Aydınlatma"],
  temp: ["Akıllı Sera Fanı", "Kuluçka Alarmı", "İşlemci Soğutucu", "Sıcaklık Uyarı Sistemi", "Klima Otomasyonu"],
  soil: ["Akıllı Sulama", "Saksı Bakım Robotu", "Otomatik Fıskiye", "Tarım Nem Kontrolü"],
  gas: ["Mutfak Gaz Alarmı", "Duman Dedektörü", "Hava Kalite Uyarısı", "Havalandırma Sistemi"],
  sound: ["Alkışla Yanan Lamba", "Kütüphane Gürültü Ölçer", "Desibel Alarmı", "Bebek Telsizi Sensörü"],
};

const ELEC_QUIZ_BANK: { title: string; goal: string; formula: string; options: string[]; answer: string; hint: string }[] = [
  { title: "Seri Bağlı Direnç", goal: "100Ω ve 220Ω seri bağlanırsa toplam direnç (R_eş) kaç Ω olur?", formula: "Seri: R_eş = R1 + R2", options: ["100 Ω", "220 Ω", "320 Ω", "69 Ω"], answer: "320 Ω", hint: "Seri dirençler doğrudan toplanır." },
  { title: "Paralel Eşit Direnç", goal: "İki adet 200Ω direnç paralel bağlanırsa R_eş kaç Ω olur?", formula: "Paralel (eşit): R_eş = R / 2", options: ["50 Ω", "100 Ω", "200 Ω", "400 Ω"], answer: "100 Ω", hint: "Aynı iki direnç paralel bağlanınca yarıya düşer." },
  { title: "Elektriksel Güç (Watt)", goal: "5V ve 0.2A çeken bir sensör modülü kaç Watt güç harcar?", formula: "P = V × I", options: ["0.5 W", "1 W", "2.5 W", "10 W"], answer: "1 W", hint: "Voltaj ile akımı (Amper) çarp." },
  { title: "Pil Ömrü Hesabı", goal: "2000 mAh pil, 200 mA çeken robotu kaç saat çalıştırır?", formula: "Süre = Kapasite / Akım", options: ["5 saat", "10 saat", "20 saat", "100 saat"], answer: "10 saat", hint: "2000'i 200'e böl." },
  { title: "Diyotun Görevi", goal: "Elektronik devrede diyot akımı nasıl geçirir?", formula: "Anot (+) → Katot (-)", options: ["Tek yönde", "Çift yönde", "Hiç geçirmez", "Sadece AC"], answer: "Tek yönde", hint: "LED de bir ışık yayan diyottur." },
  { title: "Kondansatör (Kapasitör)", goal: "Kısa süreli elektrik enerjisi depolayıp voltaj dalgalanmasını yumuşatan parça?", formula: "Q = C × V", options: ["Kondansatör", "Buzzer", "LDR", "Servo"], answer: "Kondansatör", hint: "Mikrofarad (µF) birimiyle ölçülür." },
  { title: "Gerilim Bölücü", goal: "5V kaynakta iki eşit 10kΩ direnç seri bağlanırsa orta noktada kaç Volt ölçülür?", formula: "V_out = V × R2 / (R1 + R2)", options: ["1.0 V", "2.5 V", "5.0 V", "10 V"], answer: "2.5 V", hint: "İki eşit direnç voltajı tam ikiye böler." },
  { title: "Potansiyometre", goal: "Çevirerek direnci ayarlayabildiğimiz 3 bacaklı eleman hangisidir?", formula: "Değişken Direnç (0..R_max)", options: ["Potansiyometre", "Diyot", "Röle", "Sigorta"], answer: "Potansiyometre", hint: "Ses ve parlaklık ayar düğmelerinde kullanılır." },
  { title: "Röle Modülü", goal: "Arduino'nun 5V düşük akımıyla 220V lamba gibi yüksek güçlü cihazı güvenle açıp kapatan anahtar?", formula: "Elektromanyetik Anahtar", options: ["Röle", "Direnç", "LDR", "Buton"], answer: "Röle", hint: "Röle tık sesiyle mekanik kontağı açıp kapatır." },
  { title: "Pull-Down Direnci", goal: "Butona basılmadığında pini kararlı 0V (LOW) seviyesinde tutan direnç nereye bağlanır?", formula: "Pin — R(10kΩ) — GND", options: ["GND hattına", "9V hattına", "Buzzer'a", "Motor miline"], answer: "GND hattına", hint: "Pull-down aşağı (0V / GND) çeker." },
];

const IOT_BANK: Omit<IotMission, "id" | "week">[] = [
  { title: "Wi-Fi vs Bluetooth", prompt: "Oda içindeki akıllı saati telefona bağlamak için hangisi daha az enerji harcar?", options: ["Bluetooth Low Energy", "Uydu İnternet", "HDMI Kablo", "Ethernet"], answer: "Bluetooth Low Energy", explain: "BLE (Bluetooth Low Energy) kısa mesafede çok düşük güç tüketir." },
  { title: "Güçlü Şifre", prompt: "Akıllı ev kamerası için hangisi en güvenli şifredir?", options: ["123456", "admin", "evkamera2026", "Rk!9#mQ2$pL"], answer: "Rk!9#mQ2$pL", explain: "Büyük/küçük harf, rakam ve sembol içeren uzun şifreler güvenlidir." },
  { title: "IP Adresi", prompt: "Ağdaki her cihazı birbirinden ayıran sayısal kimlik nedir?", options: ["IP Adresi", "Ekran Çözünürlüğü", "USB Hızı", "RAM Boyutu"], answer: "IP Adresi", explain: "IP adresi ağdaki her cihazın benzersiz adresidir." },
  { title: "HTTPS Güvenliği", prompt: "Tarayıcıdaki `https://` öneki neyi ifade eder?", options: ["Veriler şifreli iletilir", "Site reklamsızdır", "İnternet hızlanır", "Dosyalar silinir"], answer: "Veriler şifreli iletilir", explain: "HTTPS (SSL/TLS) verileri şifreleyerek dinlenmesini önler." },
  { title: "MQTT Protokolü", prompt: "IoT sensörlerinin küçük paketlerle hızlı haberleştiği popüler protokol?", options: ["MQTT", "MP3", "JPEG", "PDF"], answer: "MQTT", explain: "MQTT hafif yapısı sayesinde IoT cihazlarında çok sık kullanılır." },
  { title: "Phishing (Oltalama)", prompt: "Bilinmeyen e-postadaki 'Şifrenizi hemen girin' linkine ne yapılmalı?", options: ["Tıklamadan sil/bildir", "Hemen şifreyi yaz", "Arkadaşına gönder", "İndir"], answer: "Tıklamadan sil/bildir", explain: "Şüpheli linkler kimlik avı (phishing) saldırısı olabilir." },
  { title: "Bulut (Cloud) Verisi", prompt: "Sera sensör verilerini dünyanın her yerinden telefondan izlemek için veriler nereye gönderilir?", options: ["Bulut Sunucuya (Cloud)", "Sadece SD Karta", "Yazıcıya", "Hoparlöre"], answer: "Bulut Sunucuya (Cloud)", explain: "İnternet üzerinden buluta aktarılan veriler her yerden izlenebilir." },
  { title: "ESP32 Wi-Fi Kartı", prompt: "Arduino Uno'dan farklı olarak dahili Wi-Fi ve Bluetooth'a sahip popüler IoT kartı?", options: ["ESP32", "Breadboard", "Buzzer", "HC-SR04"], answer: "ESP32", explain: "ESP32 dahili kablosuz bağlantı çipiyle IoT projelerinin gözdesidir." },
  { title: "DNS Görevi", prompt: "`robotikkodla.com` alan adını IP adresine çeviren internet rehberi nedir?", options: ["DNS", "USB", "PWM", "LED"], answer: "DNS", explain: "Domain Name System insan dostu alan adlarını IP adresine eşler." },
  { title: "İki Adımlı Doğrulama", prompt: "Akıllı ev uygulamasına girerken şifreye ek SMS/uygulama kodu isteme özelliğine ne denir?", options: ["2FA (İki Adımlı Doğrulama)", "Bluetooth", "HDMI", "Ping"], answer: "2FA (İki Adımlı Doğrulama)", explain: "Şifre sızsa bile 2FA hesabı korur." },
  { title: "JSON Veri Formatı", prompt: "IoT cihazlarının sunucuya `{\"sicaklik\": 24}` gibi veri gönderdiği metin formatı?", options: ["JSON", "PNG", "WAV", "DOCX"], answer: "JSON", explain: "JSON anahtar-değer yapısıyla hafif ve kolay okunur." },
  { title: "MAC Adresi", prompt: "Bir ağ kartının fabrikada kazınmış benzersiz fiziksel donanım adresi nedir?", options: ["MAC Adresi", "URL", "FPS", "DPI"], answer: "MAC Adresi", explain: "Her Wi-Fi/Ethernet çipinin kendine özgü MAC adresi vardır." },
  { title: "LoRaWAN", prompt: "Tarım arazisinde kilometrelerce uzaklıktan az pille sensör verisi göndermek için hangi teknoloji uygundur?", options: ["LoRa / LoRaWAN", "Kızılötesi (IR)", "NFC", "AUX Kablo"], answer: "LoRa / LoRaWAN", explain: "LoRa uzun menzilli, düşük güçlü kablosuz haberleşme sunar." },
  { title: "Güvenlik Güncellemesi", prompt: "Akıllı ev cihazlarının yazılımını güncel tutmanın temel amacı nedir?", options: ["Bilinen güvenlik açıklarını kapatmak", "Ekran rengini değiştirmek", "Pili hızlı bitirmek", "Kabloyu uzatmak"], answer: "Bilinen güvenlik açıklarını kapatmak", explain: "Firmware güncellemeleri siber saldırı açıklarını yamalar." },
];

function hasRobotPath(
  size: number,
  start: { x: number; y: number },
  goal: { x: number; y: number },
  obstacles: { x: number; y: number }[]
): number {
  const blocked = new Set(obstacles.map((o) => `${o.x},${o.y}`));
  const seen = new Set<string>([`${start.x},${start.y}`]);
  const q: { x: number; y: number; d: number }[] = [{ ...start, d: 0 }];
  while (q.length > 0) {
    const cur = q.shift()!;
    if (cur.x === goal.x && cur.y === goal.y) return cur.d;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const k = `${nx},${ny}`;
      if (nx >= 0 && nx < size && ny >= 0 && ny < size && !blocked.has(k) && !seen.has(k)) {
        seen.add(k);
        q.push({ x: nx, y: ny, d: cur.d + 1 });
      }
    }
  }
  return -1;
}

function buildProceduralRobotMission(
  rng: () => number,
  week: number,
  tier: number,
  idx: number,
  idSuffix: string
): RobotMission {
  const gridSize = tier <= 4 ? 4 : 5;
  const obsCount = tier <= 4 ? 2 + (idx % 2) : tier <= 8 ? 4 + (idx % 2) : 6 + (idx % 2);
  const minDist = tier <= 4 ? 3 : tier <= 8 ? 4 : 5;
  const titles = ["Otonom Rota", "Engel Kaçınma", "Kanyon Geçişi", "Zikzak Parkuru", "Lojistik Görevi", "Saha Navigasyonu"];
  const titleName = titles[Math.floor(rng() * titles.length)];

  for (let attempt = 0; attempt < 60; attempt++) {
    const start = { x: Math.floor(rng() * gridSize), y: Math.floor(rng() * gridSize) };
    const goal = { x: Math.floor(rng() * gridSize), y: Math.floor(rng() * gridSize) };
    if (Math.abs(start.x - goal.x) + Math.abs(start.y - goal.y) < minDist) continue;
    const obstacles: { x: number; y: number }[] = [];
    const used = new Set<string>([`${start.x},${start.y}`, `${goal.x},${goal.y}`]);
    for (let t = 0; t < 40 && obstacles.length < obsCount; t++) {
      const ox = Math.floor(rng() * gridSize);
      const oy = Math.floor(rng() * gridSize);
      const k = `${ox},${oy}`;
      if (!used.has(k)) {
        used.add(k);
        obstacles.push({ x: ox, y: oy });
      }
    }
    const dist = hasRobotPath(gridSize, start, goal, obstacles);
    if (dist >= minDist) {
      return {
        id: `r-${week}-${idx}${idSuffix}`,
        week,
        title: `${week}. Hafta • ${titleName}`,
        gridSize,
        start,
        goal,
        obstacles,
        hint: `Robot başlangıçta SAĞA bakıyor. En kısa rota ${dist} adım.`,
      };
    }
  }
  const fallback = ROBOT_BOARDS[(week + idx) % ROBOT_BOARDS.length];
  return { ...fallback, id: `r-${week}-${idx}${idSuffix}`, week, title: `${week}. Hafta • ${fallback.title}` };
}

function buildProceduralAlgo(
  rng: () => number,
  week: number,
  tier: number,
  idx: number,
  idSuffix: string,
  shuffle: <T>(arr: T[]) => T[]
): AlgoMission {
  const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
  const mode = (week + idx + randInt(0, 4)) % 5;
  const numOptions = (ans: number, spread = 6) => {
    const s = new Set<number>([ans]);
    while (s.size < 4) {
      const c = ans + randInt(1, spread) * (rng() < 0.5 ? -1 : 1);
      if (c >= 0) s.add(c);
    }
    return shuffle(Array.from(s).map(String));
  };

  if (mode === 0) {
    const n = tier <= 4 ? randInt(3, 5) : tier <= 8 ? randInt(5, 7) : randInt(6, 9);
    const step = tier >= 7 ? 2 : 1;
    let sum = 0;
    for (let i = 1; i <= n; i += step) sum += i;
    return {
      id: `a-${week}-${idx}${idSuffix}`,
      week,
      title: "For Döngüsü Toplamı",
      code: ["int toplam = 0;", `for (int i = 1; i <= ${n}; i += ${step}) {`, "  toplam += i;", "}"],
      prompt: "Döngü bittiğinde `toplam` kaç olur?",
      options: numOptions(sum, 6),
      answer: String(sum),
      explain: `1'den ${n}'e +${step} artışla toplam = ${sum}.`,
    };
  }
  if (mode === 1) {
    const div = randInt(3, 9);
    const num = randInt(div * 2 + 1, div * 6 + div - 1);
    const rem = num % div;
    return {
      id: `a-${week}-${idx}${idSuffix}`,
      week,
      title: "Mod (%) Operatörü",
      code: [`sayi = ${num}`, `kalan = sayi % ${div}`],
      prompt: "`kalan` değişkeninin değeri nedir?",
      options: numOptions(rem, Math.max(3, div - 1)),
      answer: String(rem),
      explain: `${num} sayısının ${div} ile bölümünden kalan ${rem}.`,
    };
  }
  if (mode === 2) {
    const base = randInt(2, 5);
    const lim = base * (tier <= 5 ? 8 : 16);
    let x = base;
    let steps = 0;
    while (x < lim) {
      x *= 2;
      steps++;
    }
    return {
      id: `a-${week}-${idx}${idSuffix}`,
      week,
      title: "While Döngü Sayısı",
      code: [`x = ${base}`, `while x < ${lim}:`, "    x = x * 2"],
      prompt: "Döngü toplam kaç kez çalışır?",
      options: numOptions(steps, 3),
      answer: String(steps),
      explain: `Her turda 2 katına çıkarak ${steps} adımda ${lim} değerine ulaşır.`,
    };
  }
  if (mode === 3) {
    const a = randInt(2, 6);
    const b = randInt(2, 6);
    const ans = a * a + b * b;
    return {
      id: `a-${week}-${idx}${idSuffix}`,
      week,
      title: "Fonksiyon Hesabı",
      code: ["def kare(n): return n * n", `print(kare(${a}) + kare(${b}))`],
      prompt: "Ekran çıktısı nedir?",
      options: numOptions(ans, 8),
      answer: String(ans),
      explain: `${a}² + ${b}² = ${a * a} + ${b * b} = ${ans}.`,
    };
  }
  const arr = [randInt(10, 29), randInt(30, 49), randInt(50, 69), randInt(70, 99)];
  const pickIdx = randInt(0, 3);
  return {
    id: `a-${week}-${idx}${idSuffix}`,
    week,
    title: "Dizi (Array) İndeksi",
    code: [`int veri[] = {${arr.join(", ")}};`, `Serial.print(veri[${pickIdx}]);`],
    prompt: "Seri Monitörde hangi sayı görünür?",
    options: shuffle(arr.map(String)),
    answer: String(arr[pickIdx]),
    explain: `İndeks 0'dan başlar: veri[${pickIdx}] = ${arr[pickIdx]}.`,
  };
}

export function generateOrtaokulWeek(week: number, seedOffset = 0): {
  sensors: SensorMission[];
  logics: LogicMission[];
  debugs: DebugChallenge[];
  robots: RobotMission[];
  electronics: ElectronicsMission[];
  algos: AlgoMission[];
  binaries: BinaryMission[];
  servos: ServoMission[];
  iots: IotMission[];
} {
  const rng = createRng(55000 + week * 211 + seedOffset * 997);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];
  const shuffle = <T,>(arr: T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const idSuffix = seedOffset > 0 ? `-${seedOffset}` : "";
  const tier = getOrtaokulTier(week).tier;
  const stage: 1 | 2 | 3 = week <= 12 ? 1 : week <= 24 ? 2 : 3;
  const distThresh = 12 + Math.floor(rng() * 35); // 12..46 cm
  const lightThresh = 150 + Math.floor(rng() * 450); // 150..599 lux
  const tempThresh = 24 + Math.floor(rng() * 14); // 24..37 C
  const soilThresh = 25 + Math.floor(rng() * 25); // 25..49 %
  const gasThresh = 250 + Math.floor(rng() * 300); // 250..549 ppm
  const soundThresh = 55 + Math.floor(rng() * 20); // 55..74 dB

  const allSensorMissions: SensorMission[] = [
    {
      id: `s-${week}-dist`,
      week,
      sensor: "distance",
      stage,
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.distance)}`,
      goal:
        stage === 1
          ? `Aşama 1: Engeli ${distThresh} cm veya altına yaklaştır!`
          : stage === 2
            ? `Aşama 2 (Aralık): Engeli ${distThresh}–${distThresh + 10} cm güvenli bölgede tut!`
            : `Aşama 3 (Kod Okuma): Aşağıdaki C++ / Python kodunu oku ve çıkışı (HIGH) aktif et!`,
      threshold: distThresh,
      thresholdMax: stage >= 2 ? distThresh + 10 : undefined,
      requireSwitch: stage === 3,
      switchLabel: "Geri Vites Anahtarı",
      compare: stage >= 2 ? "band" : "lte",
      initialVal: Math.min(95, distThresh + 30),
      hint:
        stage === 1
          ? `Kaydırıcıyı ${distThresh} cm altına çek.`
          : stage === 2
            ? `Hem ${distThresh} üstünde hem ${distThresh + 10} altında olmalı.`
            : `Doğru aralık + anahtar = 1 olduğunda sistem tetiklenir.`,
    },
    {
      id: `s-${week}-light`,
      week,
      sensor: "light",
      stage,
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.light)}`,
      goal:
        stage === 1
          ? `Aşama 1: Işığı ${lightThresh} lux altına düşürüp lambayı yak!`
          : stage === 2
            ? `Aşama 2 (Aralık): Işığı ${lightThresh}–${lightThresh + 110} lux loş ortamda ayarla!`
            : `Aşama 3 (Kod Okuma): Aşağıdaki C++ / Python kodunu incele ve lambayı aktif et!`,
      threshold: lightThresh,
      thresholdMax: stage >= 2 ? lightThresh + 110 : undefined,
      requireSwitch: stage === 3,
      switchLabel: "Gece Modu Anahtarı",
      compare: stage >= 2 ? "band" : "lte",
      initialVal: Math.min(950, lightThresh + 240),
      hint:
        stage === 1
          ? `LDR sensörü ${lightThresh} lux altında lambayı yakar.`
          : `Işık değerini tam istenen aralığa getir.`,
    },
    {
      id: `s-${week}-temp`,
      week,
      sensor: "temp",
      stage,
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.temp)}`,
      goal:
        stage === 1
          ? `Aşama 1: Sıcaklığı ${tempThresh} °C üzerine çıkarıp fanı çalıştır!`
          : stage === 2
            ? `Aşama 2 (Aralık): Sıcaklığı ${tempThresh}–${tempThresh + 6} °C kontrol aralığında tut!`
            : `Aşama 3 (Kod Okuma): Aşağıdaki C++ / Python kodunu oku ve soğutma fanını çalıştır!`,
      threshold: tempThresh,
      thresholdMax: stage >= 2 ? tempThresh + 6 : undefined,
      requireSwitch: stage === 3,
      switchLabel: "Oto Fan Anahtarı",
      compare: stage >= 2 ? "band" : "gte",
      initialVal: Math.max(12, tempThresh - 10),
      hint: stage >= 2 ? `Hassas kontrol aralığı: ${tempThresh}–${tempThresh + 6} °C.` : `${tempThresh} °C üstüne çık.`,
    },
    {
      id: `s-${week}-soil`,
      week,
      sensor: "soil",
      stage,
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.soil)}`,
      goal:
        stage === 1
          ? `Aşama 1: Toprak nemini %${soilThresh} altına düşürüp sulamayı başlat!`
          : stage === 2
            ? `Aşama 2 (Aralık): Toprak nemini %${soilThresh}–%${soilThresh + 14} aralığında tut!`
            : `Aşama 3 (Kod Okuma): Aşağıdaki C++ / Python kodunu oku ve sulama pompasını aç!`,
      threshold: soilThresh,
      thresholdMax: stage >= 2 ? soilThresh + 14 : undefined,
      requireSwitch: stage === 3,
      switchLabel: "Su Deposu Dolu",
      compare: stage >= 2 ? "band" : "lte",
      initialVal: Math.min(90, soilThresh + 28),
      hint: `Toprak kuruyunca sulama pompası devreye girer.`,
    },
    {
      id: `s-${week}-gas`,
      week,
      sensor: "gas",
      stage,
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.gas)}`,
      goal:
        stage === 1
          ? `Aşama 1: Gaz seviyesini ${gasThresh} ppm üzerine çıkarıp alarmı test et!`
          : stage === 2
            ? `Aşama 2 (Aralık): Gazı ${gasThresh}–${gasThresh + 100} ppm uyarı bölgesinde tut!`
            : `Aşama 3 (Kod Okuma): Aşağıdaki C++ / Python kodunu oku ve alarm sirenini aktif et!`,
      threshold: gasThresh,
      thresholdMax: stage >= 2 ? gasThresh + 100 : undefined,
      requireSwitch: stage === 3,
      switchLabel: "Güvenlik Alarmı",
      compare: stage >= 2 ? "band" : "gte",
      initialVal: Math.max(50, gasThresh - 150),
      hint: `Gaz kaçağı simülasyonunda eşik değer ve güvenlik anahtarı birlikte çalışır.`,
    },
    {
      id: `s-${week}-sound`,
      week,
      sensor: "sound",
      stage,
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.sound)}`,
      goal:
        stage === 1
          ? `Aşama 1: Ses şiddetini ${soundThresh} dB üzerine çıkarıp ışığı yak!`
          : stage === 2
            ? `Aşama 2 (Aralık): Sesi ${soundThresh}–${soundThresh + 14} dB aralığında tut!`
            : `Aşama 3 (Kod Okuma): Aşağıdaki C++ / Python kodunu oku ve akıllı lambayı yak!`,
      threshold: soundThresh,
      thresholdMax: stage >= 2 ? soundThresh + 14 : undefined,
      requireSwitch: stage === 3,
      switchLabel: "Alkış Modu Anahtarı",
      compare: stage >= 2 ? "band" : "gte",
      initialVal: Math.max(20, soundThresh - 25),
      hint: `Desibel seviyesini hedef aralığa getir.`,
    },
  ];

  // Stage 1: 3 missions, Stage 2: 3 precision band missions, Stage 3: 4 dual-condition missions
  const sensors: SensorMission[] = shuffle(allSensorMissions).slice(0, stage === 3 ? 4 : 3);

  const gateSpecs: { gate: GateType; title: string; goal: string; hint: string }[] = [
    { gate: "AND", title: "İkili Güvenlik Kilidi", goal: "Sistem sadece A=1 VE B=1 iken aktif olsun.", hint: "Her iki girişin de 1 olmasını şart koşan kapı: AND." },
    { gate: "OR", title: "Çift Butonlu Zil", goal: "A veya B butonundan en az biri 1 olunca zil çalsın.", hint: "En az biri 1 ise çıkış 1 veren kapı: OR." },
    { gate: "XOR", title: "Merdiven Anahtarı", goal: "İki anahtar birbirinden farklı konumdayken (A≠B) lamba yansın.", hint: "Farklı girişlerde 1 üreten kapı: XOR." },
    { gate: "NAND", title: "Ters Güvenlik (Durdurma)", goal: "Sadece ikisi de 1 iken sistem dursun (0), diğerlerinde çalışsın (1).", hint: "AND kapısının tam tersi: NAND." },
    { gate: "NOR", title: "Sıfır Alarmı", goal: "Sadece A=0 VE B=0 iken çıkış 1 olsun.", hint: "OR kapısının tam tersi: NOR." },
  ];

  const logics: LogicMission[] = shuffle(gateSpecs)
    .slice(0, 3)
    .map((g, i) => ({
      id: `l-${week}-${i}${idSuffix}`,
      week,
      title: `${week}. Hafta • ${g.title}`,
      goal: g.goal,
      targetGate: g.gate,
      hint: g.hint,
    }));

  const debugs: DebugChallenge[] = shuffle(DEBUG_BANK)
    .slice(0, 3)
    .map((d, i) => ({ ...d, id: `d-${week}-${i}${idSuffix}`, week }));

  const robots: RobotMission[] = [
    buildProceduralRobotMission(rng, week, tier, 0, idSuffix),
    buildProceduralRobotMission(rng, week, tier, 1, idSuffix),
  ];

  const voltages = shuffle([3.3, 5, 9, 12]);
  const r1 = [100, 150, 220, 330, 470][Math.floor(rng() * 5)];
  const r2 = [100, 150, 220, 330, 470][Math.floor(rng() * 5)];
  const useProceduralElec = rng() < 0.5;
  const elecQuiz = useProceduralElec
    ? {
        title: "Seri Direnç Hesabı",
        goal: `${r1}Ω ve ${r2}Ω dirençler seri bağlanırsa eşdeğer direnç (R_eş) kaç Ω olur?`,
        formula: "Seri: R_eş = R1 + R2",
        options: Array.from(new Set([`${r1 + r2} Ω`, `${Math.abs(r1 - r2) + 50} Ω`, `${r1 + r2 + 100} Ω`, `${Math.round((r1 + r2) / 2)} Ω`])).slice(0, 4),
        answer: `${r1 + r2} Ω`,
        hint: "Seri bağlı dirençlerin değerleri doğrudan toplanır.",
      }
    : pick(ELEC_QUIZ_BANK);
  const electronics: ElectronicsMission[] = shuffle([
    {
      id: `e-${week}-0${idSuffix}`,
      week,
      kind: "ohm" as const,
      title: `${week}. Hafta • ${voltages[0]}V LED Koruma`,
      voltage: voltages[0],
      ledForwardV: 2.0,
      minMa: 5,
      maxMa: 25,
      goal: `${voltages[0]}V kaynakta LED akımını güvenli aralıkta (5–25 mA) tutacak direnci seç!`,
      hint: "Ohm Kanunu: I = (V - 2V) / R. Akım 25 mA üstüne çıkarsa LED yanar!",
    },
    {
      id: `e-${week}-1${idSuffix}`,
      week,
      kind: "quiz" as const,
      title: `${week}. Hafta • ${elecQuiz.title}`,
      voltage: 5,
      ledForwardV: 2.0,
      minMa: 5,
      maxMa: 25,
      goal: elecQuiz.goal,
      hint: elecQuiz.hint,
      formula: elecQuiz.formula,
      options: shuffle(elecQuiz.options),
      answer: elecQuiz.answer,
    },
  ]);

  const staticAlgoPick = shuffle(ALGO_BANK)[0];
  const algos: AlgoMission[] = [
    buildProceduralAlgo(rng, week, tier, 0, idSuffix, shuffle),
    seedOffset > 0
      ? buildProceduralAlgo(rng, week, tier, 1, idSuffix, shuffle)
      : { ...staticAlgoPick, options: shuffle(staticAlgoPick.options), id: `a-${week}-1${idSuffix}`, week },
  ];

  const bits = tier <= 4 ? [8, 4, 2, 1] : tier <= 8 ? [16, 8, 4, 2, 1] : [32, 16, 8, 4, 2, 1];
  const maxBin = bits.reduce((s, b) => s + b, 0);
  const minBin = tier <= 4 ? 3 : tier <= 8 ? 10 : 24;
  const binTarget = minBin + Math.floor(rng() * (maxBin - minBin));
  const binaries: BinaryMission[] = [
    {
      id: `b-${week}-0${idSuffix}`,
      week,
      title: `${week}. Hafta • İkili (Binary) Dönüşüm`,
      bits,
      target: binTarget,
      hint: "Soldaki en büyük bit değerinden başlayarak hedef sayıyı kur.",
    },
  ];

  const servoAngle = 15 + Math.floor(rng() * 33) * 5; // 15..175 in steps of 5
  const servoTolerance = tier <= 4 ? 5 : tier <= 8 ? 3 : 2;
  const servos: ServoMission[] = [
    {
      id: `sv-${week}-0${idSuffix}`,
      week,
      title: `${week}. Hafta • Bariyer Kolu (${servoAngle}°)`,
      targetAngle: servoAngle,
      tolerance: servoTolerance,
      goal: `Servo motor kolunu tam ${servoAngle}° (±${servoTolerance}°) açısına getir!`,
      hint: "Kaydırıcıyı oynatarak `servo.write(açı)` komutunun kolu nasıl döndürdüğünü izle.",
    },
  ];

  const iots: IotMission[] = shuffle(IOT_BANK)
    .slice(0, 2)
    .map((q, i) => ({ ...q, options: shuffle(q.options), id: `iot-${week}-${i}${idSuffix}`, week }));

  return { sensors, logics, debugs, robots, electronics, algos, binaries, servos, iots };
}
