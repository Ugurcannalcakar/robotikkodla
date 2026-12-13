// Original, copyright-free per-category mini-lessons for robotikkodla.com

export interface CategoryLesson {
  title: string;
  visual: string;
  summary: string;
  exampleCode?: string[];
  bullets: string[];
  parentTip: string;
}

export const CATEGORY_LESSONS: Record<string, CategoryLesson> = {
  // ---- OKUL ÖNCESİ ----
  "Örüntü": {
    title: "Örüntü Nedir?",
    visual: "🔴 🔵 🔴 🔵 ❓",
    summary: "Aynı sırayla tekrar eden şekil, renk veya nesne dizisine örüntü denir.",
    bullets: [
      "Baştan başlayıp yüksek sesle okuyarak tekrarı yakala.",
      "İki veya üçlü grupları parmakla ayırmak işi kolaylaştırır.",
    ],
    parentTip: "Evde çatal-kaşık veya renkli oyuncaklarla kendi örüntünüzü kurabilirsiniz.",
  },
  "Eşleştirme": {
    title: "Eşleştirme & Hafıza",
    visual: "🃏 ↔️ 🃏",
    summary: "Kapalı kartların yerini aklında tutarak aynı olan çiftleri bulma oyunudur.",
    bullets: [
      "Her seferinde iki kart açılır.",
      "Farklı çıkarsa kartların yerini aklında tut ve bir sonraki turda eşini bul!",
    ],
    parentTip: "Çalışma belleğini ve dikkat süresini geliştirir.",
  },
  "Sayma": {
    title: "Sayma & Miktar",
    visual: "⭐ ⭐ ⭐ = 3",
    summary: "Her nesneye bir kez dokunup sırayla sayarak toplam sayıyı buluruz.",
    bullets: [
      "Acele etmeden soldan sağa doğru say.",
      "Aynı şekli iki kez saymamaya dikkat et.",
    ],
    parentTip: "Sesli ve parmakla işaret ederek saymayı teşvik edin.",
  },
  "Yön Bilgisi": {
    title: "Yönler & Ters Yön",
    visual: "⬆️ ⬇️ ⬅️ ➡️",
    summary: "Robotlar sadece gösterdiğimiz yönlere hareket eder.",
    bullets: [
      "Sağa ↔ Sola birbirinin tersidir.",
      "Yukarı ↔ Aşağı birbirinin tersidir.",
    ],
    parentTip: "Çocuğun kendi sağ/sol elini kullanarak pratik yapabilirsiniz.",
  },
  "Mini Döngü": {
    title: "Tekrar (Döngü) Mantığı",
    visual: "🔁 2 × 3",
    summary: "Aynı komutu birkaç kez söylemek yerine 'şu kadar kez tekrarla' deriz.",
    bullets: [
      "Robot 3 kez '2 adım' atarsa: 2 + 2 + 2 = 6 adım gider.",
      "Döngüler kodu kısa ve kolay anlaşılır yapar.",
    ],
    parentTip: "'2 kez zıpla, 3 kez alkışla' gibi gerçek oyunlarla pekiştirin.",
  },
  "Farklıyı Bul": {
    title: "Gruplama & Farklıyı Bul",
    visual: "🍎 🍌 🍓 🚗",
    summary: "Üç kart aynı ortak özelliğe sahiptir, biri ise başka gruba aittir.",
    bullets: [
      "Önce kartların adını söyle.",
      "Hangisi diğerlerine benzemiyor? Sebebini sesli anlat.",
    ],
    parentTip: "Doğru cevaptan sonra 'Neden?' diye sormak mantığı güçlendirir.",
  },
  "Sıralama": {
    title: "Algoritma & Sıra",
    visual: "1️⃣ ➡️ 2️⃣ ➡️ 3️⃣",
    summary: "Günlük işleri doğru sırayla yapmaya algoritma denir.",
    bullets: [
      "Önce ne yapılır, en son ne yapılır düşün.",
      "Sıra karışırsa iş istediğimiz gibi bitmez!",
    ],
    parentTip: "Sabah hazırlanırken adımları birlikte sıralayın.",
  },
  "Ayırma": {
    title: "Sınıflandırma (Gruplama)",
    visual: "🍎→Meyve | 🚗→Taşıt",
    summary: "Nesneleri ortak özelliklerine göre doğru kutuya ayırma becerisidir.",
    bullets: [
      "Canlı mı cansız mı? Uçar mı yüzer mi?",
      "Her kartın en belirgin özelliğine odaklan.",
    ],
    parentTip: "Kodlamadaki 'eğer-ise' kararının ilk adımıdır.",
  },
  "Robot Parçası": {
    title: "Robotun Temel Parçaları",
    visual: "🤖 🔋 👀 ⚙️",
    summary: "Robotlar da insanlar gibi enerjiye, gözlere (sensör) ve ayaklara (motor) ihtiyaç duyar.",
    bullets: [
      "Pil → Enerji verir. İşlemci → Karar veren beyindir.",
      "Sensör → Görür/duyar. Motor & Tekerlek → Hareket ettirir.",
    ],
    parentTip: "İnsan vücuduyla karşılaştırarak anlatmak çok kalıcı olur.",
  },

  // ---- İLKOKUL ----
  "Sayısal Örüntü": {
    title: "Sayısal Örüntü Kuralı",
    visual: "2 → 5 → 8 → ?",
    summary: "Sayı dizilerinde gizli bir artış, azalış veya kat kuralı vardır.",
    exampleCode: ["5 - 2 = +3", "8 - 5 = +3", "8 + 3 = 11"],
    bullets: [
      "Önce komşu sayıların farkına bak.",
      "Fark aynı değilse katlara (×2, ×3) veya sırayla değişen farklara bak.",
    ],
    parentTip: "İşlemleri küçük notlarla yazmak hatayı azaltır.",
  },
  "Döngü Mat.": {
    title: "Döngü Matematiği (TEKRARLA)",
    visual: "🔁",
    summary: "Bir döngü bloğu içindeki işlem parantezdeki sayı kadar tekrar çalışır.",
    exampleCode: ["puan = 2", "TEKRARLA (3 kez) { puan = puan + 4 }", "Sonuç: 2 + (3 × 4) = 14"],
    bullets: [
      "Önce döngünün toplam eklemesini hesapla (tekrar × artış).",
      "Varsa başlangıç değerini ekle, döngü sonrası satırları sırayla uygula.",
    ],
    parentTip: "Çarpma işlemi döngüleri çok hızlı çözmeyi sağlar.",
  },
  "Değişkenler": {
    title: "Değişken Kutusu",
    visual: "📦 skor = 10",
    summary: "Değişken, bilgisayarın hafızasında sayı saklayan etiketli bir kutudur.",
    exampleCode: ["skor = 5", "skor = skor + 3   (kutu: 8)", "skor = skor - 2   (kutu: 6)"],
    bullets: [
      "Her satırdan sonra kutudaki sayı güncellenir.",
      "Bir sonraki satır her zaman EN SON değeri kullanır.",
    ],
    parentTip: "Kâğıda bir kutu çizip değeri silip yeniden yazarak takip edebilirsiniz.",
  },
  "Mantık Kapısı": {
    title: "Mantık Kapıları (VE / VEYA / DEĞİL / XOR)",
    visual: "0 / 1 ⚡",
    summary: "Elektronik devreler karar vermek için mantık kapılarını kullanır.",
    exampleCode: [
      "VE:    1 VE 1 = 1  (diğerleri 0)",
      "VEYA:  0 VEYA 0 = 0 (en az biri 1 ise 1)",
      "DEĞİL: DEĞİL(0) = 1, DEĞİL(1) = 0",
      "XOR:   Farklıysa 1, aynıysa 0",
    ],
    bullets: [
      "Parantez varsa her zaman ÖNCE parantezin içini çöz.",
      "Çıkış sadece 0 (kapalı) veya 1 (açık) olabilir.",
    ],
    parentTip: "1'i 'Işık Açık', 0'ı 'Işık Kapalı' gibi düşünebilirsiniz.",
  },
  "İkili Kod (0/1)": {
    title: "İkili (Binary) Sayı Sistemi",
    visual: "16 - 8 - 4 - 2 - 1",
    summary: "Bilgisayarlar tüm sayıları 0 ve 1 ampullerini açıp kapatarak yazar.",
    exampleCode: ["9  = 8 + 1  → 1001", "12 = 8 + 4  → 1100"],
    bullets: [
      "En soldaki en büyük sayıdan başla.",
      "Hedef sayıyı aşmıyorsa ampulü aç (1) ve kalanı hesapla.",
    ],
    parentTip: "Her basamak sağdakinin 2 katıdır.",
  },
  "Koordinat Avı": {
    title: "Koordinat Düzlemi (x, y)",
    visual: "🎯 (x, y)",
    summary: "Scratch ve oyun motorlarında her nokta (x, y) ikilisiyle bulunur.",
    exampleCode: ["x → Soldan sağa (yatay)", "y → Aşağıdan yukarı (dikey)"],
    bullets: [
      "Her zaman önce x (yatay), sonra y (dikey) sayılır.",
      "(1, 1) noktası sol alt köşedir.",
    ],
    parentTip: "Satranç tahtası veya amiral battı oyunuyla aynı mantıktır.",
  },
  "Eğer-İse": {
    title: "Koşullu Karar (Eğer-İse-Değilse)",
    visual: "EĞER ❓ İSE ✅ DEĞİLSE ❌",
    summary: "Robotlar sensörden gelen bilgiye göre hangi komutu çalıştıracağına karar verir.",
    exampleCode: ["EĞER (pil < 20) İSE:", '  "Şarj Et"', "DEĞİLSE:", '  "Devam Et"'],
    bullets: [
      "Koşul doğruysa İSE bloğu çalışır.",
      "Koşul yanlışsa DEĞİLSE bloğu çalışır.",
    ],
    parentTip: "'Yağmur yağıyorsa şemsiye al, değilse alma' örneğini verebilirsiniz.",
  },
  "Robotik Bilgi": {
    title: "Temel Robotik & Elektronik",
    visual: "💡 🔋 ⚙️ 📡",
    summary: "Sensörler veri toplar, işlemci karar verir, motor/LED/buzzer tepki verir.",
    bullets: [
      "Direnç: LED'i aşırı akımdan korur.",
      "Mesafe Sensörü: Engelin uzaklığını ölçer.",
      "Servo Motor: Belirli bir açıya döner.",
    ],
    parentTip: "Günlük hayattaki otomatik kapı ve gece lambası örneklerini inceleyin.",
  },
  "Hata Avı": {
    title: "Hata Ayıklama (Debugging)",
    visual: "🐛 ➡️ 🔍 ➡️ ✅",
    summary: "Koddaki veya devredeki sorunu bulup düzeltmeye hata ayıklama denir.",
    bullets: [
      "Sorunun hangi parçada veya satırda oluştuğunu adım adım kontrol et.",
      "Her hata, doğruyu öğrenmek için harika bir ipucudur!",
    ],
    parentTip: "Profesyonel yazılımcılar da zamanlarının çoğunu hata düzelterek geçirir.",
  },
  "Akış Sırası": {
    title: "Algoritma Akışı",
    visual: "Başla → İşlem → Test → Bitiş",
    summary: "İyi bir algoritma net bir sırayla ilerler: anla, planla, kodla ve test et.",
    bullets: [
      "Kod yazmadan önce problemi anlamak ilk adımdır.",
      "Bitince mutlaka test edilip hatalar düzeltilir.",
    ],
    parentTip: "Yemek tarifi gibi net adımlar kurmayı deneyin.",
  },
  // ---- ORTAOKUL ----
  "Ohm Kanunu": {
    title: "Ohm Kanunu & LED Direnç Hesabı",
    visual: "I = (V - V_LED) / R",
    summary: "LED'ler üzerinden geçen akımı güvenli aralıkta (5–25 mA) tutmak için seri direnç bağlanır.",
    exampleCode: ["5V, 2V LED, 150Ω:", "I = (5 - 2) / 150 = 0.02 A = 20 mA"],
    bullets: [
      "Volt (V) düştükçe direnç (Ω) küçülebilir.",
      "1 A = 1000 mA dönüşümünü unutma.",
    ],
    parentTip: "Kaynak voltajı yüksekse daha büyük direnç gerekir.",
  },
  "Algoritma Arenası": {
    title: "Kod Çıktı Takibi (Trace)",
    visual: "for / while / [] / %",
    summary: "Kodu çalıştırmadan satır satır zihinde izleyip çıktıyı bulma becerisidir.",
    bullets: [
      "Dizilerde (array) ilk eleman her zaman [0] indeksindedir.",
      "% (mod) kalanı verir, range(n) 0'dan n-1'e kadar üretir.",
    ],
    parentTip: "Her döngü turunda değişken değerlerini kâğıda not edin.",
  },
  "Sensör Akademisi": {
    title: "Sensör Eşik & Karar Kontrolü",
    visual: "📡 → if (olcum <= esik)",
    summary: "Ultrasonik, LDR ve sıcaklık sensörlerinden okunan değer eşikle kıyaslanıp çıkış tetiklenir.",
    bullets: [
      "Önce karşılaştırma işaretine (<= veya >=) dikkat et.",
      "Koşul doğruysa ilk blok, yanlışsa else bloğu çalışır.",
    ],
    parentTip: "Otomatik kapı, park sensörü ve akıllı termostat aynı mantıkla çalışır.",
  },
};
