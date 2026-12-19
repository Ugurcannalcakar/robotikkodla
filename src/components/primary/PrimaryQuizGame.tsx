"use client";

import { useEffect, useState } from "react";
import { Cpu } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface QuizQ {
  id: number;
  title: string;
  q: string;
  options: string[];
  answerIdx: number;
  explain: string;
}

const QUESTIONS: QuizQ[] = [
  { id: 1, title: "1. Algoritma Nedir?", q: "Bir sorunu çözmek için izlenen adım adım yola ne denir?", options: ["Pil", "Algoritma", "Ekran"], answerIdx: 1, explain: "Algoritma, bir işi başarmak için sırayla yazılan talimatlardır." },
  { id: 2, title: "2. Hata (Bug)", q: "Bilgisayar veya robot kodundaki hataya ne ad verilir?", options: ["Bug (Hata)", "LED", "Sensör"], answerIdx: 0, explain: "Kod hatalarına 'bug', onları düzeltmeye 'debugging' denir." },
  { id: 3, title: "3. Döngü (Loop)", q: "Aynı komutu tekrar tekrar çalıştıran blok hangisidir?", options: ["Bekle", "Sil", "Tekrarla (Döngü)"], answerIdx: 2, explain: "Döngüler sayesinde uzun kodları kısacık yazabiliriz!" },
  { id: 4, title: "4. Sensör Görevi", q: "Robotun çevresini algılamasını sağlayan parça hangisidir?", options: ["Kutu", "Sensör", "Bant"], answerIdx: 1, explain: "Sensörler robotun gözü, kulağı ve dokunma duyusudur." },
  { id: 5, title: "5. LED Nedir?", q: "Elektrik verilince ışık yayan küçük elektronik parça hangisidir?", options: ["Motor", "Kablo", "LED"], answerIdx: 2, explain: "LED'ler çok az enerji harcayarak parlak ışık verir." },
  { id: 6, title: "6. Direnç Neden Lazım?", q: "LED'in yanmasını önlemek için devreye ne bağlanır?", options: ["Direnç", "Mıknatıs", "Pil"], answerIdx: 0, explain: "Direnç elektrik akımını sınırlandırarak LED'i korur." },
  { id: 7, title: "7. İkili Sistem", q: "Bilgisayarlar her bilgiyi hangi iki rakamla saklar?", options: ["5 ve 9", "0 ve 1", "2 ve 8"], answerIdx: 1, explain: "Bilgisayar dili (binary) sadece 0 (kapalı) ve 1 (açık) kullanır." },
  { id: 8, title: "8. Çıkış Birimi", q: "Aşağıdakilerden hangisi bir ÇIKIŞ (Output) elemanıdır?", options: ["Buton", "Işık Sensörü", "Hoparlör / LED"], answerIdx: 2, explain: "LED ve hoparlör dışarıya ışık veya ses verir." },
  { id: 9, title: "9. Giriş Birimi", q: "Aşağıdakilerden hangisi bir GİRİŞ (Input) elemanıdır?", options: ["Basmalı Buton", "LED", "Servo Motor"], answerIdx: 0, explain: "Buton dışarıdan komut alarak karta bilgi gönderir." },
  { id: 10, title: "10. Servo Motor", q: "Robot kolun 0°–180° arasında hassas dönmesini sağlayan motor?", options: ["Fener", "Servo Motor", "Buzzer"], answerIdx: 1, explain: "Servo motor verilen açıya dönüp orada sabit kalır." },
  { id: 11, title: "11. Değişken Nedir?", q: "Oyun puanı gibi değişen bilgileri sakladığımız kutuya ne denir?", options: ["Kablo", "Değişken", "Pil"], answerIdx: 1, explain: "Değişkenler skor, süre veya isim gibi verileri tutar." },
  { id: 12, title: "12. Koşul Bloğu", q: "Karar vermek için kullanılan 'EĞER ... İSE' bloğuna ne denir?", options: ["Koşul", "Direnç", "Ses"], answerIdx: 0, explain: "Koşul blokları robotun duruma göre farklı karar almasını sağlar." },
  { id: 13, title: "13. Breadboard", q: "Lehim yapmadan devre kurulan delikli tahtanın adı nedir?", options: ["Monitör", "Breadboard", "Klavye"], answerIdx: 1, explain: "Breadboard ile parçaları kolayca takıp çıkarabiliriz." },
  { id: 14, title: "14. Buzzer", q: "Robotun 'bip' veya melodi çıkarmasını sağlayan parça hangisidir?", options: ["Buzzer", "Direnç", "Pil"], answerIdx: 0, explain: "Buzzer elektrik sinyalini sese dönüştürür." },
  { id: 15, title: "15. Ultrasonik Sensör", q: "Ses dalgasıyla engel mesafesini ölçen sensör hangisidir?", options: ["LDR", "Ultrasonik (HC-SR04)", "LED"], answerIdx: 1, explain: "Yarasalar gibi ses yansımasını ölçerek mesafeyi bulur." },
  { id: 16, title: "16. LDR Nedir?", q: "Ortamdaki ışık miktarını ölçen sensör hangisidir?", options: ["Motor", "Servo", "LDR (Fotoresistör)"], answerIdx: 2, explain: "Karanlıkta yanan sokak lambaları LDR mantığıyla çalışır." },
  { id: 17, title: "17. RGB LED", q: "Tek LED'de kırmızı, yeşil ve mavi karıştıran parça hangisidir?", options: ["RGB LED", "Düğme", "Kablo"], answerIdx: 0, explain: "Üç ana rengin karışımıyla binlerce renk üretilebilir." },
  { id: 18, title: "18. Potansiyometre", q: "Çevirerek ses veya parlaklık ayarladığımız döner direnç?", options: ["Buzzer", "Potansiyometre", "Ekran"], answerIdx: 1, explain: "Radyo ses düğmeleri birer potansiyometredir." },
  { id: 19, title: "19. GND Pini", q: "Devrede eksi (−) toprak hattını temsil eden pin hangisidir?", options: ["GND", "5V", "D13"], answerIdx: 0, explain: "GND (Ground) akımın geri döndüğü ortak toprak hattıdır." },
  { id: 20, title: "20. 5V Pini", q: "Arduino'da sensörlere güç veren artı (+) pin hangisidir?", options: ["GND", "5V", "RX"], answerIdx: 1, explain: "5V pini devredeki bileşenlere 5 volt elektrik verir." },
  { id: 21, title: "21. Piksel Nedir?", q: "Bilgisayar ekranındaki en küçük renkli noktacığa ne denir?", options: ["Piksel", "Kablo", "Motor"], answerIdx: 0, explain: "Milyonlarca piksel birleşerek ekrandaki resmi oluşturur." },
  { id: 22, title: "22. Programlama Dili", q: "Aşağıdakilerden hangisi bir programlama dilidir?", options: ["Scratch / Python", "Buzdolabı", "Bisiklet"], answerIdx: 0, explain: "Scratch blok tabanlı, Python metin tabanlı kodlama dilidir." },
  { id: 23, title: "23. LCD Ekran", q: "Sensör ölçümlerini yazı olarak gösteren küçük ekran?", options: ["Buzzer", "LCD Ekran", "Direnç"], answerIdx: 1, explain: "16x2 LCD ekran iki satır yazı gösterebilir." },
  { id: 24, title: "24. DC Motor", q: "Robot arabaların tekerleklerini döndüren motor hangisidir?", options: ["DC Motor", "LED", "LDR"], answerIdx: 0, explain: "DC motor elektrik verilince sürekli dönerek tekerlek çevirir." },
  { id: 25, title: "25. Güvenli Kullanım", q: "Devrede değişiklik yaparken ilk ne yapmalıyız?", options: ["Hızlıca bağla", "Gücü / pili çıkar", "Su dök"], answerIdx: 1, explain: "Kısa devre olmaması için önce enerjiyi kesmeliyiz." },
];

const ADVANCED_QUIZ_BANK: Omit<QuizQ, "id" | "title">[] = [
  { q: "8 bitlik veri grubuna bilgisayar biliminde ne ad verilir?", options: ["Byte", "Volt", "Hertz", "Ohm"], answerIdx: 0, explain: "8 bit birleşerek 1 Byte oluşturur." },
  { q: "Bir devrede LED'in uzun bacağı (Anot) hangi hatta bağlanır?", options: ["Artı (+) / Sinyal", "Eksi (−) / GND", "Topraklama vidası", "Sadece plastik"], answerIdx: 0, explain: "Uzun bacak Anot (+), kısa bacak Katot (−) hattına bağlanır." },
  { q: "Arduino'da `setup()` bloğu program çalışırken kaç kez çalışır?", options: ["Yalnızca 1 kez", "Sonsuza kadar", "Hiç çalışmaz", "Her 10 saniyede"], answerIdx: 0, explain: "Başlangıç ayarları setup() içinde bir defa çalışır." },
  { q: "Arduino Uno'da `analogRead(A0)` en yüksek kaç değerini okuyabilir?", options: ["1023", "100", "255", "50"], answerIdx: 0, explain: "10-bit ADC 0 ile 1023 arasında 1024 farklı seviye ölçer." },
  { q: "Arduino'da PWM (parlaklık/hız) için `analogWrite` en fazla kaç alır?", options: ["255", "1023", "500", "1000"], answerIdx: 0, explain: "8-bit PWM aralığı 0 (kapalı) ile 255 (tam güç) arasındadır." },
  { q: "Standart SG90 servo motor hangi açı aralığında dönebilir?", options: ["0° – 180°", "0° – 3600°", "Sadece 45°", "0° – 30°"], answerIdx: 0, explain: "SG90 mikro servo 0° ile 180° arasında hassas konumlanır." },
  { q: "Tek bir komut grubuna isim verip tekrar tekrar çağırmaya ne denir?", options: ["Fonksiyon", "Direnç", "Kablo", "Breadboard"], answerIdx: 0, explain: "Fonksiyonlar kodu düzenli ve tekrar kullanılabilir kılar." },
  { q: "Elektrik akımının şiddetini ölçen temel birim hangisidir?", options: ["Amper (A / mA)", "Metre", "Piksel", "Derece"], answerIdx: 0, explain: "Akım Amper, gerilim Volt, direnç Ohm ile ölçülür." },
  { q: "İki farklı sensör şartının İKİSİNİN DE doğru olmasını isteyen mantık kapısı?", options: ["VE (AND)", "VEYA (OR)", "DEĞİL (NOT)", "BEKLE"], answerIdx: 0, explain: "VE (AND) kapısı yalnızca iki giriş de 1 ise çıkış 1 verir." },
  { q: "Akıllı tarım projesinde saksının ne zaman sulanacağını hangi sensör belirler?", options: ["Toprak Nem Sensörü", "Buzzer", "Servo Motor", "RGB LED"], answerIdx: 0, explain: "Toprak nem sensörü toprağın kuruluk düzeyini ölçer." },
  { q: "Kızılötesi (IR) sensör çizgi izleyen robotta neyi ayırt eder?", options: ["Siyah çizgi ve beyaz zemin", "Hava sıcaklığı", "Pil ağırlığı", "Müzik notası"], answerIdx: 0, explain: "Beyaz yüzey IR ışığı yansıtır, siyah çizgi emer." },
  { q: "Robotun duvara kaç cm kaldığını ses dalgasıyla ölçen sensör?", options: ["Ultrasonik (HC-SR04)", "LDR", "Potansiyometre", "Röle"], answerIdx: 0, explain: "HC-SR04 ses dalgasının gidiş-dönüş süresinden mesafeyi hesaplar." },
  { q: "5V ve GND pinlerinin doğrudan tek kabloyla birleştirilmesi neye yol açar?", options: ["Kısa devre (karta zarar)", "Daha hızlı kod", "LED parlaklığı", "Bluetooth açılır"], answerIdx: 0, explain: "5V ile GND arasına mutlaka direnç/yük konulmalıdır." },
  { q: "Robot kolun 2 saniye beklemesi için Arduino'da ne yazılır?", options: ["delay(2000);", "delay(2);", "wait(20);", "sleep(200);"], answerIdx: 0, explain: "delay() milisaniye cinsindendir: 2 saniye = 2000 ms." },
];

function generateArenaPrimaryQuiz(tier: ArenaTier, seed: number): QuizQ {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const shuffleOpts = (opts: string[], ansIdx: number) => {
    const tagged = opts.map((text, idx) => ({ text, isAns: idx === ansIdx }));
    for (let i = tagged.length - 1; i > 0; i--) {
      const j = rnd() % (i + 1);
      [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
    }
    return { options: tagged.map((t) => t.text), answerIdx: tagged.findIndex((t) => t.isAns) };
  };
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  if (tier === "kolay") {
    const base = QUESTIONS[rnd() % 14];
    const sh = shuffleOpts(base.options, base.answerIdx);
    return { ...base, id: 10000 + seed, title: `${tName} • Bilgi #${seed}`, options: sh.options, answerIdx: sh.answerIdx };
  }

  if (tier === "orta") {
    const base = QUESTIONS[10 + (rnd() % (QUESTIONS.length - 10))];
    const extraDistractors = ["Kapasitör", "Röle", "Transistör", "Kablo", "Breadboard"].filter((x) => !base.options.includes(x));
    const opts = [...base.options, extraDistractors[rnd() % extraDistractors.length]];
    const sh = shuffleOpts(opts, base.answerIdx);
    return { ...base, id: 10000 + seed, title: `${tName} • Bilgi #${seed}`, options: sh.options, answerIdx: sh.answerIdx };
  }

  if (tier === "ultra" && rnd() % 3 === 0) {
    const sec = 1 + (rnd() % 5);
    const ms = sec * 1000;
    const sh = shuffleOpts([`delay(${ms});`, `delay(${sec});`, `delay(${sec * 100});`, `delay(${sec * 10});`], 0);
    return {
      id: 10000 + seed,
      title: `${tName} • Zamanlama #${seed}`,
      q: `Arduino'da LED'i tam ${sec} saniye açık tutmak için hangi komut yazılır?`,
      options: sh.options,
      answerIdx: sh.answerIdx,
      explain: `1 saniye = 1000 ms olduğu için ${sec} saniye = delay(${ms});`,
    };
  }

  const pick = ADVANCED_QUIZ_BANK[rnd() % ADVANCED_QUIZ_BANK.length];
  const sh = shuffleOpts(pick.options, pick.answerIdx);
  return {
    id: 10000 + seed,
    title: `${tName} • Robotik Uzmanı #${seed}`,
    q: pick.q,
    options: sh.options,
    answerIdx: sh.answerIdx,
    explain: pick.explain,
  };
}

interface PrimaryQuizGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function PrimaryQuizGame({ solvedIds = [], onSolve }: PrimaryQuizGameProps) {
  const arena = useGameArena({
    gameKey: "primary_quiz",
    returnPath: "/ilkokul?game=quiz&arena=1",
    allItems: QUESTIONS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaPrimaryQuiz(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const q = arena.currentItem;

  useEffect(() => {
    setStatus("idle");
    setPickedIdx(null);
  }, [q.id, arena.mode, arena.tier, arena.infSeed]);

  const pick = (i: number) => {
    setPickedIdx(i);
    if (i === q.answerIdx) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-cyan-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      {arena.mode === "basic" ? (
        <BasicLevelStrip
          items={arena.basicItems}
          activeIdx={arena.idx}
          maxUnlockedIdx={arena.maxUnlockedIdx}
          solvedIds={solvedIds}
          onSelect={(i) => {
            if (arena.selectBasicIdx(i)) {
              setStatus("idle");
              setPickedIdx(null);
            }
          }}
          getLabel={(item) => item.title}
          accent="cyan"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {q.title}</p>
      )}

      <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-6 text-center space-y-2">
        <Cpu className="h-8 w-8 text-cyan-600 mx-auto" />
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{q.q}</h3>
      </div>

      <div className={`grid grid-cols-1 ${q.options.length >= 4 ? "sm:grid-cols-2 max-w-2xl" : "sm:grid-cols-3 max-w-2xl"} gap-3 mx-auto`}>
        {q.options.map((opt, i) => {
          const isPicked = pickedIdx === i;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={opt}
              onClick={() => pick(i)}
              className={`rounded-2xl border-4 px-5 py-4 text-base font-extrabold active:scale-95 transition ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-cyan-400 hover:bg-cyan-50"
              }`}
            >
              {opt} {isRight && "✓"} {isWrong && "✗"}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Doğru! ${q.explain}`}
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedIdx(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! Tekrar düşün." />}
      </>
      )}
    </div>
  );
}
