"use client";

import { useEffect, useState } from "react";
import { GitBranch } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";

interface CondScenario {
  id: number;
  title: string;
  rule: string;
  situation: string;
  options: string[];
  answerIdx: number;
}

const SCENARIOS: CondScenario[] = [
  { id: 1, title: "1. Yağmur Sensörü", rule: "EĞER yağmur yağıyorsa ŞEMSİYE AÇ, DEĞİLSE GÜNEŞ GÖZLÜĞÜ TAK.", situation: "Şu an dışarıda yağmur yağıyor.", options: ["Şemsiye aç", "Güneş gözlüğü tak", "Uyu"], answerIdx: 0 },
  { id: 2, title: "2. Park Sensörü", rule: "EĞER mesafe < 20 cm ise DUR, DEĞİLSE İLERİ GİT.", situation: "Sensör 12 cm ölçtü.", options: ["İleri git", "Dur", "Hızlan"], answerIdx: 1 },
  { id: 3, title: "3. Gece Lambası", rule: "EĞER oda karanlıksa LED'i YAK, DEĞİLSE LED'i SÖNDÜR.", situation: "Güneş doğdu, oda aydınlık.", options: ["LED'i yak", "LED'i söndür", "Bip çal"], answerIdx: 1 },
  { id: 4, title: "4. Akıllı Klima", rule: "EĞER sıcaklık > 26°C ise FAN AÇ, DEĞİLSE FAN KAPAT.", situation: "Oda sıcaklığı 30°C.", options: ["Fan aç", "Fan kapat", "Işıkları kapat"], answerIdx: 0 },
  { id: 5, title: "5. Otomatik Kapı", rule: "EĞER biri yaklaşırsa KAPIYI AÇ, DEĞİLSE KAPALI TUT.", situation: "Kimse kapının önünde değil.", options: ["Kapıyı aç", "Kapıyı kapalı tut", "Zil çal"], answerIdx: 1 },
  { id: 6, title: "6. Robot Pili", rule: "EĞER pil < %20 ise ŞARJA GİT, DEĞİLSE OYNA.", situation: "Robotun pili %15 kaldı.", options: ["Oyna", "Şarja git", "Zıpla"], answerIdx: 1 },
  { id: 7, title: "7. Trafik Işığı", rule: "EĞER ışık YEŞİL ise GEÇ, DEĞİLSE BEKLE.", situation: "Trafik ışığı kırmızı yanıyor.", options: ["Geç", "Bekle", "Koş"], answerIdx: 1 },
  { id: 8, title: "8. Çiçek Sulama", rule: "EĞER toprak kuruysa SULA, DEĞİLSE BEKLE.", situation: "Toprak nem sensörü 'KURU' diyor.", options: ["Sula", "Bekle", "Buda"], answerIdx: 0 },
  { id: 9, title: "9. Skor Kontrolü", rule: "EĞER puan >= 50 ise KUPA VER, DEĞİLSE TEKRAR DENE.", situation: "Öğrencinin puanı 65.", options: ["Kupa ver", "Tekrar dene", "Sıfırla"], answerIdx: 0 },
  { id: 10, title: "10. Buton Oyunu", rule: "EĞER butona basıldıysa MÜZİK ÇAL, DEĞİLSE SUS.", situation: "Butona kimse basmıyor.", options: ["Müzik çal", "Sus", "Dans et"], answerIdx: 1 },
  { id: 11, title: "11. Yangın Alarmı", rule: "EĞER duman varsa ALARM ÇAL, DEĞİLSE YEŞİL IŞIK YAK.", situation: "Mutfakta duman algılandı.", options: ["Yeşil ışık yak", "Alarm çal", "Klima aç"], answerIdx: 1 },
  { id: 12, title: "12. Asansör Yükü", rule: "EĞER ağırlık > 500 kg ise UYAR, DEĞİLSE HAREKET ET.", situation: "Asansörde 350 kg var.", options: ["Uyar", "Hareket et", "Kapıyı kilitle"], answerIdx: 1 },
  { id: 13, title: "13. Akıllı Musluk", rule: "EĞER el algılandıysa SU AKIT, DEĞİLSE SUYU KES.", situation: "Elini musluğun altına uzattın.", options: ["Su akıt", "Suyu kes", "Işık yak"], answerIdx: 0 },
  { id: 14, title: "14. Donma Uyarısı", rule: "EĞER sıcaklık <= 0°C ise 'BUZ' YAZ, DEĞİLSE 'NORMAL' YAZ.", situation: "Dışarısı -3°C.", options: ["NORMAL yaz", "BUZ yaz", "SICAK yaz"], answerIdx: 1 },
  { id: 15, title: "15. Çizgi İzleyen", rule: "EĞER çizgi sağdaysa SAĞA DÖN, DEĞİLSE İLERİ GİT.", situation: "Siyah çizgi tam ortada.", options: ["Sağa dön", "İleri git", "Geri git"], answerIdx: 1 },
  { id: 16, title: "16. Şifre Kontrolü", rule: "EĞER şifre == 1234 ise KAPI AÇ, DEĞİLSE HATA VER.", situation: "Kullanıcı 1234 girdi.", options: ["Kapı aç", "Hata ver", "Kapat"], answerIdx: 0 },
  { id: 17, title: "17. Kedi Mama Kabı", rule: "EĞER mama boşsa DOLDUR, DEĞİLSE BEKLE.", situation: "Kap tamamen dolu.", options: ["Doldur", "Bekle", "Ses çıkar"], answerIdx: 1 },
  { id: 18, title: "18. Akıllı Çöp Kutusu", rule: "EĞER mesafe < 10 cm ise KAPAĞI AÇ, DEĞİLSE KAPAT.", situation: "Elini 6 cm yaklaştırdın.", options: ["Kapağı aç", "Kapat", "Bip çal"], answerIdx: 0 },
  { id: 19, title: "19. Oyun Canı", rule: "EĞER can == 0 ise 'OYUN BİTTİ', DEĞİLSE DEVAM ET.", situation: "Oyuncunun 2 canı var.", options: ["OYUN BİTTİ", "Devam et", "Çıkış yap"], answerIdx: 1 },
  { id: 20, title: "20. Güneş Paneli", rule: "EĞER ışık > 600 ise ŞARJ ET, DEĞİLSE PİL KULLAN.", situation: "Işık sensörü 850 ölçtü.", options: ["Pil kullan", "Şarj et", "Uyku modu"], answerIdx: 1 },
  { id: 21, title: "21. Bisiklet Kaskı", rule: "EĞER kask takılıysa BAŞLA, DEĞİLSE UYARI VER.", situation: "Kask takılı değil.", options: ["Başla", "Uyarı ver", "Hızlan"], answerIdx: 1 },
  { id: 22, title: "22. Ses Ölçer", rule: "EĞER ses > 80 dB ise 'SESSİZ OL', DEĞİLSE 'İYİ'.", situation: "Sınıfta ses 90 dB.", options: ["SESSİZ OL", "İYİ", "Alkışla"], answerIdx: 0 },
  { id: 23, title: "23. Kuru Çamaşır", rule: "EĞER yağmur varsa İÇERİ AL, DEĞİLSE DIŞARIDA BIRAK.", situation: "Hava güneşli.", options: ["İçeri al", "Dışarıda bırak", "Yıka"], answerIdx: 1 },
  { id: 24, title: "24. Çalar Saat", rule: "EĞER saat == 07:00 ise ÇAL, DEĞİLSE BEKLE.", situation: "Saat şu an 07:00.", options: ["Çal", "Bekle", "Kapan"], answerIdx: 0 },
  { id: 25, title: "25. Robot Şampiyonu", rule: "EĞER tüm görevler bittiyse MADALYA VER, DEĞİLSE DEVAM ET.", situation: "Tüm 25 görev tamamlandı!", options: ["Madalya ver", "Devam et", "Sil"], answerIdx: 0 },
];

interface ConditionQuizGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function ConditionQuizGame({ solvedIds = [], onSolve }: ConditionQuizGameProps) {
  const arena = useGameArena({
    gameKey: "primary_cond",
    returnPath: "/ilkokul?game=cond&arena=1",
    allItems: SCENARIOS,
    solvedIds,
    onSolve,
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const sc = arena.currentItem;

  useEffect(() => {
    setStatus("idle");
    setPickedIdx(null);
  }, [sc.id, arena.mode, arena.tier, arena.infSeed]);

  const pick = (i: number) => {
    setPickedIdx(i);
    if (i === sc.answerIdx) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-amber-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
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
          getLabel={(s) => s.title}
          accent="amber"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {sc.title}</p>
      )}

      <div className="rounded-2xl bg-slate-900 text-white p-5 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400">
          <GitBranch className="h-4 w-4" /> KURAL (Koşul)
        </div>
        <p className="font-mono text-sm sm:text-base text-cyan-300">{sc.rule}</p>
        <div className="rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-amber-100">
          Durum: {sc.situation}
        </div>
      </div>

      <p className="text-center text-sm font-bold text-slate-700">Bu durumda robot ne yapmalı?</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
        {sc.options.map((opt, i) => {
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
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-amber-400 hover:bg-amber-50"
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
          message="Doğru! Harika mantık!"
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedIdx(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! Kuralı tekrar oku." />}
      </>
      )}
    </div>
  );
}
