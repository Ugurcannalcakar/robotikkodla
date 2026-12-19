"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { RobotSprite } from "@/components/GameSprites";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface PartQuiz {
  id: number;
  title: string;
  question: string;
  hint: string;
  options: { emoji: string; label: string; isCorrect: boolean }[];
}

const QUIZZES: PartQuiz[] = [
  { id: 1, title: "1. Robotun Enerjisi", question: "Robot çalışmak için enerjisini hangisinden alır?", hint: "Tıpkı oyuncak arabanın içindeki gibi!", options: [{ emoji: "🔋", label: "Pil", isCorrect: true }, { emoji: "🍎", label: "Elma", isCorrect: false }, { emoji: "🪑", label: "Sandalye", isCorrect: false }] },
  { id: 2, title: "2. Robotun Hareketi", question: "Robot ileri ve geri gitmek için hangisini kullanır?", hint: "Dönerek robotu hareket ettirir!", options: [{ emoji: "📚", label: "Kitap", isCorrect: false }, { emoji: "⚙️", label: "Tekerlek / Motor", isCorrect: true }, { emoji: "🎈", label: "Balon", isCorrect: false }] },
  { id: 3, title: "3. Robotun Gözleri", question: "Robot önündeki engeli hangisiyle görür?", hint: "Uzaklığı ölçen akıllı sensör!", options: [{ emoji: "👀", label: "Mesafe Sensörü", isCorrect: true }, { emoji: "🧦", label: "Çorap", isCorrect: false }, { emoji: "🥄", label: "Kaşık", isCorrect: false }] },
  { id: 4, title: "4. Robotun Işığı", question: "Robot renkli ışık yakmak için hangisini kullanır?", hint: "Küçük renkli ampule benzer!", options: [{ emoji: "✏️", label: "Kalem", isCorrect: false }, { emoji: "💡", label: "LED Işık", isCorrect: true }, { emoji: "🧤", label: "Eldiven", isCorrect: false }] },
  { id: 5, title: "5. Robotun Sesi", question: "Robot 'bip bip' diye ses çıkarmak için hangisini kullanır?", hint: "Müzik ve uyarı sesi verir!", options: [{ emoji: "🔊", label: "Hoparlör", isCorrect: true }, { emoji: "🍉", label: "Karpuz", isCorrect: false }, { emoji: "🛏️", label: "Yastık", isCorrect: false }] },
  { id: 6, title: "6. Robotun Beyni", question: "Robot komutları hangisiyle düşünüp uygular?", hint: "İçinde kodlar saklanan küçük kart!", options: [{ emoji: "🍞", label: "Ekmek", isCorrect: false }, { emoji: "🧠", label: "Kontrol Kartı", isCorrect: true }, { emoji: "🎩", label: "Şapka", isCorrect: false }] },
  { id: 7, title: "7. Elektrik Taşıyan", question: "Robotun parçalarını birbirine hangisi bağlar?", hint: "İnce ve renkli ipler gibidir!", options: [{ emoji: "🔌", label: "Kablo", isCorrect: true }, { emoji: "🍌", label: "Muz", isCorrect: false }, { emoji: "🧸", label: "Ayıcık", isCorrect: false }] },
  { id: 8, title: "8. Açma / Kapama", question: "Robotu başlatmak için hangisine basarız?", hint: "Parmağımızla bastığımız düğme!", options: [{ emoji: "🌸", label: "Çiçek", isCorrect: false }, { emoji: "🔘", label: "Buton", isCorrect: true }, { emoji: "🧀", label: "Peynir", isCorrect: false }] },
  { id: 9, title: "9. Robotun Ekranı", question: "Robot yazıları veya gülen yüzü nerede gösterir?", hint: "Televizyon gibi parlar!", options: [{ emoji: "🖥️", label: "Ekran", isCorrect: true }, { emoji: "🥕", label: "Havuç", isCorrect: false }, { emoji: "👟", label: "Ayakkabı", isCorrect: false }] },
  { id: 10, title: "10. Güneşle Şarj", question: "Doğa dostu robot enerjisini hangisinden alabilir?", hint: "Gökyüzünde parlayan büyük ışık!", options: [{ emoji: "❄️", label: "Kar Tanesi", isCorrect: false }, { emoji: "☀️", label: "Güneş Paneli", isCorrect: true }, { emoji: "🍩", label: "Donut", isCorrect: false }] },
  { id: 11, title: "11. Sıcaklık Ölçer", question: "Robot odanın sıcak mı soğuk mu olduğunu nasıl anlar?", hint: "Havanın ısısını ölçer!", options: [{ emoji: "🌡️", label: "Sıcaklık Sensörü", isCorrect: true }, { emoji: "🎸", label: "Gitar", isCorrect: false }, { emoji: "🍪", label: "Kurabiye", isCorrect: false }] },
  { id: 12, title: "12. Robotun Kolu", question: "Robot kutu veya oyuncak tutmak için hangisini kullanır?", hint: "Açılıp kapanan parmak gibi!", options: [{ emoji: "🍦", label: "Dondurma", isCorrect: false }, { emoji: "🦾", label: "Robot Kol", isCorrect: true }, { emoji: "☁️", label: "Bulut", isCorrect: false }] },
  { id: 13, title: "13. Uzaktan Kumanda", question: "Robotu oturduğumuz yerden hangisiyle yönetiriz?", hint: "Üzerinde yön tuşları olan cihaz!", options: [{ emoji: "🎮", label: "Kumanda", isCorrect: true }, { emoji: "🥒", label: "Salatalık", isCorrect: false }, { emoji: "🧣", label: "Atkı", isCorrect: false }] },
  { id: 14, title: "14. Kod Yazma Yeri", question: "Robota görevleri hangi araçla yazarız?", hint: "Ekranı ve klavyesi vardır!", options: [{ emoji: "🚲", label: "Bisiklet", isCorrect: false }, { emoji: "💻", label: "Bilgisayar", isCorrect: true }, { emoji: "🍰", label: "Pasta", isCorrect: false }] },
  { id: 15, title: "15. Robotun Şarjı", question: "Robotun pili bitince onu neyle doldururuz?", hint: "Prize takılan kablo!", options: [{ emoji: "🔌", label: "Şarj Kablosu", isCorrect: true }, { emoji: "🍕", label: "Pizza", isCorrect: false }, { emoji: "🦋", label: "Kelebek", isCorrect: false }] },
  { id: 16, title: "16. Uçan Robot", question: "Gökyüzünde uçan küçük robotlara ne denir?", hint: "Pervaneleri dönerek havalanır!", options: [{ emoji: "🐢", label: "Kaplumbağa", isCorrect: false }, { emoji: "🚁", label: "Dron", isCorrect: true }, { emoji: "🥔", label: "Patates", isCorrect: false }] },
  { id: 17, title: "17. Işığı Fark Eden", question: "Robot karanlık olduğunu nasıl anlar?", hint: "Işık gelince değerini değiştirir!", options: [{ emoji: "🔦", label: "Işık Sensörü", isCorrect: true }, { emoji: "🍇", label: "Üzüm", isCorrect: false }, { emoji: "🪑", label: "Masa", isCorrect: false }] },
  { id: 18, title: "18. Uzay Robotu", question: "Başka gezegenlerde dolaşan robota ne denir?", hint: "Mars'a giden tekerlekli kaşif!", options: [{ emoji: "🐟", label: "Balık", isCorrect: false }, { emoji: "🚀", label: "Uzay Aracı", isCorrect: true }, { emoji: "🍭", label: "Şeker", isCorrect: false }] },
  { id: 19, title: "19. Robotun Kulağı", question: "Robot bizim sesimizi hangisiyle duyar?", hint: "Şarkı söylerken kullandığımız alet!", options: [{ emoji: "🎤", label: "Mikrofon", isCorrect: true }, { emoji: "🧤", label: "Eldiven", isCorrect: false }, { emoji: "🍊", label: "Portakal", isCorrect: false }] },
  { id: 20, title: "20. Akıllı Saat", question: "Kolumuzda adımımızı sayan küçük bilgisayar hangisidir?", hint: "Saati de gösterir!", options: [{ emoji: "🍇", label: "Üzüm", isCorrect: false }, { emoji: "⌚", label: "Akıllı Saat", isCorrect: true }, { emoji: "🥄", label: "Kaşık", isCorrect: false }] },
  { id: 21, title: "21. Fotoğraf Çeken", question: "Robot etrafındaki renkleri hangi parçayla çeker?", hint: "Fotoğraf makinesi gibidir!", options: [{ emoji: "📷", label: "Kamera", isCorrect: true }, { emoji: "🍞", label: "Ekmek", isCorrect: false }, { emoji: "🧦", label: "Çorap", isCorrect: false }] },
  { id: 22, title: "22. Temizlik Robotu", question: "Evde kendi kendine yerleri süpüren araç hangisidir?", hint: "Yuvarlak ve tekerleklidir!", options: [{ emoji: "🎸", label: "Gitar", isCorrect: false }, { emoji: "🧹", label: "Robot Süpürge", isCorrect: true }, { emoji: "🍌", label: "Muz", isCorrect: false }] },
  { id: 23, title: "23. Mıknatıs Gücü", question: "Metal parçaları kendine çeken şey nedir?", hint: "Buzdolabına yapışan taş!", options: [{ emoji: "🧲", label: "Mıknatıs", isCorrect: true }, { emoji: "🍉", label: "Karpuz", isCorrect: false }, { emoji: "🎈", label: "Balon", isCorrect: false }] },
  { id: 24, title: "24. Çarklı Sistem", question: "Motorun dönüşünü tekerleğe hangisi aktarır?", hint: "Dişli yuvarlak parça!", options: [{ emoji: "🍩", label: "Simit", isCorrect: false }, { emoji: "⚙️", label: "Dişli Çark", isCorrect: true }, { emoji: "🌸", label: "Çiçek", isCorrect: false }] },
  { id: 25, title: "25. Robot Ustası", question: "Kendi robotunu tasarlayan kişiye ne denir?", hint: "Yeni icatlar yapan bilim insanı!", options: [{ emoji: "🧑‍🔬", label: "Mühendis", isCorrect: true }, { emoji: "🐸", label: "Kurbağa", isCorrect: false }, { emoji: "🌳", label: "Ağaç", isCorrect: false }] },
];

const PART_CATALOG: { emoji: string; label: string; question: string; hint: string; hardQuestion: string }[] = [
  { emoji: "🔋", label: "Pil", question: "Robot çalışmak için enerjisini hangisinden alır?", hint: "Tıpkı oyuncak arabanın içindeki gibi!", hardQuestion: "Robotun motor ve ışıkları hiç çalışmıyor. İlk önce hangi enerji parçasını kontrol etmeliyiz?" },
  { emoji: "⚙️", label: "Tekerlek / Motor", question: "Robot ileri ve geri gitmek için hangisini kullanır?", hint: "Dönerek robotu hareket ettirir!", hardQuestion: "Robotun olduğu yerde kalmayıp piste ilerlemesini sağlayan hareket parçası hangisidir?" },
  { emoji: "👀", label: "Mesafe Sensörü", question: "Robot önündeki engeli hangisiyle görür?", hint: "Uzaklığı ölçen akıllı sensör!", hardQuestion: "Duvara çarpmadan önce durması gereken bir robotta hangi parça uzaklığı ölçer?" },
  { emoji: "💡", label: "LED Işık", question: "Robot renkli ışık yakmak için hangisini kullanır?", hint: "Küçük renkli ampule benzer!", hardQuestion: "Robot görevi tamamladığında yeşil sinyal yakmak için hangi çıkış elemanını kullanır?" },
  { emoji: "🔊", label: "Hoparlör / Buzzer", question: "Robot 'bip bip' diye ses çıkarmak için hangisini kullanır?", hint: "Müzik ve uyarı sesi verir!", hardQuestion: "Robot tehlike anında sesli uyarı (alarm) vermek için hangi parçayı çalıştırır?" },
  { emoji: "🧠", label: "Kontrol Kartı", question: "Robot komutları hangisiyle düşünüp uygular?", hint: "İçinde kodlar saklanan küçük kart!", hardQuestion: "Sensörden gelen bilgiyi okuyup motorlara emir gönderen robot beyni hangisidir?" },
  { emoji: "🔌", label: "Kablo", question: "Robotun parçalarını birbirine hangisi bağlar?", hint: "İnce ve renkli ipler gibidir!", hardQuestion: "Elektriği ve sinyalleri pilden sensörlere taşıyan bağlantı elemanı hangisidir?" },
  { emoji: "🔘", label: "Buton", question: "Robotu başlatmak için hangisine basarız?", hint: "Parmağımızla bastığımız düğme!", hardQuestion: "Kullanıcının tek dokunuşla robota başla komutu verdiği giriş elemanı hangisidir?" },
  { emoji: "🖥️", label: "Ekran", question: "Robot yazıları veya gülen yüzü nerede gösterir?", hint: "Televizyon gibi parlar!", hardQuestion: "Robotun pil yüzdesini ve puanı görsel olarak yansıttığı parça hangisidir?" },
  { emoji: "☀️", label: "Güneş Paneli", question: "Doğa dostu robot enerjisini hangisinden alabilir?", hint: "Gökyüzünde parlayan büyük ışık!", hardQuestion: "Uzayda veya bahçede ışıktan elektrik üreten yenilenebilir enerji parçası hangisidir?" },
  { emoji: "🌡️", label: "Sıcaklık Sensörü", question: "Robot odanın sıcak mı soğuk mu olduğunu nasıl anlar?", hint: "Havanın ısısını ölçer!", hardQuestion: "Akıllı serada fanı sıcaklığa göre açan algılayıcı parça hangisidir?" },
  { emoji: "🦾", label: "Robot Kol", question: "Robot kutu veya oyuncak tutmak için hangisini kullanır?", hint: "Açılıp kapanan parmak gibi!", hardQuestion: "Fabrikada nesneleri tutup başka bir rafa taşıyan mekanik parça hangisidir?" },
  { emoji: "🔦", label: "Işık Sensörü", question: "Robot karanlık olduğunu nasıl anlar?", hint: "Işık gelince değerini değiştirir!", hardQuestion: "Akşam olunca gece lambasını otomatik yakan sensör hangisidir?" },
  { emoji: "🎤", label: "Mikrofon", question: "Robot bizim sesimizi hangisiyle duyar?", hint: "Şarkı söylerken kullandığımız alet!", hardQuestion: "Alkış sesiyle robotu dans ettirmek için hangi giriş sensörü gerekir?" },
  { emoji: "📷", label: "Kamera", question: "Robot etrafındaki renkleri ve nesneleri hangi parçayla çeker?", hint: "Fotoğraf makinesi gibidir!", hardQuestion: "Yapay zekâlı robotun trafik levhalarını tanıması için hangi sensör şarttır?" },
  { emoji: "🧲", label: "Mıknatıs", question: "Metal parçaları kendine çeken şey nedir?", hint: "Buzdolabına yapışan taş!", hardQuestion: "Robotun demir vidaları dokunmadan toplaması için ucuna ne takılır?" },
];

const FUN_DISTRACTORS = [
  { emoji: "🍎", label: "Elma" },
  { emoji: "🪑", label: "Sandalye" },
  { emoji: "🧦", label: "Çorap" },
  { emoji: "🍉", label: "Karpuz" },
  { emoji: "🍞", label: "Ekmek" },
  { emoji: "🍌", label: "Muz" },
  { emoji: "🌸", label: "Çiçek" },
  { emoji: "🥕", label: "Havuç" },
  { emoji: "🍪", label: "Kurabiye" },
  { emoji: "🍕", label: "Pizza" },
];

function generateArenaRobotPart(tier: ArenaTier, seed: number): PartQuiz {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const shuffleLocal = <T,>(arr: T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = rnd() % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const correct = PART_CATALOG[rnd() % PART_CATALOG.length];
  const otherParts = shuffleLocal(PART_CATALOG.filter((p) => p.label !== correct.label));
  const distractors =
    tier === "kolay"
      ? shuffleLocal(FUN_DISTRACTORS).slice(0, 2)
      : tier === "orta"
      ? otherParts.slice(0, 2).map((p) => ({ emoji: p.emoji, label: p.label }))
      : otherParts.slice(0, 3).map((p) => ({ emoji: p.emoji, label: p.label }));

  const options = shuffleLocal([
    { emoji: correct.emoji, label: correct.label, isCorrect: true },
    ...distractors.map((d) => ({ emoji: d.emoji, label: d.label, isCorrect: false })),
  ]);

  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return {
    id: 10000 + seed,
    title: `${tName} • ${correct.label} #${seed}`,
    question: tier === "ultra" || tier === "zor" ? correct.hardQuestion : correct.question,
    hint: correct.hint,
    options,
  };
}

interface RobotPartsGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function RobotPartsGame({ solvedIds = [], onSolve }: RobotPartsGameProps) {
  const arena = useGameArena({
    gameKey: "preschool_parts",
    returnPath: "/okul-oncesi?game=parts&arena=1",
    allItems: QUIZZES,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaRobotPart(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedLabel, setPickedLabel] = useState<string | null>(null);
  const quiz = arena.currentItem;
  const [shuffledOpts, setShuffledOpts] = useState(quiz.options);

  useEffect(() => {
    const arr = [...quiz.options];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setShuffledOpts(arr);
    setStatus("idle");
    setPickedLabel(null);
  }, [quiz.id, arena.mode, arena.tier, arena.infSeed, quiz.options]);

  const pick = (correct: boolean, label: string) => {
    setPickedLabel(label);
    if (correct) {
      setStatus("right");
      speakTr(`Harika! Doğru cevap ${label}!`);
      arena.handleWin();
    } else {
      setStatus("wrong");
      speakTr(`Tekrar dene! ${quiz.hint}`);
    }
  };

  return (
    <div className="rounded-3xl border border-cyan-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {arena.mode === "basic" ? (
          <BasicLevelStrip
            items={arena.basicItems}
            activeIdx={arena.idx}
            maxUnlockedIdx={arena.maxUnlockedIdx}
            solvedIds={solvedIds}
            onSelect={(i) => {
              if (arena.selectBasicIdx(i)) {
                setStatus("idle");
                setPickedLabel(null);
              }
            }}
            getLabel={(q) => q.title}
            accent="cyan"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {quiz.title}</span>
        )}
        <button
          onClick={() => speakTr(quiz.question)}
          className="inline-flex items-center gap-1 rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Soruyu Dinle
        </button>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-cyan-50 via-sky-50 to-white border-2 border-cyan-200/80 p-5 text-center flex flex-col items-center">
        <RobotSprite mood={status === "right" ? "happy" : status === "wrong" ? "dizzy" : "normal"} className="h-16 w-16 mb-2" />
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{quiz.question}</h3>
      </div>

      <div className={`grid grid-cols-1 ${shuffledOpts.length >= 4 ? "sm:grid-cols-2 lg:grid-cols-4 max-w-3xl" : "sm:grid-cols-3 max-w-2xl"} gap-4 mx-auto`}>
        {shuffledOpts.map((opt) => {
          const isPicked = pickedLabel === opt.label;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={opt.label}
              onClick={() => pick(opt.isCorrect, opt.label)}
              className={`relative flex flex-col items-center justify-center rounded-3xl border-4 p-6 shadow-sm active:scale-95 transition ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white scale-105 shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-cyan-400 hover:bg-cyan-50"
              }`}
            >
              <span className="text-6xl mb-2">{opt.emoji}</span>
              <span className="text-base font-extrabold">{opt.label}</span>
              {isRight && <span className="absolute right-3 top-2 text-xl font-extrabold">✓ Doğru</span>}
              {isWrong && <span className="absolute right-3 top-2 text-xl font-extrabold">✗</span>}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message="Doğru! Robot parçasını tanıdın!"
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedLabel(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && (
        <FeedbackBanner status="wrong" message={`Yanlış! ${quiz.hint}`} />
      )}
      </>
      )}
    </div>
  );
}
