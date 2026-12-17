"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Film,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Target,
  Volume2,
  VolumeX,
} from "lucide-react";
import { GoldStarSprite, RobotSprite, WallSprite } from "@/components/GameSprites";
import { GameToken } from "@/components/GameIcons";

interface PreschoolScene {
  id: string;
  title: string;
  durationSec: number;
  narration: string;
  subtitle: string;
  blocks: string[];
  activeBlock: number;
  robotX?: number;
  robotY?: number;
  bumped?: boolean;
  patternItems?: string[];
  loopCount?: number;
  highlightIdx?: number;
}

interface PreschoolLesson {
  id: string;
  emoji: string;
  category: string;
  title: string;
  duration: string;
  type: "grid" | "loop" | "pattern" | "debug" | "cards";
  scenes: PreschoolScene[];
  quiz: {
    question: string;
    options: { emoji: string; label: string }[];
    correctIdx: number;
  };
}

const PRESCHOOL_LESSONS: PreschoolLesson[] = [
  {
    id: "ps-directions",
    emoji: "🤖",
    category: "Labirent",
    title: "1. Robotun Yıldız Yolu",
    duration: "0:28",
    type: "grid",
    scenes: [
      {
        id: "d1",
        title: "Merhaba Robot!",
        durationSec: 7,
        narration:
          "Merhaba minik kaşif! Robotumuz sarı yıldıza gitmek istiyor. Ona oklarla yol gösterelim!",
        subtitle: "Robot sarı yıldıza gitmek için oklarımızı bekliyor!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 0,
        robotX: 0,
        robotY: 1,
      },
      {
        id: "d2",
        title: "İleri Gidiyoruz",
        durationSec: 7,
        narration: "İki tane sağ ok koyduk. Robot şimdi iki adım sağa yürüdü!",
        subtitle: "➡️ ➡️ İki adım sağa ilerledik!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 1,
        robotX: 2,
        robotY: 1,
      },
      {
        id: "d3",
        title: "Yukarı Dön!",
        durationSec: 7,
        narration: "Şimdi yukarı oka basıyoruz ve robot yıldızın yanına çıkıyor!",
        subtitle: "⬆️ Yukarı çıktık!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 2,
        robotX: 2,
        robotY: 0,
      },
      {
        id: "d4",
        title: "Yaşasın Yıldız!",
        durationSec: 7,
        narration: "Harikasın! Robot yıldıza ulaştı!",
        subtitle: "⭐ Robot yıldıza ulaştı!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 3,
        robotX: 3,
        robotY: 0,
      },
    ],
    quiz: {
      question: "Robotu yukarı çıkarmak için hangi oka basarız?",
      options: [
        { emoji: "⬆️", label: "Yukarı Ok" },
        { emoji: "⬇️", label: "Aşağı Ok" },
        { emoji: "⬅️", label: "Sola Ok" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-loop",
    emoji: "🔁",
    category: "2x Döngü",
    title: "2. 2x Tekrar Sihri",
    duration: "0:24",
    type: "loop",
    scenes: [
      {
        id: "l1",
        title: "Sihirli 2x Butonu",
        durationSec: 7,
        narration:
          "Aynı oku iki kere koymak yerine sihirli iki kez tekrarla butonunu kullanabiliriz!",
        subtitle: "🔁 2x butonu yanındaki oku 2 kere zıplatır!",
        blocks: ["🔁 2x Tekrar", "➡️ Sağa", "🔁 2x Tekrar", "⬆️ Yukarı"],
        activeBlock: 0,
        loopCount: 1,
      },
      {
        id: "l2",
        title: "2 Adım Sağa!",
        durationSec: 8,
        narration: "Tek bir sağ ok koyduk ama 2x sayesinde robot iki kere sağa zıpladı!",
        subtitle: "Robot 2x ile 2 adım birden gitti!",
        blocks: ["🔁 2x Tekrar", "➡️ Sağa", "🔁 2x Tekrar", "⬆️ Yukarı"],
        activeBlock: 1,
        loopCount: 2,
      },
      {
        id: "l3",
        title: "Tebrikler!",
        durationSec: 8,
        narration: "Sen de labirent oyununda 2x butonunu kullanarak daha az blokla kazanabilirsin!",
        subtitle: "🎉 Daha az blok, daha akıllı robot!",
        blocks: ["🔁 2x Tekrar", "➡️ Sağa", "🔁 2x Tekrar", "⬆️ Yukarı"],
        activeBlock: 3,
        loopCount: 4,
      },
    ],
    quiz: {
      question: "🔁 2x Tekrar bloğu ne işe yarar?",
      options: [
        { emoji: "🛑", label: "Robotu durdurur" },
        { emoji: "✌️", label: "Komutu 2 kez tekrarlar" },
        { emoji: "😴", label: "Robotu uyutur" },
      ],
      correctIdx: 1,
    },
  },
  {
    id: "ps-pattern",
    emoji: "🎨",
    category: "Örüntü",
    title: "3. Örüntü Treni",
    duration: "0:24",
    type: "pattern",
    scenes: [
      {
        id: "p1",
        title: "Renkleri İzle",
        durationSec: 7,
        narration:
          "Örüntü trenimiz geliyor! Bakalım vagonlarda hangi meyveler sırayla dizilmiş?",
        subtitle: "Kuralı bul: Elma 🍎, Muz 🍌, Elma 🍎...",
        blocks: ["🍎 Elma", "🍌 Muz", "🍎 Elma", "❓ Sırada Ne Var"],
        activeBlock: 0,
        patternItems: ["🍎", "🍌", "🍎", "❓"],
      },
      {
        id: "p2",
        title: "Düşünelim!",
        durationSec: 8,
        narration: "Bir elma, bir muz, bir elma... O zaman soru işaretinin yerine ne gelmeli?",
        subtitle: "Elmadan sonra hep Muz geliyor!",
        blocks: ["🍎 Elma", "🍌 Muz", "🍎 Elma", "🍌 Muz!"],
        activeBlock: 2,
        patternItems: ["🍎", "🍌", "🍎", "❓"],
      },
      {
        id: "p3",
        title: "Doğru Cevap Muz!",
        durationSec: 8,
        narration: "Aferin! Sıradaki meyve muz! Örüntü oyununda tüm bölümleri böyle çözebilirsin.",
        subtitle: "🍌 Doğru! Elma - Muz - Elma - Muz!",
        blocks: ["🍎 Elma", "🍌 Muz", "🍎 Elma", "🍌 Muz!"],
        activeBlock: 3,
        patternItems: ["🍎", "🍌", "🍎", "🍌"],
      },
    ],
    quiz: {
      question: "⭐ 🌙 ⭐ ❓ — Soru işaretine hangisi gelmeli?",
      options: [
        { emoji: "🌙", label: "Ay" },
        { emoji: "⭐", label: "Yıldız" },
        { emoji: "☀️", label: "Güneş" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-debug",
    emoji: "🐞",
    category: "Hata Avı",
    title: "4. Hata Dedektifi",
    duration: "0:24",
    type: "debug",
    scenes: [
      {
        id: "db1",
        title: "Eyvah Taş Var!",
        durationSec: 8,
        narration:
          "Robotumuzun önünde büyük bir kaya var ama yanlışlıkla sağa ok koymuşuz! Eyvah, taşa çarptı!",
        subtitle: "💥 Hata! 2. adımdaki ok robotu kayaya götürdü.",
        blocks: ["➡️ Sağa", "➡️ Sağa (HATA!)", "⬆️ Yukarı"],
        activeBlock: 1,
        robotX: 1,
        robotY: 1,
        bumped: true,
      },
      {
        id: "db2",
        title: "Hatayı Düzeltelim",
        durationSec: 8,
        narration: "Hata avcısı iş başında! Yanlış oku silip yukarı ok koyuyoruz.",
        subtitle: "🔧 Yanlış oku değiştirdik: Şimdi yukarı gidecek!",
        blocks: ["➡️ Sağa", "⬆️ Yukarı (DÜZELDİ)", "➡️ Sağa"],
        activeBlock: 1,
        robotX: 1,
        robotY: 0,
        bumped: false,
      },
      {
        id: "db3",
        title: "Güvenli Geçiş!",
        durationSec: 8,
        narration: "Harika! Robot taşın üstünden güvenle geçip yıldızı aldı!",
        subtitle: "⭐ Hatayı bulduk ve düzelttik!",
        blocks: ["➡️ Sağa", "⬆️ Yukarı (DÜZELDİ)", "➡️ Sağa"],
        activeBlock: 2,
        robotX: 3,
        robotY: 0,
        bumped: false,
      },
    ],
    quiz: {
      question: "Robot yolda kayaya çarparsa ne yapmalıyız?",
      options: [
        { emoji: "🔧", label: "Hatalı oku düzeltmeliyiz" },
        { emoji: "🙈", label: "Gözümüzü kapatmalıyız" },
        { emoji: "🪨", label: "Daha çok kaya koymalıyız" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-sequence",
    emoji: "🪥",
    category: "Sıralama",
    title: "5. Adım Adım Sıralama",
    duration: "0:21",
    type: "cards",
    scenes: [
      {
        id: "sq1",
        title: "Önce Hangisi?",
        durationSec: 7,
        narration:
          "Dişimizi fırçalarken adımları sırayla yapmalıyız. Önce fırçayı alırız, sonra macun süreriz!",
        subtitle: "1. Adım: Fırçayı al 🪥 → 2. Adım: Macun sür 🧴",
        blocks: ["1️⃣ Fırçayı Al", "2️⃣ Macun Sür", "3️⃣ Fırçala", "4️⃣ Ağzını Çalkala"],
        activeBlock: 0,
        patternItems: ["🪥", "🧴", "😁", "💧"],
        highlightIdx: 0,
      },
      {
        id: "sq2",
        title: "Sırayı Bozma!",
        durationSec: 7,
        narration:
          "Eğer macun sürmeden fırçalarsak temizlenmez! Bilgisayarlar da tıpkı bunun gibi sıraya bakar.",
        subtitle: "3. Adım: Güzelce fırçala 😁",
        blocks: ["1️⃣ Fırçayı Al", "2️⃣ Macun Sür", "3️⃣ Fırçala", "4️⃣ Ağzını Çalkala"],
        activeBlock: 2,
        patternItems: ["🪥", "🧴", "😁", "💧"],
        highlightIdx: 2,
      },
      {
        id: "sq3",
        title: "Tertemiz!",
        durationSec: 7,
        narration: "En son suyla çalkalayınca görev tertemiz biter!",
        subtitle: "4. Adım: Görev tamamlandı 💧✨",
        blocks: ["1️⃣ Fırçayı Al", "2️⃣ Macun Sür", "3️⃣ Fırçala", "4️⃣ Ağzını Çalkala"],
        activeBlock: 3,
        patternItems: ["🪥", "🧴", "😁", "💧"],
        highlightIdx: 3,
      },
    ],
    quiz: {
      question: "Ağaç dikerken en önce hangisini yaparız?",
      options: [
        { emoji: "🕳️", label: "Toprağı kazarız" },
        { emoji: "🍎", label: "Meyve toplarız" },
        { emoji: "🍂", label: "Yaprak süpürürüz" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-sorting",
    emoji: "🗂️",
    category: "Ayırma",
    title: "6. Gruplama ve Ayırma",
    duration: "0:21",
    type: "cards",
    scenes: [
      {
        id: "sr1",
        title: "Karışık Eşyalar",
        durationSec: 7,
        narration:
          "Masamızda meyveler ve oyuncak arabalar karışmış! Akıllı robotumuz onları doğru kutulara ayıracak.",
        subtitle: "Meyveleri sepete 🧺, araçları garaja 🚗 koyalım!",
        blocks: ["🍓 Çilek → Sepet", "🚕 Taksi → Garaj", "🍇 Üzüm → Sepet"],
        activeBlock: 0,
        patternItems: ["🍓", "🚕", "🍇", "🚌"],
        highlightIdx: 0,
      },
      {
        id: "sr2",
        title: "Araçları Ayır",
        durationSec: 7,
        narration: "Taksi bir araçtır, garaja gider. Üzüm bir meyvedir, sepete gider!",
        subtitle: "Özelliklerine göre gruplama yapıyoruz!",
        blocks: ["🍓 Çilek → Sepet", "🚕 Taksi → Garaj", "🍇 Üzüm → Sepet"],
        activeBlock: 1,
        patternItems: ["🍓", "🍇", "🚕", "🚌"],
        highlightIdx: 2,
      },
      {
        id: "sr3",
        title: "Her Şey Yerli Yerinde",
        durationSec: 7,
        narration: "Aferin! Eşyaları ortak özelliklerine göre gruplamayı öğrendin.",
        subtitle: "✅ Meyveler ayrı, araçlar ayrı!",
        blocks: ["🍓 Çilek → Sepet", "🚕 Taksi → Garaj", "🍇 Üzüm → Sepet"],
        activeBlock: 2,
        patternItems: ["🍓", "🍇", "🚕", "🚌"],
        highlightIdx: 3,
      },
    ],
    quiz: {
      question: "Hangisi meyveler kutusuna girmelidir?",
      options: [
        { emoji: "🍉", label: "Karpuz" },
        { emoji: "🚓", label: "Polis Arabası" },
        { emoji: "🚀", label: "Roket" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-memory",
    emoji: "🧠",
    category: "Hafıza",
    title: "7. Süper Hafıza Oyunu",
    duration: "0:21",
    type: "cards",
    scenes: [
      {
        id: "m1",
        title: "Kartlara İyi Bak!",
        durationSec: 7,
        narration:
          "Bilgisayarların tıpkı bizim gibi hafızası vardır! Kartların yerini aklımızda tutalım.",
        subtitle: "1. Kart: 🐶 • 2. Kart: 🐱 • 3. Kart: 🐶",
        blocks: ["👀 Dikkatle Bak", "🧠 Yerini Tut", "🎯 Eşini Bul!"],
        activeBlock: 0,
        patternItems: ["🐶", "🐱", "🐶", "🐸"],
        highlightIdx: 0,
      },
      {
        id: "m2",
        title: "Kartlar Kapandı!",
        durationSec: 7,
        narration: "Kartlar kapandı! İkinci köpek kartı neredeydi? Üçüncü sıradaydı!",
        subtitle: "❓ Köpek 🐶 kartları 1. ve 3. sıradaydı!",
        blocks: ["👀 Dikkatle Bak", "🧠 Yerini Tut", "🎯 Eşini Bul!"],
        activeBlock: 1,
        patternItems: ["❓", "❓", "❓", "❓"],
        highlightIdx: 2,
      },
      {
        id: "m3",
        title: "Eşleşti!",
        durationSec: 7,
        narration: "Harika hafıza! İki köpek kartını da tek seferde buldun!",
        subtitle: "🐶 = 🐶 Süper eşleşme!",
        blocks: ["👀 Dikkatle Bak", "🧠 Yerini Tut", "🎯 Eşini Bul!"],
        activeBlock: 2,
        patternItems: ["🐶", "❓", "🐶", "❓"],
        highlightIdx: 2,
      },
    ],
    quiz: {
      question: "Hafıza oyununda kazanmak için ne yapmalıyız?",
      options: [
        { emoji: "🧠", label: "Açılan kartların yerini aklımızda tutmalıyız" },
        { emoji: "🎲", label: "Rastgele basmalıyız" },
        { emoji: "💤", label: "Hiç bakmamalıyız" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-odd",
    emoji: "👀",
    category: "Farklıyı Bul",
    title: "8. Farklıyı Bul Dedektifi",
    duration: "0:21",
    type: "cards",
    scenes: [
      {
        id: "o1",
        title: "Hepsine Bak",
        durationSec: 7,
        narration:
          "Ekranda dört tane şekil var. Üç tanesi aynı gruptan, bir tanesi ise farklı! Hangisi farklı?",
        subtitle: "🐶 Köpek, 🐱 Kedi, 🐰 Tavşan ve... 🚲 Bisiklet!",
        blocks: ["1. İncele", "2. Karşılaştır", "3. Farklıyı Seç!"],
        activeBlock: 0,
        patternItems: ["🐶", "🐱", "🐰", "🚲"],
        highlightIdx: 0,
      },
      {
        id: "o2",
        title: "İpucu!",
        durationSec: 7,
        narration: "Köpek, kedi ve tavşan sevimli hayvanlardır. Ama bisiklet bir hayvandır mı? Hayır!",
        subtitle: "🚲 Bisiklet bir taşıttır, hayvan değil!",
        blocks: ["1. İncele", "2. Karşılaştır", "3. Farklıyı Seç!"],
        activeBlock: 1,
        patternItems: ["🐶", "🐱", "🐰", "🚲"],
        highlightIdx: 3,
      },
      {
        id: "o3",
        title: "Bulduk!",
        durationSec: 7,
        narration: "Doğru cevap bisiklet! Sen harika bir dikkat dedektifisin!",
        subtitle: "🎯 Farklı olan: 🚲 Bisiklet!",
        blocks: ["1. İncele", "2. Karşılaştır", "3. Farklıyı Seç!"],
        activeBlock: 2,
        patternItems: ["🐶", "🐱", "🐰", "🚲"],
        highlightIdx: 3,
      },
    ],
    quiz: {
      question: "☀️ Güneş, 🌙 Ay, ⭐ Yıldız, 🍕 Pizza — Hangisi farklı?",
      options: [
        { emoji: "🍕", label: "Pizza (yiyecek)" },
        { emoji: "☀️", label: "Güneş" },
        { emoji: "⭐", label: "Yıldız" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-parts",
    emoji: "⚙️",
    category: "Robot Parçaları & Renk Sırası",
    title: "9. Robotun Organları & Renk Sırası",
    duration: "0:24",
    type: "cards",
    scenes: [
      {
        id: "rp1",
        title: "Robotun Enerjisi",
        durationSec: 8,
        narration:
          "Robotumuz nasıl hareket eder? Pil ona enerji verir, tekerlekler yürütür, gözlerindeki sensör ise önünü görür!",
        subtitle: "🔋 Pil = Enerji • 🛞 Teker = Hareket • 👀 Sensör = Göz!",
        blocks: ["🔋 Pil (Enerji)", "🛞 Tekerlek (Hareket)", "💡 LED (Işık)", "🎵 Ses"],
        activeBlock: 0,
        patternItems: ["🔋", "🛞", "👀", "💡"],
        highlightIdx: 0,
      },
      {
        id: "rp2",
        title: "Işık ve Ses",
        durationSec: 8,
        narration:
          "Robotumuz mutlu olunca ışıklarını yakar ve sırayla renkli müzik çalar!",
        subtitle: "🔴 Kırmızı → 🟢 Yeşil → 🔵 Mavi sırayı takip et!",
        blocks: ["🔋 Pil (Enerji)", "🛞 Tekerlek (Hareket)", "💡 LED (Işık)", "🎵 Ses"],
        activeBlock: 2,
        patternItems: ["🔴", "🟢", "🔵", "🟡"],
        highlightIdx: 1,
      },
      {
        id: "rp3",
        title: "Robotumuz Hazır!",
        durationSec: 8,
        narration:
          "Artık tüm oyunların sırrını biliyorsun! Hadi oyunlara geçip tüm yıldızları topla!",
        subtitle: "🏆 9 Kategorinin hepsine hazırsın!",
        blocks: ["🔋 Pil (Enerji)", "🛞 Tekerlek (Hareket)", "💡 LED (Işık)", "🎵 Ses"],
        activeBlock: 3,
        patternItems: ["🤖", "⚡", "🎶", "⭐"],
        highlightIdx: 3,
      },
    ],
    quiz: {
      question: "Robota hareket etmesi için enerjiyi hangi parça verir?",
      options: [
        { emoji: "🔋", label: "Pil (Batarya)" },
        { emoji: "🎈", label: "Balon" },
        { emoji: "🍦", label: "Dondurma" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-rhythm",
    emoji: "🎵",
    category: "Ritim Kodlama",
    title: "10. Notaları Diz, Robotu Dans Ettir!",
    duration: "0:24",
    type: "cards",
    scenes: [
      {
        id: "r1",
        title: "Hedef Melodiyi Dinle",
        durationSec: 8,
        narration:
          "Ritim Kodlama'da her nota bir komut bloğudur! Önce Hedef Melodiyi Dinle butonuna basıp sırayı dinliyoruz.",
        subtitle: "🎵 Önce robotun çaldığı melodiyi dikkatlice dinle!",
        blocks: ["DO", "RE", "MI", "SOL"],
        activeBlock: 0,
        patternItems: ["🎵", "⭐", "🤖", "🎯"],
        highlightIdx: 0,
      },
      {
        id: "r2",
        title: "Notaları Sırayla Ekle",
        durationSec: 8,
        narration:
          "Şimdi DO, RE, MI notalarına sırayla dokunup kendi müzik kodumuzu oluşturuyoruz!",
        subtitle: "DO → RE → MI notalarını sırayla diz!",
        blocks: ["DO", "RE", "MI", "SOL"],
        activeBlock: 2,
        patternItems: ["🎵", "⭐", "🤖", "🎯"],
        highlightIdx: 2,
      },
      {
        id: "r3",
        title: "Robot Dans Ediyor!",
        durationSec: 8,
        narration:
          "Çal ve Robotu Dans Ettir butonuna bastığında melodimiz çalar ve robotumuz sevinçle dans eder!",
        subtitle: "🤖 Doğru melodi = Mutlu Dans Eden Robot!",
        blocks: ["DO", "RE", "MI", "SOL"],
        activeBlock: 3,
        patternItems: ["🎵", "⭐", "🤖", "🎯"],
        highlightIdx: 3,
      },
    ],
    quiz: {
      question: "Ritim Kodlama oyununda ilk önce hangi butona basarak notaları dinleriz?",
      options: [
        { emoji: "🔊", label: "Hedef Melodiyi Dinle" },
        { emoji: "🗑️", label: "Sil" },
        { emoji: "🔒", label: "Kilitle" },
      ],
      correctIdx: 0,
    },
  },
];

const PRESCHOOL_LESSON_META: Record<string, { why: string; todo: string; href: string }> = {
  "ps-directions": {
    why: "Yön oklarıyla adım planlamak, çocuklarda erken yaşta algoritma ve uzamsal düşünme becerisi geliştirir.",
    todo: "Yukarı, Aşağı, Sağa ve Sola oklarına sırayla dokunup Başlat'a bas; robotu engele çarpmadan yıldıza ulaştır!",
    href: "/okul-oncesi?game=maze",
  },
  "ps-loop": {
    why: "Tekrarlayan adımları 2x ile kısaltmak, kodlamadaki döngü (loop) mantığının en eğlenceli temelidir.",
    todo: "Labirentte aynı yöne 2 kez gideceksen önce 2x Tekrar'a, sonra yön okuna bas!",
    href: "/okul-oncesi?game=maze",
  },
  "ps-pattern": {
    why: "Örüntüleri fark etmek matematiksel zekâ ve kural çıkarımı için en önemli adımdır.",
    todo: "Sıradaki şekil dizisinin kuralını bul ve soru işaretinin (?) yerine gelecek şekle dokun!",
    href: "/okul-oncesi?game=pattern",
  },
  "ps-debug": {
    why: "Yanlış adımı bulup düzeltmek problem çözme ve hata ayıklama (debugging) alışkanlığı kazandırır.",
    todo: "Hazır verilen okları çalıştır, robotun takıldığı yanlış okun üzerine tıklayarak yönünü değiştir!",
    href: "/okul-oncesi?game=debug",
  },
  "ps-sequence": {
    why: "Günlük olayları sıraya dizmek, bilgisayarların komutları neden sırayla çalıştırdığını öğretir.",
    todo: "Karışık verilen 4 karttan ilk yapılması gerekene başlayarak 1'den 4'e doğru sırayla dokun!",
    href: "/okul-oncesi?game=sequence",
  },
  "ps-sorting": {
    why: "Nesneleri özelliklerine göre gruplamak Eğer-İse (koşul) mantığının temelini oluşturur.",
    todo: "Ortadaki nesneye bak ve aşağıdaki iki sepetten hangisine aitse o sepete dokun!",
    href: "/okul-oncesi?game=sorting",
  },
  "ps-memory": {
    why: "Hafıza eşleştirme oyunları çalışma belleğini, odaklanmayı ve görsel dikkati güçlendirir.",
    todo: "İki kapalı karta dokunup aynı eşleri bul; tüm çiftleri eşleştirince yeni bölüme geç!",
    href: "/okul-oncesi?game=memory",
  },
  "ps-odd": {
    why: "Gruba uymayan nesneyi fark etmek sınıflandırma ve analitik gözlem becerisini artırır.",
    todo: "Kartların ortak özelliğini incele ve diğerlerinden farklı olan tek karta dokun!",
    href: "/okul-oncesi?game=odd",
  },
  "ps-parts": {
    why: "Sensör, motor ve pil gibi temel parçaları tanımak çocukları robotik dünyasına hazırlar.",
    todo: "Soruyu dinle ve robotun bu işi yapan parçasını 3 görsel arasından seç!",
    href: "/okul-oncesi?game=parts",
  },
  "ps-rhythm": {
    why: "Müzik notalarını sırayla dizmek işitsel hafıza, ritim duygusu ve sıralı kodlama becerisini birleştirir.",
    todo: "Hedef melodiyi dinle, DO-RE-MI-SOL notalarını doğru sırayla ekleyip robotu dans ettir!",
    href: "/okul-oncesi?game=rhythm",
  },
};

function PreschoolStage({
  lesson,
  scene,
}: {
  lesson: PreschoolLesson;
  scene: PreschoolScene;
}) {
  if (lesson.type === "pattern" || lesson.type === "cards") {
    const items = scene.patternItems ?? ["🍎", "🍌", "🍎", "❓"];
    return (
      <div className="h-full w-full rounded-2xl bg-gradient-to-br from-sky-100 via-amber-50 to-orange-100 border-2 border-amber-200 flex flex-col items-center justify-center p-4 gap-4">
        <div className="text-sm font-extrabold text-amber-900">
          {lesson.emoji} {lesson.category}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {items.map((item, idx) => {
            const highlighted = scene.highlightIdx === idx;
            return (
              <div
                key={idx}
                className={`flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl border-2 text-3xl sm:text-4xl shadow-md transition-all duration-500 p-2 ${
                  highlighted
                    ? "border-rose-500 bg-rose-50 scale-110 ring-4 ring-rose-300/60"
                    : "border-amber-300 bg-white"
                }`}
              >
                <GameToken value={item} className="h-12 w-12 sm:h-14 sm:w-14" />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (lesson.type === "loop") {
    const cnt = scene.loopCount ?? 1;
    return (
      <div className="h-full w-full rounded-2xl bg-gradient-to-br from-violet-100 via-indigo-50 to-sky-100 border-2 border-indigo-200 flex flex-col items-center justify-center p-4 gap-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-extrabold text-white shadow">
          🔁 2x Sihri • Adım: {cnt}
        </div>
        <div className="flex items-center gap-3">
          {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border-2 p-2 transition-all duration-500 ${
                  step <= cnt
                    ? "border-emerald-400 bg-emerald-100 scale-105 shadow"
                    : "border-slate-200 bg-white/70 opacity-60"
                }`}
              >
                {step === cnt ? (
                  <RobotSprite mood="happy" className="h-11 w-11" />
                ) : step < cnt ? (
                  <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                ) : (
                  <span className="h-3 w-3 rounded-full bg-slate-300" />
                )}
              </div>
          ))}
        </div>
      </div>
    );
  }

  const rx = scene.robotX ?? 0;
  const ry = scene.robotY ?? 1;
  return (
    <div className="h-full w-full rounded-2xl bg-gradient-to-br from-emerald-50 via-amber-50 to-sky-50 border-2 border-amber-200 p-4 flex items-center justify-center">
      <div className="grid grid-cols-4 gap-2.5 w-full max-w-[340px]">
        {[0, 1].map((gy) =>
          [0, 1, 2, 3].map((gx) => {
            const isBot = rx === gx && ry === gy;
            const isStar = gx === 3 && gy === 0;
            const isWall = lesson.type === "debug" && gx === 2 && gy === 1;
            return (
              <div
                key={`${gx}-${gy}`}
                className={`flex aspect-square items-center justify-center rounded-2xl border-2 p-1.5 transition-all duration-500 ${
                  isBot
                    ? scene.bumped
                      ? "border-rose-400 bg-rose-100 scale-105 shadow-md"
                      : "border-sky-400 bg-sky-100 scale-105 shadow-md"
                    : isStar
                    ? "border-amber-300 bg-amber-50"
                    : "border-amber-200/80 bg-white"
                }`}
              >
                {isBot ? (
                  <RobotSprite mood={scene.bumped ? "dizzy" : isStar ? "happy" : "normal"} className="h-full w-full" />
                ) : isWall ? (
                  <WallSprite className="h-full w-full" />
                ) : isStar ? (
                  <GoldStarSprite className="h-4/5 w-4/5 animate-pulse" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-amber-200" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function PreschoolVideoLessons() {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [completed, setCompleted] = useState<string[]>([]);
  const [quizPick, setQuizPick] = useState<number | null>(null);

  const lesson = PRESCHOOL_LESSONS[lessonIdx];
  const scene = lesson.scenes[sceneIdx];

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (!voiceEnabled) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "tr-TR";
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    },
    [voiceEnabled]
  );

  useEffect(() => {
    if (!isPlaying && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      speak(scene.narration);
    }
  }, [isPlaying, sceneIdx, lessonIdx, scene.narration, speak]);

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => {
      if (sceneIdx < lesson.scenes.length - 1) {
        setSceneIdx((i) => i + 1);
      } else {
        setIsPlaying(false);
      }
    }, scene.durationSec * 1000);
    return () => clearTimeout(t);
  }, [isPlaying, sceneIdx, lesson.scenes.length, scene.durationSec]);

  return (
    <div className="space-y-5">
      {/* 9-Category Lesson Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {PRESCHOOL_LESSONS.map((item, idx) => {
          const active = idx === lessonIdx;
          const done = completed.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => {
                setIsPlaying(false);
                setLessonIdx(idx);
                setSceneIdx(0);
                setQuizPick(null);
              }}
              className={`rounded-2xl border-2 p-3 text-left transition ${
                active
                  ? "border-rose-500 bg-rose-50 shadow-md"
                  : "border-slate-200 bg-white hover:border-amber-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xl">{item.emoji}</span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                  {item.duration}
                </span>
              </div>
              <div className="text-[10px] font-bold text-rose-600">
                {item.category}
              </div>
              <div className="text-xs font-extrabold text-slate-900 line-clamp-1">
                {item.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Kid-Friendly Video Player */}
      <div className="rounded-3xl border-2 border-rose-300 bg-white shadow-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5 bg-gradient-to-br from-amber-50/70 to-rose-50/40">
          <div className="lg:col-span-8 aspect-video">
            <PreschoolStage lesson={lesson} scene={scene} />
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-amber-200 bg-white p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                <Film className="h-4 w-4" />
                Adım Blokları
              </div>
              <div className="space-y-2">
                {scene.blocks.map((b, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition ${
                      i === scene.activeBlock
                        ? "border-amber-500 bg-amber-100 text-amber-950 scale-[1.02] shadow-sm"
                        : "border-slate-100 bg-slate-50 text-slate-500"
                    }`}
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5 text-xs font-bold text-sky-900">
              {scene.subtitle}
            </div>
          </div>
        </div>

        {/* Timeline & Controls */}
        <div className="bg-slate-900 text-white px-4 py-3 space-y-2.5">
          <div className="grid grid-flow-col gap-1.5">
            {lesson.scenes.map((sc, idx) => (
              <button
                key={sc.id}
                onClick={() => setSceneIdx(idx)}
                className={`h-2.5 rounded-full transition ${
                  idx < sceneIdx
                    ? "bg-emerald-400"
                    : idx === sceneIdx
                    ? "bg-rose-400"
                    : "bg-slate-700"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white hover:bg-rose-500 transition"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" /> Durdur
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> İzle &amp; Dinle
                  </>
                )}
              </button>
              <button
                onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
                disabled={sceneIdx === 0}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700 disabled:opacity-40"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                onClick={() =>
                  setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1))
                }
                disabled={sceneIdx === lesson.scenes.length - 1}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700 disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setSceneIdx(0);
                  setIsPlaying(true);
                }}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
                voiceEnabled
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              Sesli Anlatım
            </button>
          </div>
        </div>
      </div>

      {/* Neden Öğreniyoruz & Bu Oyunda Ne Yapmalısın? */}
      {PRESCHOOL_LESSON_META[lesson.id] && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-900">
              <Compass className="h-4 w-4 text-sky-600" />
              Neden Öğreniyoruz?
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {PRESCHOOL_LESSON_META[lesson.id].why}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col justify-between gap-2">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                <Target className="h-4 w-4 text-emerald-600" />
                Bu Oyunda Ne Yapmalısın?
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {PRESCHOOL_LESSON_META[lesson.id].todo}
              </p>
            </div>
            <Link
              href={PRESCHOOL_LESSON_META[lesson.id].href}
              className="inline-flex items-center gap-1.5 self-start rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 transition"
            >
              Bu Oyuna Git <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Kid-Friendly Visual Quiz */}
      <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-4 sm:p-5 space-y-3">
        <div className="text-sm font-extrabold text-indigo-950">
          🎯 Mini Soru: {lesson.quiz.question}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {lesson.quiz.options.map((opt, idx) => {
            const picked = quizPick === idx;
            const ok = idx === lesson.quiz.correctIdx;
            return (
              <button
                key={idx}
                onClick={() => {
                  setQuizPick(idx);
                  if (ok && !completed.includes(lesson.id)) {
                    setCompleted((prev) => [...prev, lesson.id]);
                  }
                }}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left text-sm font-extrabold transition ${
                  picked
                    ? ok
                      ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                      : "border-rose-400 bg-rose-100 text-rose-900"
                    : "border-white bg-white text-slate-800 hover:border-indigo-300"
                }`}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
