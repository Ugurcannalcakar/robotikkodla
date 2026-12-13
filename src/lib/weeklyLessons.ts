import { TOTAL_WEEKS, getDifficultyTier, type TrackId } from "./proceduralEngine";

export interface LessonSlide {
  badge: string;
  title: string;
  visual: string; // big emoji or short symbol string
  code?: string[]; // optional mini code/example lines
  text: string;
  tip: string;
}

export interface WeeklyLesson {
  week: number;
  title: string;
  summary: string;
  slides: LessonSlide[];
}

const PRESCHOOL_LESSONS: WeeklyLesson[] = [
  {
    week: 1,
    title: "Algoritma ve Sıra",
    summary: "İşleri doğru sırayla yapmaya algoritma denir.",
    slides: [
      { badge: "1/3 • Kavram", title: "Algoritma Nedir?", visual: "🧩➡️🎯", text: "Bir işi bitirmek için attığımız adımların sırasıdır. Önce ayakkabı mı giyilir, çorap mı? İşte buna algoritma denir!", tip: "Çocuğa 'Önce hangisi?' diye sorun." },
      { badge: "2/3 • Örnek", title: "Tekrarlayan Desenler", visual: "🔴 🔵 🔴 🔵 ❓", text: "Bir sırada hep aynı şeyler geliyorsa buna örüntü deriz. Kırmızı-mavi gidiyorsa sırada ne vardır?", tip: "Deseni yüksek sesle ritimle okuyun." },
      { badge: "3/3 • Görev", title: "Hazırsan Başlayalım!", visual: "🚀⭐", text: "Bu hafta 24 kısa oyun seni bekliyor. Yanlış yaparsan hiç üzülme, tekrar deneyebilirsin!", tip: "Her doğru cevapta yıldız kazanılır." },
    ],
  },
  {
    week: 2,
    title: "Yönleri Tanıyalım",
    summary: "Sağa, sola, yukarı ve aşağı hareket etmeyi keşfet.",
    slides: [
      { badge: "1/3 • Yönler", title: "4 Temel Yön", visual: "⬆️ ⬇️ ⬅️ ➡️", text: "Robotlar sadece bizim gösterdiğimiz yönlere gider. Okun ucunun nereye baktığına dikkat et!", tip: "Ellerle yönleri havada gösterin." },
      { badge: "2/3 • Sayma", title: "Adımları Tek Tek Say", visual: "🤖 1️⃣ 2️⃣ 3️⃣", text: "Nesnelere parmağınla dokunarak saymak hiç şaşırmamanı sağlar.", tip: "Yavaş ve sesli saymayı teşvik edin." },
      { badge: "3/3 • Hazır", title: "Başlayalım!", visual: "🎮✨", text: "Yönler ve sayma oyunlarıyla dolu 2. Hafta seni bekliyor!", tip: "İpucu butonunu istediğiniz an açabilirsiniz." },
    ],
  },
  {
    week: 3,
    title: "Tekrar (Döngü) Zamanı",
    summary: "Aynı işi birkaç kez yapmak yerine kısaca söyle!",
    slides: [
      { badge: "1/3 • Döngü", title: "Tekrar Nedir?", visual: "🔁 2️⃣", text: "İki kez zıplamak, bir döngüdür! Robotlar aynı komutu tekrar tekrar yapmayı çok sever.", tip: "Evde '3 kez alkışla' oyunu oynayın." },
      { badge: "2/3 • Grup", title: "Farklı Olanı Bul", visual: "🍎 🍌 🍓 🚗", text: "Üç kart birbirine benzer, biri farklı gruptandır. Hangisi buraya ait değil?", tip: "Ortak özelliği birlikte söyleyin." },
      { badge: "3/3 • Hazır", title: "3. Hafta Başlıyor!", visual: "🌟🤖", text: "Döngü ve gruplama görevlerinde başarılar!", tip: "Bitirdiğinizde ilerleme çubuğu dolar." },
    ],
  },
  {
    week: 4,
    title: "İkili ve Üçlü Örüntüler",
    summary: "Artık daha uzun örüntü kurallarını çözebilirsin.",
    slides: [
      { badge: "1/3 • Kural", title: "A-A-B Kuralı", visual: "⭐ ⭐ 🌙 ⭐ ⭐ ❓", text: "Bazen aynı şekil arka arkaya iki kez gelir. Baştan okuyarak kuralı yakala!", tip: "Grupları parmakla ayırabilirsiniz." },
      { badge: "2/3 • Dikkat", title: "Gözlerinle Kontrol Et", visual: "👀✨", text: "Seçim yapmadan önce tüm seçeneklere bir kez göz atmak işini kolaylaştırır.", tip: "Acele etmeden düşünün." },
      { badge: "3/3 • Hazır", title: "Kolay Seviye Finali!", visual: "🏆🎉", text: "4. Haftayı bitirince Orta seviyeye geçeceksin!", tip: "Harika gidiyorsunuz!" },
    ],
  },
];

const PRIMARY_LESSONS: WeeklyLesson[] = [
  {
    week: 1,
    title: "Algoritma & Sayısal Örüntü",
    summary: "Kuralları fark et, döngü ve değişken mantığına ilk adımı at.",
    slides: [
      { badge: "1/3 • Örüntü", title: "Kuralı Yakala", visual: "2 → 4 → 6 → ?", code: ["Fark: +2, +2, +2", "Sıradaki sayı: 8"], text: "Sayılar belirli bir kurala göre artıyor veya azalıyor. Komşu iki sayı arasındaki farkı bulmak yeterli!", tip: "Artış her adımda aynı mı kontrol edin." },
      { badge: "2/3 • Döngü", title: "TEKRARLA Bloğu", visual: "🔁", code: ["puan = 0", "TEKRARLA (3 kez) {", "  puan = puan + 2", "}"], text: "Aynı komutu alt alta yazmak yerine döngü kullanırız. 3 kez 2 eklersek sonuç 6 olur!", tip: "Parantez içindeki sayı tekrar sayısıdır." },
      { badge: "3/3 • İkili Kod", title: "Bilgisayarlar 0 ve 1 Görür", visual: "💡 0 / 1", code: ["1 = Açık (Işık yanar)", "0 = Kapalı (Işık söner)"], text: "Bilgisayarlardaki her sayı, yazı ve resim sadece 0 ve 1 sinyallerinden oluşur!", tip: "Ampulleri açıp kapatarak hedef sayıya ulaş." },
    ],
  },
  {
    week: 2,
    title: "Değişken Kutusu & Mantık",
    summary: "Değişkenler sayıları saklar; VE/VEYA karar verir.",
    slides: [
      { badge: "1/3 • Değişken", title: "İçinde Sayı Saklayan Kutu", visual: "📦 = 5", code: ["skor = 5", "skor = skor + 3  →  8"], text: "Değişkeni üzerine isim yazılmış bir kutu gibi düşün. Her işlemde içindeki sayı güncellenir.", tip: "Her satırdan sonra yeni değeri aklında tut." },
      { badge: "2/3 • Mantık", title: "VE / VEYA Kapıları", visual: "⚡", code: ["1 VE 1 = 1  (İkisi de şart!)", "1 VEYA 0 = 1 (Biri yeterli!)"], text: "VE kapısında sonucun 1 olması için iki giriş de 1 olmalı. VEYA kapısında en az biri 1 ise yeterlidir.", tip: "VE daha seçici, VEYA daha esnektir." },
      { badge: "3/3 • Koordinat", title: "x ve y Konumu", visual: "🎯 (x, y)", code: ["x → Soldan sağa", "y → Aşağıdan yukarı"], text: "Scratch ve robot haritalarında her nokta iki sayıyla gösterilir: önce x, sonra y!", tip: "Önce yatay, sonra dikey say." },
    ],
  },
  {
    week: 3,
    title: "Hızlı Hesap & Kural Takibi",
    summary: "Döngülerde ve değişkenlerde adım adım iz sürme (trace).",
    slides: [
      { badge: "1/3 • Trace", title: "Bilgisayar Gibi Düşün", visual: "🧠➡️💻", code: ["adim = 4", "adim = adim + 5  (9)", "adim = adim - 2  (7)"], text: "Kodları kafadan atlamak yerine satır satır çalıştırıp her adımı takip etmeye 'iz sürme' denir.", tip: "Gerekirse parmak veya kâğıt kullan." },
      { badge: "2/3 • Binary", title: "8 - 4 - 2 - 1 Tablosu", visual: "8️⃣ 4️⃣ 2️⃣ 1️⃣", code: ["5 = 4 + 1  →  0101", "10 = 8 + 2 →  1010"], text: "İkili kodda her basamak sağdakinin 2 katıdır. Büyük sayıdan başlayarak hedefi kurabilirsin!", tip: "Hedef sayıyı aşmadan en büyük ampulü aç." },
      { badge: "3/3 • Hazır", title: "24 Karma Görev!", visual: "🚀🔥", text: "Bu hafta öğrendiğin tüm konuları karışık olarak pekiştireceğiz!", tip: "İpucu butonunu istediğin an açabilirsin." },
    ],
  },
  {
    week: 4,
    title: "Kolay Seviye Ustası",
    summary: "Artık tüm temel kavramları bir arada kullanıyorsun!",
    slides: [
      { badge: "1/3 • Strateji", title: "Önce Küçük Parçaya Böl", visual: "🧩✂️", text: "Büyük görünen bir kod sorusunu küçük parçalara bölersen çözmesi çok kolaylaşır.", tip: "Buna 'ayrıştırma' (decomposition) denir." },
      { badge: "2/3 • Kontrol", title: "Hatalardan Öğren", visual: "🔍✨", text: "Programcılar her gün hata yapar ve düzeltir. Kırmızı işaret sadece 'bir daha dene' demektir!", tip: "Açıklamaları okuyarak mantığı yakala." },
      { badge: "3/3 • Hedef", title: "Orta Seviyeye Hazırlık", visual: "🏆🌟", text: "4. Haftayı bitirince 16'lık ikili kod, 4×4 koordinat ve DEĞİL kapısı açılacak!", tip: "Başarılar şampiyon!" },
    ],
  },
];

export function getWeeklyLesson(
  track: TrackId,
  week: number,
  totalWeeks: number = TOTAL_WEEKS
): WeeklyLesson {
  const tier = getDifficultyTier(week, totalWeeks);
  if (track === "okul-oncesi") {
    const exact = PRESCHOOL_LESSONS.find((l) => l.week === tier);
    if (exact) return { ...exact, week, title: `${week}. Hafta • ${exact.title}` };
    if (tier <= 8) {
      return {
        week,
        title: `${week}. Hafta • Ters Yön & Daha Uzun Örüntü`,
        summary: "Artık ters yönleri ve üçlü örüntü kurallarını keşfediyoruz.",
        slides: [
          { badge: "1/3 • Ters Yön", title: "Karşı Tarafı Bul", visual: "⬅️ ↔️ ➡️", text: "Bir ok sağa bakıyorsa tersi soldur. Yukarı bakıyorsa tersi aşağıdır!", tip: "Çocuğun kendi sağ/sol elini kullanın." },
          { badge: "2/3 • Örüntü", title: "A-B-C Dizisi", visual: "🍎 🍌 🍇 🍎 🍌 ❓", text: "Üç farklı şekil sırayla tekrar ediyor. İlk üçlüyü bulup sıradakini tahmin et!", tip: "Renk veya isimle ritim tutun." },
          { badge: "3/3 • Hazır", title: "Orta Seviye Görevler", visual: "⭐🚀", text: `Harika ilerliyorsun! ${week}. Hafta için 24 oyun seni bekliyor.`, tip: "Her gün 5–6 oyun oynamak çok verimlidir." },
        ],
      };
    }
    return {
      week,
      title: `${week}. Hafta • Süper Robot Ustası`,
      summary: "İleri seviye dikkat, döngü ve algoritma görevleri!",
      slides: [
        { badge: "1/3 • Süper Döngü", title: "Birden Fazla Adım", visual: "🤖 2️⃣ × 4️⃣", text: "Robot her tekrarda 2 adım atıyorsa her defasında ikişer saymayı unutma!", tip: "Parmakla ikişer ritmik sayma yapın." },
        { badge: "2/3 • Odak", title: "Sakin ve Dikkatli Ol", visual: "🧠🌟", text: "Zor sorularda durup düşünmek en büyük süper güçtür!", tip: "Birlikte konuşarak çözün." },
        { badge: "3/3 • Final", title: "Şampiyonluk Haftası!", visual: "🏆🎉", text: `${week}. Haftanın 24 göreviyle ustalığını göster!`, tip: "Tebrikler!" },
      ],
    };
  }

  if (track === "ortaokul") {
    if (tier <= 4) {
      return {
        week,
        title: `${week}. Hafta • Sensörler, Ohm Kanunu & Temel Kodlama`,
        summary: "Arduino C++ / MicroPython temelleri, eşik kontrolü ve LED koruma.",
        slides: [
          { badge: "1/3 • Elektronik", title: "Ohm Kanunu: I = (V - 2V) / R", visual: "🔋 → ━━ → 💡", code: ["5V kaynak, 2V LED, 150Ω direnç:", "I = (5 - 2) / 150 = 20 mA (Güvenli!)"], text: "LED'ler dirençsiz bağlanırsa aşırı akımdan yanar. Doğru direnç akımı 5–25 mA aralığında tutar!", tip: "Kaynak voltajı büyüdükçe direnç (Ω) değeri de büyür." },
          { badge: "2/3 • Sensör", title: "Koşullu Karar (if / else)", visual: "📡 → if → ⚡", code: ["if (olcum <= esik) { alarm(); }", "else { devamEt(); }"], text: "Ultrasonik mesafe, LDR ışık ve sıcaklık sensörleri sayısal değer üretir; kodumuz bu değeri eşikle kıyaslar.", tip: "Önce ölçümü, sonra operatörü (<= veya >=) kontrol et." },
          { badge: "3/3 • Hata Avı", title: "Derleme ve Donanım Kontrolü", visual: "🐛 → 🔍 → ✅", text: "C++'ta `pinMode(OUTPUT)`, `;` ve `analogRead()` gibi temel detaylar hatasız devrenin anahtarıdır!", tip: "Hazırsan 24 Ortaokul görevine başla." },
        ],
      };
    }
    if (tier <= 8) {
      return {
        week,
        title: `${week}. Hafta • Döngüler, Diziler & Mantık Kapıları`,
        summary: "for/while iz sürme, dizi indeksleri ve bileşik mantık devreleri.",
        slides: [
          { badge: "1/3 • Döngüler", title: "for ve while İz Sürme", visual: "🔁 i = 0..n", code: ["int t = 0;", "for (int i=1; i<=4; i++) t += i; // 10"], text: "Döngü sayacını ve değişkenin her turdaki yeni değerini adım adım takip etmeyi öğreniyoruz.", tip: "Python range(4) → 0,1,2,3 (4 tur)." },
          { badge: "2/3 • Mantık", title: "XOR, NAND, NOR & Parantezler", visual: "(A VE B) VEYA C", code: ["XOR: Farklıysa 1", "NAND: AND tersi  |  NOR: OR tersi"], text: "Parantez varsa her zaman önce parantez içi hesaplanır.", tip: "1 = Açık, 0 = Kapalı gibi düşünebilirsin." },
          { badge: "3/3 • Diziler", title: "0 Tabanlı İndeks", visual: "[0] [1] [2] [3]", text: "Dizilerde (array/list) ilk eleman her zaman 0 numaralı indekstedir!", tip: "Hazırsan orta seviye 24 göreve başla." },
        ],
      };
    }
    return {
      week,
      title: `${week}. Hafta • İleri Algoritma & Donanım Mühendisliği`,
      summary: "PWM pinleri, ortak GND, ikili dönüşüm ve ileri kod analizi.",
      slides: [
        { badge: "1/3 • Donanım", title: "PWM (~) ve Ortak GND", visual: "GND ↔ GND", code: ["Uno PWM pinleri: 3, 5, 6, 9, 10, 11", "Harici güç GND'si Arduino GND'sine bağlanır!"], text: "Servo motor ve parlaklık ayarı (analogWrite) sadece PWM destekli pinlerde çalışır.", tip: "5V ile GND asla doğrudan bağlanmaz!" },
        { badge: "2/3 • Binary", title: "6-Bit İkili Sistem & 0b Öneki", visual: "32-16-8-4-2-1", code: ["0b1011 = 8 + 0 + 2 + 1 = 11"], text: "C++ ve Python'da ikili sayılar `0b` önekiyle yazılır. 6 bitle 0–63 arası tüm sayılar temsil edilir.", tip: "En yüksek basamaktan başlayarak topla." },
        { badge: "3/3 • Usta Modu", title: "24 İleri Ortaokul Görevi!", visual: "🏆🚀", text: "Zorluk zirvede! Hızlı ve doğru çözerek Haftanın En İyileri tablosunda liderliği kap!", tip: "Başarılar mühendis!" },
      ],
    };
  }

  const exact = PRIMARY_LESSONS.find((l) => l.week === tier);
  if (exact) return { ...exact, week, title: `${week}. Hafta • ${exact.title}` };
  if (tier <= 8) {
    return {
      week,
      title: `${week}. Hafta • Orta Seviye Algoritma`,
      summary: "DEĞİL kapısı, ×2 örüntüler, 5-bit ikili kod ve 4×4 koordinat!",
      slides: [
        { badge: "1/3 • Yeni Kapı", title: "DEĞİL (NOT) Kapısı", visual: "🔄", code: ["DEĞİL (0) = 1", "DEĞİL (1) = 0"], text: "DEĞİL kapısı gelen sinyalin tam tersini çıkarır. Çok kolay ve çok güçlüdür!", tip: "0 görürsen 1, 1 görürsen 0 seç." },
        { badge: "2/3 • 5-Bit", title: "16 Ampulü Açıldı!", visual: "16-8-4-2-1", code: ["19 = 16 + 2 + 1", "24 = 16 + 8"], text: "Artık 31'e kadar tüm sayıları ikili kodla oluşturabilirsin!", tip: "Hedef 16 veya büyükse ilk düğmeyi aç." },
        { badge: "3/3 • Örüntü", title: "Azalma & İki Katı (×2)", visual: "3 → 6 → 12 → ?", code: ["×2 kuralı veya -3/-5 azalış"], text: "Bazı diziler büyümek yerine azalır ya da her adımda 2 ile çarpılır!", tip: "Artış aynı değilse katlara bak." },
      ],
    };
  }
  return {
    week,
    title: `${week}. Hafta • İleri Seviye Mühendis`,
    summary: "XOR kapısı, karma örüntü, çıkarma içeren döngüler ve 5×5 koordinat!",
    slides: [
      { badge: "1/3 • Yeni Kapı", title: "XOR Kapısı", visual: "⚡", code: ["1 XOR 0 = 1  (Farklı → 1)", "1 XOR 1 = 0  (Aynı → 0)"], text: "XOR kapısında iki giriş birbirinden FARKLIYSA sonuç 1, aynıysa sonuç 0 olur!", tip: "Kısaca: 'Farklıysa 1!'" },
      { badge: "2/3 • Karma Kural", title: "İki Farklı Artış", visual: "2 → 5 → 12 → 15 → ?", code: ["+3, +7, +3, +7 ..."], text: "İleri örüntülerde kural sırayla iki farklı sayı ekleyerek ilerleyebilir.", tip: "Farkları yan yana yazarak deseni gör." },
      { badge: "3/3 • Usta Modu", title: "24 İleri Görev Hazır!", visual: "🏆🤖", text: `${week}. Hafta ile gerçek bir yazılımcı gibi düşünmeye devam et!`, tip: "Harika bir tempo!" },
    ],
  };
}
