export type SceneVisualType = "robot-grid" | "loop-square" | "smart-lamp" | "auto-brake";

export interface LessonScene {
  id: string;
  title: string;
  durationSec: number;
  narration: string;
  subtitle: string;
  codeLines: string[];
  activeLine: number;
  // Visual parameters depending on visualType
  robotX?: number; // 0..3
  robotY?: number; // 0..2
  loopStep?: number; // 0..4
  lightLevel?: number; // 0..100 (100 = bright day, 10 = dark night)
  lampOn?: boolean;
  carDistCm?: number; // 10..90
  carBraking?: boolean;
}

export interface InteractiveLesson {
  id: string;
  title: string;
  levelBadge: string;
  durationLabel: string;
  visualType: SceneVisualType;
  description: string;
  scenes: LessonScene[];
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    successText: string;
  };
}

export const INTERACTIVE_LESSONS: InteractiveLesson[] = [
  {
    id: "algo-intro",
    title: "1. Algoritma Nedir? (Robotun Yolu)",
    levelBadge: "Okul Öncesi & İlkokul",
    durationLabel: "0:32",
    visualType: "robot-grid",
    description:
      "Robotların bir hedefe ulaşmak için adımları nasıl sırayla uyguladığını gör.",
    scenes: [
      {
        id: "s1",
        title: "Başlangıç",
        durationSec: 7,
        narration:
          "Merhaba! Robotlar kendi başına düşünemez; onlara her adımı sırayla söylememiz gerekir. İşte bu adım listesine algoritma denir!",
        subtitle: "Algoritma: Bir işi yapmak için izlenen sıralı adımlar.",
        codeLines: ["1. Başla", "2. İleri Git", "3. İleri Git", "4. Yıldızı Al"],
        activeLine: 0,
        robotX: 0,
        robotY: 1,
      },
      {
        id: "s2",
        title: "İlk Adım",
        durationSec: 7,
        narration:
          "Şimdi kodumuzun ikinci satırı çalışıyor: Robot bir kare ileri gidiyor.",
        subtitle: "2. Adım çalışıyor: Robot 1 birim sağa ilerledi.",
        codeLines: ["1. Başla", "2. İleri Git", "3. İleri Git", "4. Yıldızı Al"],
        activeLine: 1,
        robotX: 1,
        robotY: 1,
      },
      {
        id: "s3",
        title: "İkinci Adım",
        durationSec: 7,
        narration:
          "Harika! Üçüncü satırda bir adım daha ileri giderek yıldıza yaklaşıyor.",
        subtitle: "3. Adım çalışıyor: Robot hedefe bir adım daha yaklaştı.",
        codeLines: ["1. Başla", "2. İleri Git", "3. İleri Git", "4. Yıldızı Al"],
        activeLine: 2,
        robotX: 2,
        robotY: 1,
      },
      {
        id: "s4",
        title: "Hedef Tamam!",
        durationSec: 7,
        narration:
          "Ve dördüncü adımda robot yıldızı yakaladı! Sıralamayı doğru kurduğumuz için görev başarıyla bitti.",
        subtitle: "4. Adım: Yıldız alındı! Görev tamamlandı.",
        codeLines: ["1. Başla", "2. İleri Git", "3. İleri Git", "4. Yıldızı Al"],
        activeLine: 3,
        robotX: 3,
        robotY: 1,
      },
    ],
    quiz: {
      question: "Robotun yıldıza ulaşması için adımları nasıl vermeliyiz?",
      options: [
        "Karışık sırada rastgele vermeliyiz",
        "Doğru ve sıralı adımlarla (algoritma ile) vermeliyiz",
        "Hiç komut vermeden beklemeliyiz",
      ],
      correctIndex: 1,
      successText: "Harika! Sıralı adımlar = Algoritma.",
    },
  },
  {
    id: "loops-square",
    title: "2. Döngüler: Tekrar Et, Yorulma!",
    levelBadge: "İlkokul & Ortaokul",
    durationLabel: "0:30",
    visualType: "loop-square",
    description:
      "Aynı komutu 4 kere alt alta yazmak yerine döngüyle nasıl kısaltırız?",
    scenes: [
      {
        id: "l1",
        title: "Uzun Yol vs Kısa Yol",
        durationSec: 7,
        narration:
          "Bir robotun kare şeklinde yürümesini istiyorsak aynı hareketi 4 kez tekrarlaması gerekir. Tek tek yazmak yerine '4 Kez Tekrarla' döngüsü kullanırız!",
        subtitle: "Döngü: Tekrar eden işleri tek blokla yapmamızı sağlar.",
        codeLines: ["4 Kere Tekrarla {", "  İleri Git(100)", "  Sağa Dön(90°)", "}"],
        activeLine: 0,
        loopStep: 0,
      },
      {
        id: "l2",
        title: "1. ve 2. Kenar",
        durationSec: 7,
        narration:
          "Döngü başlıyor! Robot 1. kenarı yürüyüp 90 derece sağa döndü, şimdi 2. kenara geçiyor.",
        subtitle: "Tur 1–2: İleri Git + 90° Sağa Dön",
        codeLines: ["4 Kere Tekrarla {", "  İleri Git(100)", "  Sağa Dön(90°)", "}"],
        activeLine: 1,
        loopStep: 2,
      },
      {
        id: "l3",
        title: "3. ve 4. Kenar",
        durationSec: 7,
        narration:
          "Döngü 3. ve 4. kenarı da otomatik tamamladı ve robot tam başladığı yere döndü!",
        subtitle: "Tur 3–4: Kare çizimi sadece 3 satır kodla bitti!",
        codeLines: ["4 Kere Tekrarla {", "  İleri Git(100)", "  Sağa Dön(90°)", "}"],
        activeLine: 2,
        loopStep: 4,
      },
    ],
    quiz: {
      question: "Bir kare çizmek için 'İleri Git + Sağa Dön' komutunu kaç kez tekrarlarız?",
      options: ["2 kez", "4 kez", "8 kez"],
      correctIndex: 1,
      successText: "Doğru! Karenin 4 kenarı olduğu için döngü 4 kez çalışır.",
    },
  },
  {
    id: "sensor-lamp",
    title: "3. Akıllı Sokak Lambası (Eğer-İse)",
    levelBadge: "Ortaokul & Lise",
    durationLabel: "0:32",
    visualType: "smart-lamp",
    description:
      "LDR ışık sensörü ve 'Eğer-İse' koşuluyla gece olunca otomatik yanan lamba mantığı.",
    scenes: [
      {
        id: "sl1",
        title: "Gündüz Vakti",
        durationSec: 7,
        narration:
          "Sokak lambamızın üzerinde bir LDR ışık sensörü var. Gündüz hava aydınlıkken sensör yüksek değer okur ve lamba kapalı kalır.",
        subtitle: "Gündüz (Işık = 850): Lamba kapalı — enerji tasarrufu!",
        codeLines: [
          "isik = ldrOku()",
          "EĞER (isik < 300) İSE {",
          "  LED_YAK()",
          "} DEĞİLSE { LED_SONDUR() }",
        ],
        activeLine: 3,
        lightLevel: 90,
        lampOn: false,
      },
      {
        id: "sl2",
        title: "Akşam Çöküyor",
        durationSec: 7,
        narration:
          "Güneş batmaya başladı! Işık değeri düşüyor ve Arduino sensörü saniyede onlarca kez kontrol ediyor.",
        subtitle: "Gün batımı (Işık = 420): Eşik değerine yaklaşılıyor...",
        codeLines: [
          "isik = ldrOku()",
          "EĞER (isik < 300) İSE {",
          "  LED_YAK()",
          "} DEĞİLSE { LED_SONDUR() }",
        ],
        activeLine: 0,
        lightLevel: 45,
        lampOn: false,
      },
      {
        id: "sl3",
        title: "Gece Oldu — Lamba Yandı!",
        durationSec: 8,
        narration:
          "Işık 300'ün altına düştü! Eğer-İse koşulu doğru oldu ve sokak lambası otomatik olarak yandı!",
        subtitle: "Gece (Işık = 120 < 300): Koşul sağlandı → LED YANDI!",
        codeLines: [
          "isik = ldrOku()",
          "EĞER (isik < 300) İSE {",
          "  LED_YAK()",
          "} DEĞİLSE { LED_SONDUR() }",
        ],
        activeLine: 2,
        lightLevel: 10,
        lampOn: true,
      },
    ],
    quiz: {
      question: "Kodumuza göre lambanın yanması için ışık değeri kaçın altında olmalı?",
      options: ["300'ün altında", "900'ün üzerinde", "Tam 500"],
      correctIndex: 0,
      successText: "Süper! Eşik değerinin (300) altına düşünce lamba yanar.",
    },
  },
  {
    id: "auto-brake",
    title: "4. Otonom Araç Acil Freni (Ultrasonik)",
    levelBadge: "Lise & TEKNOFEST",
    durationLabel: "0:30",
    visualType: "auto-brake",
    description:
      "Otonom araçların ultrasonik sensörle engeli ölçüp çarpışmadan önce nasıl durduğunu izle.",
    scenes: [
      {
        id: "ab1",
        title: "Güvenli Sürüş",
        durationSec: 7,
        narration:
          "Otonom aracımız yolda ilerlerken önündeki ultrasonik sensör ses dalgaları göndererek engel mesafesini ölçer.",
        subtitle: "Mesafe = 85 cm: Yol açık, araç tam hız ilerliyor.",
        codeLines: [
          "mesafe = sensorOkuCm()",
          "EĞER (mesafe < 30) İSE {",
          "  motorDur() // ACİL FREN!",
          "} DEĞİLSE { motorIleri(180) }",
        ],
        activeLine: 3,
        carDistCm: 85,
        carBraking: false,
      },
      {
        id: "ab2",
        title: "Engele Yaklaşma",
        durationSec: 7,
        narration:
          "Dikkat! Önde kırmızı bir bariyer var ve mesafe hızla 40 santimetreye düştü.",
        subtitle: "Mesafe = 40 cm: Bariyere yaklaşılıyor...",
        codeLines: [
          "mesafe = sensorOkuCm()",
          "EĞER (mesafe < 30) İSE {",
          "  motorDur() // ACİL FREN!",
          "} DEĞİLSE { motorIleri(180) }",
        ],
        activeLine: 0,
        carDistCm: 40,
        carBraking: false,
      },
      {
        id: "ab3",
        title: "Acil Fren Devrede!",
        durationSec: 8,
        narration:
          "Mesafe 30 santimetrenin altına indiği anda araç acil fren yaptı ve bariyere çarpmadan durdu!",
        subtitle: "Mesafe = 22 cm < 30 cm: ACİL FREN! Çarpışma önlendi.",
        codeLines: [
          "mesafe = sensorOkuCm()",
          "EĞER (mesafe < 30) İSE {",
          "  motorDur() // ACİL FREN!",
          "} DEĞİLSE { motorIleri(180) }",
        ],
        activeLine: 2,
        carDistCm: 22,
        carBraking: true,
      },
    ],
    quiz: {
      question: "Otonom araçta mesafe ölçümü için hangi sensörü kullandık?",
      options: [
        "Ultrasonik Mesafe Sensörü",
        "Sıcaklık Sensörü",
        "Mikrofon",
      ],
      correctIndex: 0,
      successText: "Doğru! Ultrasonik sensör ses dalgasıyla mesafeyi ölçer.",
    },
  },
];
