export type GradeLevelKey = "ilkokul" | "ortaokul" | "lise";

export interface GradeScene {
  id: string;
  title: string;
  durationSec: number;
  narration: string;
  subtitle: string;
  codeLines: string[];
  activeLine: number;
  // Visual state
  metricLabel?: string;
  metricValue?: number; // 0..100
  highlightIdx?: number;
  binaryBits?: number[]; // e.g. [1, 0, 1, 0]
  servoDeg?: number; // 0..180
  lampOn?: boolean;
  neuronFired?: boolean;
  gitStage?: number; // 1..3
}

export interface GradeVideoLesson {
  id: string;
  grade: GradeLevelKey;
  badge: string;
  title: string;
  duration: string;
  visualKind:
    | "blocks"
    | "binary"
    | "lamp"
    | "servo"
    | "neuron"
    | "cyber"
    | "git"
    | "ohm"
    | "line"
    | "grid"
    | "drone";
  description: string;
  whyLearn?: string;
  whatToDo?: string;
  gameHref?: string;
  scenes: GradeScene[];
  quiz: {
    question: string;
    options: string[];
    correctIdx: number;
  };
}

export const GRADE_VIDEO_LESSONS: Record<GradeLevelKey, GradeVideoLesson[]> = {
  ilkokul: [
    {
      id: "ilk-blocks",
      grade: "ilkokul",
      badge: "Blok Kodlama",
      title: "1. Bloklarla Rota & Döngü Gücü",
      duration: "0:24",
      visualKind: "blocks",
      description: "Scratch mantığında adım adım ilerleme ve 3x tekrar bloğu.",
      scenes: [
        {
          id: "ib1",
          title: "Plan Yap",
          durationSec: 8,
          narration:
            "Merhaba genç yazılımcı! Karakterimizi hedefe götürmek için blokları alt alta dizeriz. Aynı hareketi 3 kez yapacaksak 3x Tekrar bloğu işimizi çok kısaltır!",
          subtitle: "3x Tekrar bloğu aynı komutu 3 kere çalıştırır.",
          codeLines: ["Başla", "3x Tekrarla {", "  İleri Git", "}", "Sağa Dön"],
          activeLine: 1,
          metricLabel: "Adım",
          metricValue: 20,
        },
        {
          id: "ib2",
          title: "Döngü Çalışıyor",
          durationSec: 8,
          narration:
            "Bak! İleri Git bloğu şu an 3 kez üst üste çalıştı ve karakterimiz yolun sonuna geldi.",
          subtitle: "Döngü 3 turu tamamladı!",
          codeLines: ["Başla", "3x Tekrarla {", "  İleri Git", "}", "Sağa Dön"],
          activeLine: 2,
          metricLabel: "Adım",
          metricValue: 75,
        },
        {
          id: "ib3",
          title: "Dönüş ve Bitiş",
          durationSec: 8,
          narration: "Son adımda Sağa Dön bloğu çalıştı ve hedefe ulaştık!",
          subtitle: "Görev tamamlandı! Daha az blok = daha temiz kod.",
          codeLines: ["Başla", "3x Tekrarla {", "  İleri Git", "}", "Sağa Dön"],
          activeLine: 4,
          metricLabel: "Başarı",
          metricValue: 100,
        },
      ],
      quiz: {
        question: "4 kere 'İleri Git' yazmak yerine hangi bloğu kullanırız?",
        options: ["4x Tekrarla", "Durdur", "Sesi Kapat"],
        correctIdx: 0,
      },
    },
    {
      id: "ilk-cond",
      grade: "ilkokul",
      badge: "Eğer-İse",
      title: "2. Akıllı Karar: Eğer-İse",
      duration: "0:24",
      visualKind: "lamp",
      description: "Robotların çevreye bakarak nasıl karar verdiğini öğren.",
      scenes: [
        {
          id: "ic1",
          title: "Koşulu Oku",
          durationSec: 8,
          narration:
            "Robotlar 'Eğer' kelimesiyle karar verir. Eğer hava karanlıksa lambayı yak, değilse söndür!",
          subtitle: "Gündüz: Koşul yanlış olduğu için lamba kapalı.",
          codeLines: [
            "EĞER (Hava Karanlık) İSE",
            "  Lambayı Yak()",
            "DEĞİLSE",
            "  Lambayı Kapat()",
          ],
          activeLine: 3,
          lampOn: false,
          metricLabel: "Işık",
          metricValue: 90,
        },
        {
          id: "ic2",
          title: "Gece Oldu!",
          durationSec: 8,
          narration:
            "Şimdi hava karardı! Eğer koşulu doğru olduğu için robot hemen Lambayı Yak komutunu çalıştırdı.",
          subtitle: "Gece: Koşul sağlandı → Lamba YANDI!",
          codeLines: [
            "EĞER (Hava Karanlık) İSE",
            "  Lambayı Yak()",
            "DEĞİLSE",
            "  Lambayı Kapat()",
          ],
          activeLine: 1,
          lampOn: true,
          metricLabel: "Işık",
          metricValue: 15,
        },
      ],
      quiz: {
        question: "Yağmur yağıyorsa şemsiye aç, yoksa şapka tak kuralında güneşli havada ne yaparız?",
        options: ["Şemsiye açarız", "Şapka takarız", "İkisini de atarız"],
        correctIdx: 1,
      },
    },
    {
      id: "ilk-binary",
      grade: "ilkokul",
      badge: "İkili Kod",
      title: "3. Bilgisayarların Dili: 0 ve 1",
      duration: "0:24",
      visualKind: "binary",
      description: "8-4-2-1 ampullerini yakıp söndürerek sayıları nasıl yazarız?",
      scenes: [
        {
          id: "ibn1",
          title: "Ampuller Kapalı = 0",
          durationSec: 8,
          narration:
            "Bilgisayarlar sadece 0 ve 1'den anlar! Ampul kapalıysa 0, yanıyorsa 1 demektir.",
          subtitle: "0 = Kapalı (Sönük) • 1 = Açık (Yanık)",
          codeLines: ["8'lik Ampul: 0", "4'lük Ampul: 0", "2'lik Ampul: 0", "1'lik Ampul: 0"],
          activeLine: 0,
          binaryBits: [0, 0, 0, 0],
          metricLabel: "Sayı",
          metricValue: 0,
        },
        {
          id: "ibn2",
          title: "5 Sayısını Yapalım!",
          durationSec: 8,
          narration:
            "5 sayısını yapmak için 4'lük ve 1'lik ampulleri yakarız. 4 artı 1 eşittir 5! İkili kodu: 0 1 0 1.",
          subtitle: "4 + 1 = 5 → İkili Kodu: 0101",
          codeLines: ["8'lik Ampul: 0", "4'lük Ampul: 1 (+4)", "2'lik Ampul: 0", "1'lik Ampul: 1 (+1)"],
          activeLine: 1,
          binaryBits: [0, 1, 0, 1],
          metricLabel: "Sayı",
          metricValue: 5,
        },
      ],
      quiz: {
        question: "8-4-2-1 ampullerinden sadece 8 ve 2 yanarsa (1010) toplam kaç olur?",
        options: ["10", "6", "12"],
        correctIdx: 0,
      },
    },
    {
      id: "ilk-vars",
      grade: "ilkokul",
      badge: "Değişken & Koordinat",
      title: "4. Değişken Kutusu & (x, y) Avı",
      duration: "0:22",
      visualKind: "blocks",
      description: "Skor değişkenini artırma ve x-y haritasında yer bulma.",
      scenes: [
        {
          id: "iv1",
          title: "Puan Kutusu",
          durationSec: 8,
          narration:
            "Değişkeni içinde sayı saklayan bir kutu gibi düşün! Başta puan kutumuzda 10 var.",
          subtitle: "puan = 10",
          codeLines: ["puan = 10", "puan = puan + 5", "x = 3, y = 2"],
          activeLine: 0,
          metricLabel: "Puan",
          metricValue: 10,
        },
        {
          id: "iv2",
          title: "Kutu Güncellendi!",
          durationSec: 8,
          narration:
            "Yıldız toplayınca kutuya 5 daha ekledik! Artık puan kutumuzda 15 yazıyor.",
          subtitle: "puan = 10 + 5 → 15",
          codeLines: ["puan = 10", "puan = puan + 5", "x = 3, y = 2"],
          activeLine: 1,
          metricLabel: "Puan",
          metricValue: 15,
        },
      ],
      quiz: {
        question: "can = 3 iken 'can = can - 1' çalışırsa yeni değer kaç olur?",
        options: ["4", "2", "0"],
        correctIdx: 1,
      },
    },
  ],
  ortaokul: [
    {
      id: "ort-ohm",
      grade: "ortaokul",
      badge: "Elektronik Lab",
      title: "1. Ohm Kanunu: V = I × R",
      duration: "0:24",
      visualKind: "ohm",
      description: "Voltaj, akım ve direncin LED parlaklığını nasıl etkilediğini gör.",
      scenes: [
        {
          id: "oo1",
          title: "Düşük Direnç = Yüksek Akım",
          durationSec: 8,
          narration:
            "Ohm kanununa göre akım, voltaj bölü dirençtir. Direnci küçük seçersek devreden yüksek akım geçer ve LED çok parlak yanar!",
          subtitle: "5V / 220Ω = 22.7 mA → İdeal LED parlaklığı",
          codeLines: ["V = 5.0 Volt", "R = 220 Ohm", "I = V / R (22.7 mA)", "LED = PARLAK"],
          activeLine: 2,
          metricLabel: "Akım (mA)",
          metricValue: 80,
          lampOn: true,
        },
        {
          id: "oo2",
          title: "Yüksek Direnç = Sönük LED",
          durationSec: 8,
          narration:
            "Direnci 2200 Ohm'a çıkarırsak akım 10 kat düşer ve LED neredeyse söner.",
          subtitle: "5V / 2200Ω = 2.2 mA → Akım çok azaldı!",
          codeLines: ["V = 5.0 Volt", "R = 2200 Ohm", "I = V / R (2.2 mA)", "LED = SÖNÜK"],
          activeLine: 2,
          metricLabel: "Akım (mA)",
          metricValue: 18,
          lampOn: false,
        },
      ],
      quiz: {
        question: "Voltaj sabitken direnci (R) artırırsak devredeki akım (I) nasıl değişir?",
        options: ["Artar", "Azalır", "Değişmez"],
        correctIdx: 1,
      },
    },
    {
      id: "ort-servo",
      grade: "ortaokul",
      badge: "Servo & PWM",
      title: "2. Servo Motor Kontrolü (0°–180°)",
      duration: "0:24",
      visualKind: "servo",
      description: "Robot kol ve bariyerlerde açılı hareket sağlayan PWM sinyali.",
      scenes: [
        {
          id: "os1",
          title: "Başlangıç Açısı (0°)",
          durationSec: 8,
          narration:
            "Standart servo motorlar 0 ile 180 derece arasında hassas açı yapar. Şu an bariyerimiz 0 derecede kapalı.",
          subtitle: "myServo.write(0); → Kapalı",
          codeLines: ["#include <Servo.h>", "myServo.attach(9);", "myServo.write(0);", "myServo.write(90);"],
          activeLine: 2,
          servoDeg: 0,
          metricLabel: "Açı",
          metricValue: 0,
        },
        {
          id: "os2",
          title: "90° Bariyer Açıldı!",
          durationSec: 8,
          narration:
            "myServo.write(90) komutuyla PWM darbe genişliği değişti ve servo kolu tam 90 derece dik konuma döndü!",
          subtitle: "myServo.write(90); → Bariyer Açık!",
          codeLines: ["#include <Servo.h>", "myServo.attach(9);", "myServo.write(0);", "myServo.write(90);"],
          activeLine: 3,
          servoDeg: 90,
          metricLabel: "Açı",
          metricValue: 90,
        },
      ],
      quiz: {
        question: "Arduino'da bir servoyu tam orta konuma (90°) getirmek için hangi komut yazılır?",
        options: ["servo.write(90);", "digitalWrite(90);", "delay(90);"],
        correctIdx: 0,
      },
    },
    {
      id: "ort-sensor",
      grade: "ortaokul",
      badge: "Sensör & IoT",
      title: "3. Akıllı Sensör Eşik Değeri & IoT",
      duration: "0:24",
      visualKind: "lamp",
      description: "LDR ve DHT11 sensörlerinden gelen analog veriyi eşikle yönetme.",
      scenes: [
        {
          id: "oi1",
          title: "Analog Veri Okuma",
          durationSec: 8,
          narration:
            "Arduino analog pinleri 0 ile 1023 arasında değer okur. Sensör verisi belirlediğimiz eşik aralığının dışına çıkarsa sistem otomatik tepki verir.",
          subtitle: "analogRead(A0) → 0..1023 arası ölçüm",
          codeLines: ["int val = analogRead(A0);", "if (val < 300) {", "  digitalWrite(LED, HIGH);", "}"],
          activeLine: 0,
          lampOn: false,
          metricLabel: "Sensör",
          metricValue: 72,
        },
        {
          id: "oi2",
          title: "Eşik Tetiklendi!",
          durationSec: 8,
          narration:
            "Değer 300'ün altına düştüğünde röle veya LED aktifleşir ve IoT panosuna uyarı gider.",
          subtitle: "Koşul sağlandı: LED ve IoT uyarısı aktif!",
          codeLines: ["int val = analogRead(A0);", "if (val < 300) {", "  digitalWrite(LED, HIGH);", "}"],
          activeLine: 2,
          lampOn: true,
          metricLabel: "Sensör",
          metricValue: 22,
        },
      ],
      quiz: {
        question: "Arduino'da analogRead() fonksiyonu kaç ile kaç arasında değer döndürür?",
        options: ["0–1023", "0–10", "0–50"],
        correctIdx: 0,
      },
    },
  ],
  lise: [
    {
      id: "lis-neuron",
      grade: "lise",
      badge: "Yapay Zekâ",
      title: "1. Yapay Nöron (Perceptron) Matematiği",
      duration: "0:24",
      visualKind: "neuron",
      description: "Girdiler, ağırlıklar (w), bias (b) ve aktivasyon eşiği nasıl çalışır?",
      scenes: [
        {
          id: "ln1",
          title: "Ağırlıklı Toplam (z)",
          durationSec: 8,
          narration:
            "Bir yapay nöron her girdiyi kendi ağırlığıyla çarpar ve bias değerini ekler: z eşittir w1 çarpı x1 artı w2 çarpı x2 artı b.",
          subtitle: "z = (w1·x1) + (w2·x2) + b",
          codeLines: [
            "z = (w1 * x1) + (w2 * x2) + b",
            "if z >= 0: output = 1  # Atesle!",
            "else: output = 0",
          ],
          activeLine: 0,
          neuronFired: false,
          metricLabel: "Skor (z)",
          metricValue: 35,
        },
        {
          id: "ln2",
          title: "Aktivasyon: Nöron Ateşlendi!",
          durationSec: 8,
          narration:
            "Toplam skor z sıfır veya üzerindeyse aktivasyon fonksiyonu 1 üretir ve nöron ateşlenir! Sınıflandırma modelleri tam olarak bu karar sınırını öğrenir.",
          subtitle: "z = +1.4 ≥ 0 → Çıktı: 1 (Aktif)",
          codeLines: [
            "z = (w1 * x1) + (w2 * x2) + b",
            "if z >= 0: output = 1  # Atesle!",
            "else: output = 0",
          ],
          activeLine: 1,
          neuronFired: true,
          metricLabel: "Skor (z)",
          metricValue: 92,
        },
      ],
      quiz: {
        question: "Perceptron modelinde girdinin önem derecesini belirleyen parametre hangisidir?",
        options: ["Ağırlık (Weight - w)", "HTML etiketi", "CSS rengi"],
        correctIdx: 0,
      },
    },
    {
      id: "lis-cyber",
      grade: "lise",
      badge: "Siber Güvenlik",
      title: "2. Siber Güvenlik & Base64 / Log Analizi",
      duration: "0:24",
      visualKind: "cyber",
      description: "Loglarda gizlenmiş kodları ve zafiyetleri terminal komutlarıyla yakalama.",
      scenes: [
        {
          id: "lc1",
          title: "Şüpheli Log Tespiti",
          durationSec: 8,
          narration:
            "Bir sunucu logunu incelerken düz metin yerine Base64 ile gizlenmiş bir token görebilirsin. Önce grep ile satırı buluruz.",
          subtitle: "$ grep 'AUTH_TOKEN' server.log",
          codeLines: [
            "$ grep 'TOKEN' access.log",
            "$ echo 'ZmxhZ3sxMjN9' | base64 -d",
            "# Cikti: flag{123}",
          ],
          activeLine: 0,
          metricLabel: "Risk",
          metricValue: 65,
        },
        {
          id: "lc2",
          title: "Decode & Doğrulama",
          durationSec: 8,
          narration:
            "Ardından base64 -d komutuyla şifreli görünen ama aslında sadece kodlanmış olan veriyi anında çözeriz.",
          subtitle: "Base64 şifreleme değil, veri kodlamadır (decode edilebilir)!",
          codeLines: [
            "$ grep 'TOKEN' access.log",
            "$ echo 'ZmxhZ3sxMjN9' | base64 -d",
            "# Cikti: flag{123}",
          ],
          activeLine: 1,
          metricLabel: "Çözüldü",
          metricValue: 100,
        },
      ],
      quiz: {
        question: "Linux terminalinde bir metin dosyası içinde belirli bir kelimeyi aramak için hangi komut kullanılır?",
        options: ["grep", "mkdir", "chmod"],
        correctIdx: 0,
      },
    },
    {
      id: "lis-git",
      grade: "lise",
      badge: "Git & Proje",
      title: "3. Git İş Akışı: Add → Commit → Push",
      duration: "0:24",
      visualKind: "git",
      description: "Takım projelerinde kodları güvenli şekilde versiyonlama.",
      scenes: [
        {
          id: "lg1",
          title: "1. Staging (git add)",
          durationSec: 8,
          narration:
            "Projede değişiklik yaptığında önce hangi dosyaların kaydedileceğini git add ile seçersin.",
          subtitle: "git add . → Değişiklikler hazırlanıyor",
          codeLines: ["git add .", 'git commit -m "Sensor eklendi"', "git push origin main"],
          activeLine: 0,
          gitStage: 1,
          metricLabel: "Aşama",
          metricValue: 33,
        },
        {
          id: "lg2",
          title: "2. Kayıt & Bulut (Commit & Push)",
          durationSec: 8,
          narration:
            "Sonra açıklayıcı bir mesajla commit alır ve git push ile ekip arkadaşlarının da görebileceği uzak sunucuya gönderirsin.",
          subtitle: "git commit & git push → Ekip senkronize!",
          codeLines: ["git add .", 'git commit -m "Sensor eklendi"', "git push origin main"],
          activeLine: 2,
          gitStage: 3,
          metricLabel: "Aşama",
          metricValue: 100,
        },
      ],
      quiz: {
        question: "Yerel commit'leri GitHub/uzak sunucuya göndermek için hangi komut kullanılır?",
        options: ["git push", "git status", "git init"],
        correctIdx: 0,
      },
    },
  ],
};
