// Deterministic 37-Week MEB Ortaokul Lab Engine (Sensör, Mantık Devreleri, Hata Avcısı)

export const ORTAOKUL_TOTAL_WEEKS = 37;

export type SensorType = "distance" | "light" | "temp" | "soil" | "gas" | "sound";
export type GateType = "AND" | "OR" | "XOR" | "NAND" | "NOR";

export interface SensorMission {
  id: string;
  week: number;
  sensor: SensorType;
  title: string;
  goal: string;
  threshold: number;
  thresholdMax?: number; // optional band upper bound for harder weeks!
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
];

const IOT_BANK: Omit<IotMission, "id" | "week">[] = [
  { title: "Wi-Fi vs Bluetooth", prompt: "Oda içindeki akıllı saati telefona bağlamak için hangisi daha az enerji harcar?", options: ["Bluetooth Low Energy", "Uydu İnternet", "HDMI Kablo", "Ethernet"], answer: "Bluetooth Low Energy", explain: "BLE (Bluetooth Low Energy) kısa mesafede çok düşük güç tüketir." },
  { title: "Güçlü Şifre", prompt: "Akıllı ev kamerası için hangisi en güvenli şifredir?", options: ["123456", "admin", "evkamera2026", "Rk!9#mQ2$pL"], answer: "Rk!9#mQ2$pL", explain: "Büyük/küçük harf, rakam ve sembol içeren uzun şifreler güvenlidir." },
  { title: "IP Adresi", prompt: "Ağdaki her cihazı birbirinden ayıran sayısal kimlik nedir?", options: ["IP Adresi", "Ekran Çözünürlüğü", "USB Hızı", "RAM Boyutu"], answer: "IP Adresi", explain: "IP adresi ağdaki her cihazın benzersiz adresidir." },
  { title: "HTTPS Güvenliği", prompt: "Tarayıcıdaki `https://` öneki neyi ifade eder?", options: ["Veriler şifreli iletilir", "Site reklamsızdır", "İnternet hızlanır", "Dosyalar silinir"], answer: "Veriler şifreli iletilir", explain: "HTTPS (SSL/TLS) verileri şifreleyerek dinlenmesini önler." },
  { title: "MQTT Protokolü", prompt: "IoT sensörlerinin küçük paketlerle hızlı haberleştiği popüler protokol?", options: ["MQTT", "MP3", "JPEG", "PDF"], answer: "MQTT", explain: "MQTT hafif yapısı sayesinde IoT cihazlarında çok sık kullanılır." },
  { title: "Phishing (Oltalama)", prompt: "Bilinmeyen e-postadaki 'Şifrenizi hemen girin' linkine ne yapılmalı?", options: ["Tıklamadan sil/bildir", "Hemen şifreyi yaz", "Arkadaşına gönder", "İndir"], answer: "Tıklamadan sil/bildir", explain: "Şüpheli linkler kimlik avı (phishing) saldırısı olabilir." },
];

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

  const tierForSensor = getOrtaokulTier(week).tier;
  const distThresh = 12 + Math.floor(rng() * 35); // 12..46 cm
  const lightThresh = 150 + Math.floor(rng() * 500); // 150..650 lux
  const tempThresh = 24 + Math.floor(rng() * 16); // 24..39 C
  const soilThresh = 25 + Math.floor(rng() * 25); // 25..49 %
  const gasThresh = 250 + Math.floor(rng() * 350); // 250..599 ppm
  const soundThresh = 55 + Math.floor(rng() * 25); // 55..79 dB

  const allSensorMissions: SensorMission[] = [
    {
      id: `s-${week}-dist`,
      week,
      sensor: "distance",
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.distance)}`,
      goal: tierForSensor >= 6
        ? `Engeli ${distThresh}–${distThresh + 12} cm güvenlik aralığında tut!`
        : `Engeli ${distThresh} cm veya altına yaklaştırarak alarm LED'ini yak!`,
      threshold: distThresh,
      thresholdMax: tierForSensor >= 6 ? distThresh + 12 : undefined,
      compare: tierForSensor >= 6 ? "band" : "lte",
      initialVal: Math.min(95, distThresh + 30),
      hint: tierForSensor >= 6
        ? `Aralık görevi: ${distThresh} ≤ değer ≤ ${distThresh + 12} cm olmalı.`
        : `Kaydırıcıyı ${distThresh} cm veya daha küçük bir değere çek.`,
    },
    {
      id: `s-${week}-light`,
      week,
      sensor: "light",
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.light)}`,
      goal: tierForSensor >= 7
        ? `Ortam ışığını ${lightThresh}–${lightThresh + 120} lux loş aralığa ayarla!`
        : `Ortam ışığını ${lightThresh} lux altına düşürerek lambayı aç!`,
      threshold: lightThresh,
      thresholdMax: tierForSensor >= 7 ? lightThresh + 120 : undefined,
      compare: tierForSensor >= 7 ? "band" : "lte",
      initialVal: Math.min(950, lightThresh + 250),
      hint: tierForSensor >= 7
        ? `Aralık: ${lightThresh} ≤ lux ≤ ${lightThresh + 120}.`
        : `LDR sensörü karanlıkta (${lightThresh} lux ve altı) ışığı yakar.`,
    },
    {
      id: `s-${week}-temp`,
      week,
      sensor: "temp",
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.temp)}`,
      goal: `Sıcaklığı ${tempThresh} °C üzerine çıkarıp soğutma fanını çalıştır!`,
      threshold: tempThresh,
      compare: "gte",
      initialVal: Math.max(12, tempThresh - 10),
      hint: `Sıcaklığı ${tempThresh} °C veya üstüne getirdiğinde fan hızla döner.`,
    },
    {
      id: `s-${week}-soil`,
      week,
      sensor: "soil",
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.soil)}`,
      goal: `Toprak nemini %${soilThresh} altına düşürüp otomatik sulama pompasını başlat!`,
      threshold: soilThresh,
      compare: "lte",
      initialVal: Math.min(90, soilThresh + 30),
      hint: `Toprak kuruyunca (%${soilThresh} ve altı) su damlaları aktif olur.`,
    },
    {
      id: `s-${week}-gas`,
      week,
      sensor: "gas",
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.gas)}`,
      goal: `Gaz seviyesini ${gasThresh} ppm üzerine çıkarıp alarm sirenini test et!`,
      threshold: gasThresh,
      compare: "gte",
      initialVal: Math.max(50, gasThresh - 150),
      hint: `Gaz kaçağı simülasyonu için kaydırıcıyı ${gasThresh} ppm üstüne taşı.`,
    },
    {
      id: `s-${week}-sound`,
      week,
      sensor: "sound",
      title: `${week}. Hafta • ${pick(SENSOR_TITLES.sound)}`,
      goal: `Ses şiddetini ${soundThresh} dB üzerine çıkarıp akıllı ışığı yak!`,
      threshold: soundThresh,
      compare: "gte",
      initialVal: Math.max(20, soundThresh - 25),
      hint: `Yüksek ses/alkış (${soundThresh} dB ve üstü) lambayı aktif eder.`,
    },
  ];

  // Show 3 rotating sensors in weeks 1-12, 4 in 13-24, and all variety including new ones!
  const sensors: SensorMission[] = shuffle(allSensorMissions).slice(0, 3);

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
      id: `l-${week}-${i}`,
      week,
      title: `${week}. Hafta • ${g.title}`,
      goal: g.goal,
      targetGate: g.gate,
      hint: g.hint,
    }));

  const debugs: DebugChallenge[] = shuffle(DEBUG_BANK)
    .slice(0, 3)
    .map((d, i) => ({ ...d, id: `d-${week}-${i}`, week }));

  const robots: RobotMission[] = shuffle(ROBOT_BOARDS)
    .slice(0, 2)
    .map((b, i) => ({ ...b, id: `r-${week}-${i}`, week, title: `${week}. Hafta • ${b.title}` }));

  const voltages = shuffle([3.3, 5, 9]);
  const elecQuiz = pick(ELEC_QUIZ_BANK);
  const electronics: ElectronicsMission[] = shuffle([
    {
      id: `e-${week}-0`,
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
      id: `e-${week}-1`,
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

  const algos: AlgoMission[] = shuffle(ALGO_BANK)
    .slice(0, 2)
    .map((a, i) => ({ ...a, options: shuffle(a.options), id: `a-${week}-${i}`, week }));

  const tier = getOrtaokulTier(week).tier;
  const bits = tier <= 4 ? [8, 4, 2, 1] : tier <= 8 ? [16, 8, 4, 2, 1] : [32, 16, 8, 4, 2, 1];
  const maxBin = bits.reduce((s, b) => s + b, 0);
  const binTarget = Math.max(3, Math.min(maxBin - 1, Math.floor(rng() * maxBin)));
  const binaries: BinaryMission[] = [
    {
      id: `b-${week}-0`,
      week,
      title: `${week}. Hafta • İkili (Binary) Dönüşüm`,
      bits,
      target: binTarget,
      hint: "Soldaki en büyük bit değerinden başlayarak hedef sayıyı kur.",
    },
  ];

  const servoTargets = shuffle([30, 45, 60, 90, 120, 135, 150, 180]);
  const servos: ServoMission[] = [
    {
      id: `sv-${week}-0`,
      week,
      title: `${week}. Hafta • Bariyer Kolu (${servoTargets[0]}°)`,
      targetAngle: servoTargets[0],
      tolerance: 5,
      goal: `Servo motor kolunu tam ${servoTargets[0]}° açısına getir!`,
      hint: "Kaydırıcıyı oynatarak `servo.write(açı)` komutunun kolu nasıl döndürdüğünü izle.",
    },
  ];

  const iots: IotMission[] = shuffle(IOT_BANK)
    .slice(0, 2)
    .map((q, i) => ({ ...q, options: shuffle(q.options), id: `iot-${week}-${i}`, week }));

  return { sensors, logics, debugs, robots, electronics, algos, binaries, servos, iots };
}
