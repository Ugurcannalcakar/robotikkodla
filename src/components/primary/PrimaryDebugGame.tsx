"use client";

import { useEffect, useState } from "react";
import { Bug } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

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

const HARD_DEBUG_BANK: Omit<DebugQ, "id" | "title">[] = [
  { problem: "Kod: pinMode(9, INPUT); digitalWrite(9, HIGH); → LED yanmıyor!", options: ["INPUT yerine OUTPUT olmalı", "HIGH yerine LOW olmalı", "Pin 9 değiştirilmeli", "delay(100) silinmeli"], answerIdx: 0, explain: "LED'e sinyal göndermek için pinMode(9, OUTPUT) tanımlanmalıdır." },
  { problem: "Kod: EĞER mesafe > 20 İSE DUR → Robot duvar yokken sürekli duruyor!", options: ["Koşul (<) ters yazılmış", "Sensör pili bitmiş", "Motor kablosu uzun", "LED rengi kırmızı"], answerIdx: 0, explain: "Engele yaklaşınca durması için mesafe < 20 yazılmalıdır." },
  { problem: "Kod: SÜRESİZ { skor = 0; skor = skor + 1; } → Skor hep 1 kalıyor!", options: ["skor = 0 döngü dışına alınmalı", "skor + 1 yerine skor - 1", "Süresiz bloğu silinmeli", "Ekran parlaklığı artırılmalı"], answerIdx: 0, explain: "Başlangıç değeri döngü içinde kalırsa her turda sıfırlanır." },
  { problem: "Kod: digitalWrite(13, HIGH); delay(1); digitalWrite(13, LOW); → LED 1 saniye yanmıyor!", options: ["delay(1000) yazılmalı (ms)", "HIGH yerine 5V yazılmalı", "Pin 13 yerine A0 olmalı", "LOW satırı silinmeli"], answerIdx: 0, explain: "delay() milisaniye alır: 1 saniye = 1000 ms." },
  { problem: "Kod: servo.write(240); → SG90 servo motor zorlanıp titriyor!", options: ["Servo açısı 0–180° olmalı", "Servo sadece 90° döner", "digitalWrite kullanılmalı", "Direnç takılmalı"], answerIdx: 0, explain: "Standart SG90 servo motorlar 0° ile 180° arasında çalışır." },
  { problem: "Kod: analogWrite(2, 128); → Arduino Uno'da LED parlaklığı ayarlanmıyor!", options: ["Pin 2 PWM (~) desteklemez", "128 değeri çok küçük", "analogRead kullanılmalı", "GND çıkarılmalı"], answerIdx: 0, explain: "Uno'da PWM pinleri 3, 5, 6, 9, 10 ve 11'dir." },
  { problem: "Potansiyometre A0'da ama kod digitalRead(A0) okuyor → Değer hep 0 veya 1!", options: ["analogRead(A0) kullanılmalı", "A0 yerine D13 takılmalı", "Serial.begin silinmeli", "5V çıkarılmalı"], answerIdx: 0, explain: "0–1023 arası sürekli analog ölçüm için analogRead() gerekir." },
  { problem: "Harici pille beslenen servo rastgele titriyor (Sinyal D9'da, pil + servoda).", options: ["Arduino ve pil GND birleştirilmeli", "Kablo kısaltılmalı", "LED eklenmeli", "Baud hızı düşürülmeli"], answerIdx: 0, explain: "Ortak toprak (GND) olmadan sinyal referansı oluşmaz." },
  { problem: "Buton D4'e bağlı ama basılmadığında bile rastgele 0 ve 1 okuyor!", options: ["Pull-up / Pull-down direnci eksik", "Buton rengi yanlış", "Buzzer bağlı değil", "Ekran küçük"], answerIdx: 0, explain: "INPUT_PULLUP veya 10kΩ direnç pini elektriksel gürültüden korur." },
  { problem: "Kod: TEKRARLA (sayac < 5) { ekranaYaz(sayac); } → Program sonsuz döngüye girdi!", options: ["sayac = sayac + 1 eksik", "5 yerine 10 yazılmalı", "ekranaYaz silinmeli", "sayac = 0 silinmeli"], answerIdx: 0, explain: "Sayaç artmadığı için koşul hep doğru kalır." },
];

function generateArenaPrimaryDebug(tier: ArenaTier, seed: number): DebugQ {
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
    const base = BUGS[rnd() % 12];
    const sh = shuffleOpts(base.options, base.answerIdx);
    return { ...base, id: 10000 + seed, title: `${tName} • Hata Avı #${seed}`, options: sh.options, answerIdx: sh.answerIdx };
  }

  if (tier === "orta" && rnd() % 2 === 0) {
    const pinA = [3, 5, 6, 9, 10, 11][rnd() % 6];
    const pinB = [2, 4, 7, 8, 12, 13][rnd() % 6];
    const sh = shuffleOpts(
      [`Kod Pin ${pinA} yerine Pin ${pinB}'i yakıyor`, "Pil ters takılmış", "Ekran çözünürlüğü düşük", "Döngü sayısı az"],
      0
    );
    return {
      id: 10000 + seed,
      title: `${tName} • Pin Eşleştirme #${seed}`,
      problem: `LED kabloyla Pin ${pinA}'ya bağlı ama kodda digitalWrite(${pinB}, HIGH) yazıyor! Hata nedir?`,
      options: sh.options,
      answerIdx: sh.answerIdx,
      explain: `Devredeki fiziksel pin (${pinA}) ile koddaki pin numarası (${pinB}) eşleşmiyor.`,
    };
  }

  if (tier === "ultra" && rnd() % 2 === 0) {
    const thresh = 15 + (rnd() % 25);
    const sh = shuffleOpts(
      [
        `Eşik operatörü (> yerine <) ve pinMode(INPUT) birlikte hatalı`,
        "Sadece kablo rengi değiştirilmeli",
        "Serial.begin(9600) silinmeli",
        "Bekleme süresi 10 saniye yapılmalı",
      ],
      0
    );
    return {
      id: 10000 + seed,
      title: `${tName} • Çift Hata Analizi #${seed}`,
      problem: `Buzzer D8'de (pinMode(8, INPUT)) ve koşul: 'mesafe > ${thresh} ise ALARM ÇAL'. Engel ${thresh - 5} cm'de ama alarm çalmıyor!`,
      options: sh.options,
      answerIdx: sh.answerIdx,
      explain: `Hem buzzer pini OUTPUT olmalı hem de engel yakınken çalması için mesafe < ${thresh} yazılmalıdır.`,
    };
  }

  const pick = HARD_DEBUG_BANK[rnd() % HARD_DEBUG_BANK.length];
  const sh = shuffleOpts(pick.options, pick.answerIdx);
  return {
    id: 10000 + seed,
    title: `${tName} • Kod Dedektifi #${seed}`,
    problem: pick.problem,
    options: sh.options,
    answerIdx: sh.answerIdx,
    explain: pick.explain,
  };
}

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
    generateArenaItem: (tier, seed) => generateArenaPrimaryDebug(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOrig, setPickedOrig] = useState<number | null>(null);
  const bug = arena.currentItem;
  const displayOptions =
    arena.mode === "infinite"
      ? bug.options.map((text, origIdx) => ({ text, origIdx }))
      : bug.options.map((_, offset) => {
          const origIdx = (bug.id + offset) % bug.options.length;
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

      <div className={`grid grid-cols-1 ${displayOptions.length >= 4 ? "sm:grid-cols-2 max-w-2xl" : "sm:grid-cols-3 max-w-2xl"} gap-3 mx-auto`}>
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
