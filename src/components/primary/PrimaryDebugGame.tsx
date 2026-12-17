"use client";

import { useEffect, useState } from "react";
import { Bug } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";

interface DebugQ {
  id: number;
  title: string;
  problem: string;
  options: string[];
  answerIdx: number;
  explain: string;
}

const BUGS: DebugQ[] = [
  { id: 1, title: "1. Yanmayan LED", problem: "Robot kodu: 'LED'i YAK' yazıyor ama devreye pil bağlanmamış.", options: ["Pil / güç eksik", "LED rengi yanlış", "Ekran küçük"], answerIdx: 0, explain: "Elektrik olmadan hiçbir elektronik parça çalışmaz." },
  { id: 2, title: "2. Hemen Sönen Işık", problem: "LED_YAK → LED_SÖNDÜR (arada bekleme yok!)", options: ["Bekle bloğu eksik", "Kablo kısa", "Direnç yok"], answerIdx: 0, explain: "Bekle komutu olmazsa LED gözle görünmeyecek kadar hızlı yanıp söner." },
  { id: 3, title: "3. Yanan LED", problem: "LED doğrudan 5V'a bağlandı ve kısa sürede bozuldu.", options: ["Direnç eksik", "Buzzer eksik", "Servo ters"], answerIdx: 0, explain: "LED mutlaka dirençle (örn. 220Ω) korunmalıdır." },
  { id: 4, title: "4. Sonsuz Dönüş", problem: "Robot hep aynı yerde kendi etrafında dönüyor.", options: ["İleri git eksik", "Pil dolu", "Işık açık"], answerIdx: 0, explain: "Sadece 'Sağa Dön' yazılırsa robot yerinde döner." },
  { id: 5, title: "5. Ters Sensör", problem: "Park sensörü engel yokken bile ötüyor.", options: ["Koşul (< yerine >) ters", "Tekerlek büyük", "Renk kırmızı"], answerIdx: 0, explain: "Mesafe < 20 yerine > 20 yazılırsa uzakken öter!" },
  { id: 6, title: "6. Sessiz Buzzer", problem: "Buzzer'a sabit 5V verildi ama melodi çalmadı.", options: ["Frekans (tone) gerek", "Kablo mavi", "Düğme büyük"], answerIdx: 0, explain: "Pasif buzzer'da ses için farklı frekanslı sinyal gerekir." },
  { id: 7, title: "7. Sayılmayan Puan", problem: "Oyun bitiyor ama puan hep 0 kalıyor.", options: ["puan = puan + 1 eksik", "Ekran parlak", "Ses kısık"], answerIdx: 0, explain: "Skor değişkenini her başarıda artırmak gerekir." },
  { id: 8, title: "8. Açılmayan Kapı", problem: "Kodda 'kapiAc()' yazıldı ama hiç çağrılmadı.", options: ["Fonksiyon çağrılmamış", "Kapı yeşil", "İnternet yok"], answerIdx: 0, explain: "Bir görevi tanımlamak yetmez, çalıştırmak da gerekir." },
  { id: 9, title: "9. Çarpan Robot", problem: "Robot tam duvarın önünde durmak yerine duvara çarpıyor.", options: ["Durma mesafesi çok küçük", "Tekerlek mavi", "Pil yeni"], answerIdx: 0, explain: "Mesafe eşiği 2 cm yerine 15–20 cm seçilmelidir." },
  { id: 10, title: "10. Yanlış Pin", problem: "LED 13. pine takılı ama kod 9. pini yakıyor.", options: ["Pin numarası uyuşmuyor", "Direnç beyaz", "Masa eğri"], answerIdx: 0, explain: "Koddaki pin ile kablodaki pin aynı olmalıdır." },
  { id: 11, title: "11. Donan Program", problem: "Döngüde 'bekle' olmadığı için sistem sürekli ekran basıyor.", options: ["Gecikme (delay) eklenmeli", "Klavye siyah", "Pil küçük"], answerIdx: 0, explain: "Kısa bir bekleme eklemek programı düzenli çalıştırır." },
  { id: 12, title: "12. Eksik GND", problem: "Sadece 5V kablosu bağlandı, eksi hat boş kaldı.", options: ["GND (devre tamamlanmadı)", "Servo açısı 0", "Sıcaklık yüksek"], answerIdx: 0, explain: "Elektrik akımının dönmesi için GND bağlantısı şarttır." },
  { id: 13, title: "13. Yanlış Yön", problem: "Robot sola dönmek yerine sağa dönüyor.", options: ["Dönüş bloğu ters", "Buzzer açık", "Ekran kapalı"], answerIdx: 0, explain: "'Sağa Dön' yerine 'Sola Dön' bloğu seçilmelidir." },
  { id: 14, title: "14. Sıfırlanan Liste", problem: "Her turda 'skor = 0' komutu döngünün içinde kalmış.", options: ["skor = 0 dışarı alınmalı", "Kablo uzun", "Pil 9V"], answerIdx: 0, explain: "Başlangıç değerleri döngünün dışına (setup) yazılır." },
  { id: 15, title: "15. Ters LED Bacağı", problem: "LED'in uzun bacağı (Anot) GND'ye bağlanmış.", options: ["LED ters takılmış", "Renk sarı", "Buton küçük"], answerIdx: 0, explain: "LED tek yönlüdür: Uzun bacak (+), kısa bacak (−)." },
  { id: 16, title: "16. Çalışmayan Buton", problem: "Buton kodda okunuyor ama 'EĞER basıldıysa' yok.", options: ["Koşul kontrolü eksik", "LED sönük", "Ekran büyük"], answerIdx: 0, explain: "Okunan değerin bir karar bloğuyla kontrol edilmesi gerekir." },
  { id: 17, title: "17. Aşırı Servo Açısı", problem: "Standart servo motora 250° açısı gönderildi.", options: ["Servo 0–180° çalışır", "Pil çok dolu", "Işık fazla"], answerIdx: 0, explain: "SG90 servo motorlar en fazla 180° dönebilir." },
  { id: 18, title: "18. Karanlıkta Kapalı", problem: "Gece lambası gündüz yanıp gece sönüyor.", options: ["Işık koşulu ters yazılmış", "LED bozuk", "Düğme yok"], answerIdx: 0, explain: "Karanlıkta yakmak için 'ışık < eşik' kullanılmalıdır." },
  { id: 19, title: "19. Tek Seferlik Kod", problem: "Yanıp sönme kodu 'başlangıçta' bloğuna konulmuş.", options: ["'süresiz' bloğuna alınmalı", "Kablo kırmızı", "Masa küçük"], answerIdx: 0, explain: "Sürekli tekrarlanacak kodlar loop içine yazılır." },
  { id: 20, title: "20. Yazı Hatası", problem: "Kodda 'digitalWrit(13, HIGH)' yazılmış.", options: ["Eksik harf ('e' yok)", "LED büyük", "Direnç 220Ω"], answerIdx: 0, explain: "Kodlamada tek bir harf hatası bile programı durdurur." },
  { id: 21, title: "21. Ters Motor", problem: "İleri denildiğinde robot geri gidiyor.", options: ["Motor uçları/yönü ters", "Sensör tozlu", "Ekran mavi"], answerIdx: 0, explain: "Motor bağlantısını veya yön kodunu ters çevirmek gerekir." },
  { id: 22, title: "22. Boş Ekran", problem: "LCD ekranda hiçbir yazı yok çünkü 'lcd.print' yazılmamış.", options: ["Yazdırma komutu eksik", "Kablo yeni", "Buton mavi"], answerIdx: 0, explain: "Ekranda yazı görmek için yazdırma bloğu eklenmelidir." },
  { id: 23, title: "23. Bitmeyen Döngü", problem: "Sayaç hiç artırılmadığı için döngü hiç bitmiyor.", options: ["sayac++ eksik", "Pil zayıf", "LED yeşil"], answerIdx: 0, explain: "Döngünün bitmesi için koşulu değiştiren artış gerekir." },
  { id: 24, title: "24. Yanlış Sıra", problem: "Önce 'mesajı yaz' sonra 'sensörü oku' çalıştırıldı.", options: ["Önce sensör okunmalı", "Buzzer küçük", "Kablo sarı"], answerIdx: 0, explain: "Algoritmada her zaman önce veri okunur, sonra kullanılır." },
  { id: 25, title: "25. Usta Dedektif", problem: "Robot hem dirençsiz LED yakıyor hem 'bekle' bloğu yok.", options: ["Direnç + Bekle eklenmeli", "Sadece renk değiş", "Sadece sil"], answerIdx: 0, explain: "İyi bir mühendis hem donanımı hem kodu birlikte kontrol eder!" },
];

interface PrimaryDebugGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function PrimaryDebugGame({ solvedIds = [], onSolve }: PrimaryDebugGameProps) {
  const arena = useGameArena({
    gameKey: "primary_debug",
    returnPath: "/ilkokul?game=debug&arena=1",
    allItems: BUGS,
    solvedIds,
    onSolve,
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOrig, setPickedOrig] = useState<number | null>(null);
  const bug = arena.currentItem;
  const displayOptions = [0, 1, 2].map((offset) => {
    const origIdx = (bug.id + offset) % 3;
    return { text: bug.options[origIdx], origIdx };
  });

  useEffect(() => {
    setStatus("idle");
    setPickedOrig(null);
  }, [bug.id, arena.mode, arena.tier, arena.infSeed]);

  const pick = (origIdx: number) => {
    setPickedOrig(origIdx);
    if (origIdx === bug.answerIdx) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-rose-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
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
              setPickedOrig(null);
            }
          }}
          getLabel={(b) => b.title}
          accent="rose"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {bug.title}</p>
      )}

      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5 text-center space-y-2">
        <Bug className="h-8 w-8 text-rose-600 mx-auto" />
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{bug.problem}</h3>
      </div>

      <p className="text-center text-sm font-bold text-slate-700">Sence hata (bug) nerede?</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
        {displayOptions.map((opt) => {
          const isPicked = pickedOrig === opt.origIdx;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={opt.text}
              onClick={() => pick(opt.origIdx)}
              className={`rounded-2xl border-4 px-5 py-4 text-sm sm:text-base font-extrabold active:scale-95 transition ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-rose-400 hover:bg-rose-50"
              }`}
            >
              {opt.text} {isRight && "✓"} {isWrong && "✗"}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Doğru! ${bug.explain}`}
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedOrig(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! Tekrar incele." />}
      </>
      )}
    </div>
  );
}
