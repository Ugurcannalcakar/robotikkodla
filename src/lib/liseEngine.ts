// Deterministic 35-Week Lise Engineering Engine (7 Categories, 3 Progressive Tiers)

export const LISE_TOTAL_WEEKS = 35;

export type LiseTab = "algo" | "ai" | "ctf" | "system" | "data" | "web" | "git";
export type LevelTier = 1 | 2 | 3;

export interface LiseQuestion {
  id: string;
  week: number;
  tier: LevelTier;
  tag: string;
  title: string;
  lesson: string;
  code?: string[];
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface LiseDataMission {
  id: string;
  week: number;
  tier: LevelTier;
  title: string;
  labels: string[];
  values: number[];
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

export function getLiseTier(week: number): { tier: LevelTier; label: string; badge: string } {
  if (week <= 12) return { tier: 1, label: "Seviye 1 • Sıfırdan Başla", badge: "bg-emerald-100 text-emerald-800 border-emerald-200" };
  if (week <= 24) return { tier: 2, label: "Seviye 2 • Geliştir (Orta)", badge: "bg-amber-100 text-amber-800 border-amber-200" };
  return { tier: 3, label: "Seviye 3 • TEKNOFEST & AI", badge: "bg-indigo-100 text-indigo-800 border-indigo-200" };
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

function shuffle<T>(rng: () => number, arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const ALGO_BANK: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]> = {
  1: [
    { tag: "Python Giriş", title: "İlk Kod Çıktısı", lesson: "`print()` komutu parantez içindeki değeri ekrana yazar.", code: ["puan = 10", "puan = puan + 5", "print(puan)"], prompt: "Ekranda hangi sayı görünür?", options: ["10", "15", "20", "5"], answer: "15", explain: "10 + 5 = 15." },
    { tag: "Koşul (if)", title: "Sınav Geçme Kontrolü", lesson: "`if` satırındaki şart doğruysa altındaki blok çalışır.", code: ["notu = 65", "if notu >= 50:", "    print('Geçti')", "else:", "    print('Kaldı')"], prompt: "Ekrana ne yazılır?", options: ["Geçti", "Kaldı", "65", "Hata"], answer: "Geçti", explain: "65 >= 50 doğru olduğu için 'Geçti'." },
    { tag: "Değişken", title: "Metin Birleştirme", lesson: "Python'da `+` işareti iki metni yan yana birleştirir.", code: ["ad = 'Robot'", "print('Merhaba ' + ad)"], prompt: "Çıktı nedir?", options: ["Merhaba Robot", "Merhaba", "Robot", "Hata"], answer: "Merhaba Robot", explain: "İki metin birleşir." },
  ],
  2: [
    { tag: "Liste & Döngü", title: "En Büyük Sayı", lesson: "`for` döngüsü listedeki her elemanı sırayla gezer.", code: ["sayilar = [4, 12, 7, 19, 3]", "print(max(sayilar))"], prompt: "Ekran çıktısı nedir?", options: ["4", "12", "19", "7"], answer: "19", explain: "En büyük eleman 19'dur." },
    { tag: "Arama", title: "Binary Search (İkili Arama)", lesson: "Her adımda listeyi yarıya bölerek arama yapar.", prompt: "1.024 elemanlı sıralı listede hedef en fazla kaç adımda bulunur?", options: ["10", "100", "512", "1024"], answer: "10", explain: "log₂(1024) = 10 adım." },
    { tag: "Bitwise", title: "Mod (%) Hesabı", lesson: "`%` bölmeden kalanı verir.", code: ["print(29 % 6)"], prompt: "Sonuç nedir?", options: ["4", "5", "6", "1"], answer: "5", explain: "29 = 4×6 + 5." },
  ],
  3: [
    { tag: "Big-O", title: "Zaman Karmaşıklığı", lesson: "Dış döngü n, iç döngü 2'ye katlanıyorsa O(n log n) olur.", code: ["for (int i=0; i<n; i++)", "  for (int j=1; j<n; j*=2)", "    // O(1)"], prompt: "Karmaşıklık nedir?", options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"], answer: "O(n log n)", explain: "Dış n, iç log n kez döner." },
    { tag: "Recursion", title: "Fibonacci Çağrısı", lesson: "Özyinelemeli fonksiyon kendisini çağırır.", code: ["def fib(n):", "    return n if n<=1 else fib(n-1)+fib(n-2)", "print(fib(6))"], prompt: "`fib(6)` sonucu?", options: ["5", "8", "13", "6"], answer: "8", explain: "0,1,1,2,3,5,8 → 8." },
  ],
};

const CTF_BANK: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]> = {
  1: [
    { tag: "Siber Hijyen", title: "En Güçlü Şifre", lesson: "Büyük/küçük harf, rakam ve sembol içeren uzun şifreler güvenlidir.", prompt: "En güvenli şifre hangisidir?", options: ["12345678", "ahmet2010", "futbol123", "Rk!9#mQ2$pL"], answer: "Rk!9#mQ2$pL", explain: "Karmaşık ve uzun şifre kırması en zor olandır." },
    { tag: "Oltalama", title: "Phishing Tuzağı", lesson: "Panikletip şifre isteyen bilinmeyen linklere tıklanmaz.", prompt: "'Hesabın kapanacak, şifreni gir!' mesajında ne yapılır?", options: ["Linke tıkla", "Şifre yaz", "Sil / resmi uygulamadan bak", "Paylaş"], answer: "Sil / resmi uygulamadan bak", explain: "Resmi kurumlar mesajla şifre istemez." },
  ],
  2: [
    { tag: "Crypto", title: "Sezar Şifresi (-1)", lesson: "Her harfi alfabede 1 geri kaydır.", prompt: "`LPE` kelimesi 1 harf geri kaydırılırsa?", options: ["KOD", "KOL", "BOT", "SET"], answer: "KOD", explain: "L→K, P→O, E→D." },
    { tag: "Encoding", title: "Hex → Decimal", lesson: "0x1A = 1×16 + 10.", prompt: "`0x1A` onluk tabanda kaçtır?", options: ["24", "26", "28", "30"], answer: "26", explain: "16 + 10 = 26." },
  ],
  3: [
    { tag: "Web Sec", title: "SQL Injection", lesson: "Parametresiz sorgular girdiyle manipüle edilebilir.", prompt: "Klasik SQL Injection örneği hangisidir?", options: ["admin@site.com", "' OR '1'='1", "https://robotikkodla.com", "password123!"], answer: "' OR '1'='1", explain: "Koşulu her zaman doğru döndürür." },
    { tag: "XSS", title: "Cross-Site Scripting", lesson: "Güvenilmeyen HTML/JS kodunun tarayıcıda çalışmasıdır.", prompt: "Hangi girdi basit bir XSS testidir?", options: ["<script>alert(1)</script>", "SELECT *", "ping 8.8.8.8", "ls -la"], answer: "<script>alert(1)</script>", explain: "Input sanitize edilmezse script çalışır." },
  ],
};

const SYS_BANK: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]> = {
  1: [
    { tag: "Elektronik", title: "LED Koruma", lesson: "Direnç, LED'den geçen akımı sınırlar.", prompt: "LED yanmasın diye ne bağlanır?", options: ["Direnç", "Anten", "Hoparlör", "Ekran"], answer: "Direnç", explain: "220Ω–330Ω seri direnç gerekir." },
    { tag: "Sensör", title: "Uzaklık Ölçümü", lesson: "Ultrasonik sensör ses dalgasıyla mesafe ölçer.", prompt: "Engel mesafesini ölçen sensör?", options: ["Ultrasonik Sensör", "Buzzer", "LED", "Buton"], answer: "Ultrasonik Sensör", explain: "HC-SR04 2–400 cm ölçer." },
  ],
  2: [
    { tag: "Haberleşme", title: "I2C Protokolü", lesson: "I2C sadece SDA ve SCL (2 kablo) kullanır.", prompt: "2 kabloyla çoklu sensör bağlayan protokol?", options: ["I2C", "PWM", "ADC", "RS-232"], answer: "I2C", explain: "Adresleme ile çoklu cihaz destekler." },
    { tag: "Batarya", title: "3S LiPo Voltajı", lesson: "Her LiPo hücresi tam şarjda 4.2V'tur.", prompt: "3S LiPo tam şarjda yaklaşık kaç V?", options: ["3.7 V", "7.4 V", "12.6 V", "24 V"], answer: "12.6 V", explain: "3 × 4.2V = 12.6V." },
  ],
  3: [
    { tag: "PID", title: "Titreme Azaltma", lesson: "D (Türev) terimi hatanın değişim hızına tepki verir.", prompt: "Overshoot/salınımı azaltan PID terimi?", options: ["D (Türev)", "Sadece delay()", "Baud rate", "Pull-up"], answer: "D (Türev)", explain: "Frenleme etkisi yaparak dönüşü yumuşatır." },
    { tag: "ESP32", title: "Deep Sleep Modu", lesson: "IoT pilli projelerde enerji tasarrufu için kullanılır.", prompt: "ESP32 pille aylarca çalışsın diye ne kullanılır?", options: ["Deep Sleep", "delay(10)", "Sürekli Wi-Fi tarama", "LED hep açık"], answer: "Deep Sleep", explain: "Mikroamper seviyesinde güç çeker." },
  ],
};

const WEB_BANK: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]> = {
  1: [
    { tag: "HTML", title: "Ana Başlık Etiketi", lesson: "HTML'de en büyük ana başlık `<h1>` etiketidir.", prompt: "Bir sayfanın en önemli başlığı hangi etiketle yazılır?", options: ["<h1>", "<p>", "<div>", "<img>"], answer: "<h1>", explain: "`<h1>` ana başlığı ve SEO hiyerarşisini belirler." },
    { tag: "CSS", title: "Yazı Rengi", lesson: "CSS'te yazı rengi `color` özelliğiyle değişir.", prompt: "Metni mavi yapan CSS kodu?", options: ["color: blue;", "font: blue;", "text-bg: blue;", "margin: blue;"], answer: "color: blue;", explain: "`color` yazı rengini, `background` arka planı ayarlar." },
  ],
  2: [
    { tag: "CSS Layout", title: "Flexbox Yatay Hizalama", lesson: "`display: flex` öğeleri yan yana dizer.", prompt: "Flex öğelerini yatayda ortaya hizalayan özellik?", options: ["justify-content: center;", "text-wrap: none;", "float: middle;", "position: top;"], answer: "justify-content: center;", explain: "Ana eksende ortalama için `justify-content: center` kullanılır." },
    { tag: "JavaScript", title: "Değişmez Değişken", lesson: "JS'de sonradan değiştirilmeyecek değerler `const` ile tanımlanır.", prompt: "Değeri sabit kalacak bir değişken için hangisi kullanılır?", options: ["const", "var", "let", "if"], answer: "const", explain: "`const` yeniden atamayı engeller." },
  ],
  3: [
    { tag: "API", title: "HTTP Başarılı Yanıt", lesson: "Sunucu isteği sorunsuz işlediğinde 200 OK döner.", prompt: "REST API'de başarılı GET yanıt kodu nedir?", options: ["200", "404", "500", "301"], answer: "200", explain: "200=OK, 404=Bulunamadı, 500=Sunucu hatası." },
    { tag: "Async", title: "fetch() ve JSON", lesson: "`fetch()` sunucudan veri çekerken Promise döndürür.", prompt: "Asenkron isteği beklemek için hangi anahtar kelime kullanılır?", options: ["await", "break", "switch", "return"], answer: "await", explain: "`async` fonksiyon içinde `await fetch(...)` kullanılır." },
  ],
};

const GIT_BANK: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]> = {
  1: [
    { tag: "Git Temel", title: "Değişiklik Kaydetme", lesson: "`git commit` yapılan değişikliklere mesajlı kayıt noktası oluşturur.", prompt: "Değişiklikleri yerel depoda kaydetmek için hangi komut?", options: ["git commit -m 'mesaj'", "git delete", "git paint", "git exit"], answer: "git commit -m 'mesaj'", explain: "Commit proje geçmişinde güvenli bir nokta oluşturur." },
    { tag: "GitHub", title: "Uzak Sunucuya Gönderme", lesson: "`git push` yerel kayıtları GitHub'a yükler.", prompt: "Yerel commit'leri GitHub'a göndermek için?", options: ["git push", "git ls", "git open", "git stop"], answer: "git push", explain: "Push yükler, pull indirir." },
  ],
  2: [
    { tag: "Branch", title: "Yeni Dal (Branch)", lesson: "Ana kodu bozmadan yeni özellik denemek için dal açılır.", prompt: "Yeni bir geliştirme dalı açıp ona geçen komut?", options: ["git checkout -b ozellik", "git push --all", "git init", "git status"], answer: "git checkout -b ozellik", explain: "`-b` yeni dal oluşturur ve hemen geçiş yapar." },
    { tag: "Ignore", title: "Gizli Dosyaları Saklama", lesson: "`.env` veya `node_modules` gibi dosyalar repoya gönderilmez.", prompt: "Git'in yok sayacağı dosyalar nereye yazılır?", options: [".gitignore", "README.md", "index.html", "style.css"], answer: ".gitignore", explain: "Gizli şifreler ve gereksiz klasörler `.gitignore`'a eklenir." },
  ],
  3: [
    { tag: "Workflow", title: "Pull Request (PR)", lesson: "Takım çalışmasında kod ana dala birleştirilmeden önce incelenir.", prompt: "Bir branch'i `main`'e eklemeden önce inceleme istemeye ne denir?", options: ["Pull Request (PR)", "Hard Reset", "Force Push", "Clone"], answer: "Pull Request (PR)", explain: "PR kod incelemesi ve CI kontrolleri sağlar." },
    { tag: "Debug", title: "Değişiklikleri Görme", lesson: "`git status` değişen ve stage edilmemiş dosyaları listeler.", prompt: "Çalışma klasörünün güncel durumunu gösteren komut?", options: ["git status", "git tag", "git clean", "git mv"], answer: "git status", explain: "Hangi dosyaların değiştiğini anında gösterir." },
  ],
};

export function generateLiseWeek(week: number) {
  const rng = createRng(77000 + week * 313);
  const { tier } = getLiseTier(week);

  const pickQ = (bank: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]>, prefix: string): LiseQuestion => {
    const list = bank[tier];
    const q = list[(week + Math.floor(rng() * list.length)) % list.length];
    return { ...q, options: shuffle(rng, q.options), id: `${prefix}-${week}-${tier}`, week, tier };
  };

  // Dynamic SVG Bar Chart data science mission
  const vals = [12, 18, 24, 30, 16].map((v) => v + Math.floor(rng() * (tier * 8)));
  const maxV = Math.max(...vals);
  const maxLabel = ["Pzt", "Sal", "Çar", "Per", "Cum"][vals.indexOf(maxV)];
  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);

  const dataMission: LiseDataMission =
    tier === 1
      ? {
          id: `data-${week}`,
          week,
          tier,
          title: `${week}. Hafta • Grafikte En Yüksek Gün`,
          labels: ["Pzt", "Sal", "Çar", "Per", "Cum"],
          values: vals,
          prompt: "Sütun grafiğine göre sensör ölçümünün EN YÜKSEK olduğu gün hangisidir?",
          options: shuffle(rng, ["Pzt", "Sal", "Çar", "Per", "Cum"]).slice(0, 4).includes(maxLabel)
            ? shuffle(rng, ["Pzt", "Sal", "Çar", "Per", "Cum"]).slice(0, 4)
            : shuffle(rng, [maxLabel, "Pzt", "Sal", "Cum"].filter((v, i, a) => a.indexOf(v) === i)),
          answer: maxLabel,
          explain: `En yüksek çubuk ${maxLabel} günü (${maxV}).`,
        }
      : {
          id: `data-${week}`,
          week,
          tier,
          title: `${week}. Hafta • Veri Ortalaması`,
          labels: ["Pzt", "Sal", "Çar", "Per", "Cum"],
          values: vals,
          prompt: "Bu 5 günlük ölçüm verisinin aritmetik ortalaması yaklaşık kaçtır?",
          options: shuffle(rng, [String(avg), String(avg + 4), String(Math.max(1, avg - 5)), String(avg + 9)]),
          answer: String(avg),
          explain: `Toplam ${vals.reduce((a, b) => a + b, 0)} / 5 ≈ ${avg}.`,
        };

  return {
    algo: pickQ(ALGO_BANK, "la"),
    ctf: pickQ(CTF_BANK, "lc"),
    system: pickQ(SYS_BANK, "ls"),
    web: pickQ(WEB_BANK, "lw"),
    git: pickQ(GIT_BANK, "lg"),
    data: dataMission,
  };
}
