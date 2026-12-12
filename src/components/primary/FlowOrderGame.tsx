"use client";

import { useState } from "react";
import { CheckCircle2, ListOrdered, RotateCcw } from "lucide-react";

interface FlowPuzzle {
  id: number;
  title: string;
  steps: string[];
}

const FLOWS: FlowPuzzle[] = [
  { id: 1, title: "1. LED Yakma", steps: ["Pini OUTPUT yap", "LED'i HIGH (yak) yap", "1 saniye bekle", "LED'i LOW (söndür) yap"] },
  { id: 2, title: "2. Park Sensörü", steps: ["Ses dalgası gönder", "Yankı süresini ölç", "Mesafeyi hesapla", "Yakınsa buzzer çal"] },
  { id: 3, title: "3. Oyun Skoru", steps: ["skor = 0 tanımla", "Elması yakala", "skor = skor + 1", "Ekrana skoru yaz"] },
  { id: 4, title: "4. Otomatik Kapı", steps: ["Hareketi algıla", "Motoru çalıştır", "Kapıyı aç", "5 sn sonra kapat"] },
  { id: 5, title: "5. Gece Lambası", steps: ["LDR değerini oku", "Karanlık mı kontrol et", "Karanlıksa LED yak", "Aydınlıksa söndür"] },
  { id: 6, title: "6. Akıllı Sulama", steps: ["Toprak nemini oku", "Kuru mu bak", "Pompayı aç", "Islanınca kapat"] },
  { id: 7, title: "7. Trafik Lambası", steps: ["Kırmızı yak (2 sn)", "Sarı yak (1 sn)", "Yeşil yak (2 sn)", "Başa dön"] },
  { id: 8, title: "8. Buton Kontrolü", steps: ["Pini INPUT yap", "Butonu oku", "Basıldı mı bak", "Basıldıysa LED yak"] },
  { id: 9, title: "9. Servo Kapı", steps: ["Servo.h ekle", "Pini attach et", "90° döndür", "Geri 0° yap"] },
  { id: 10, title: "10. LCD Merhaba", steps: ["LCD'yi başlat", "Işığı aç", "İmleci (0,0) yap", "Yazıyı ekrana bas"] },
  { id: 11, title: "11. Seri Monitör", steps: ["Serial.begin(9600)", "Sensörü oku", "Serial.println() yaz", "Sonucu incele"] },
  { id: 12, title: "12. Sıcaklık Fanı", steps: ["TMP36 sensörü oku", "°C'ye çevir", "30°C üstü mü bak", "Üstüyse fanı aç"] },
  { id: 13, title: "13. Devre Kurulumu", steps: ["Pili çıkar", "Bileşenleri yerleştir", "Kabloları bağla", "Pili takıp test et"] },
  { id: 14, title: "14. Şifre Girişi", steps: ["Şifreyi oku", "Doğru mu kontrol et", "Doğruysa kilidi aç", "Yanlışsa uyar"] },
  { id: 15, title: "15. Çizgi İzleyen", steps: ["Sensörleri oku", "Çizgi nerede bul", "Yönü ayarla", "Motorları sür"] },
  { id: 16, title: "16. Alarm Sistemi", steps: ["Sensörü kur", "Hareket bekle", "Sireni çal", "Bildirim gönder"] },
  { id: 17, title: "17. Drone Kalkışı", steps: ["Pili kontrol et", "Motorları başlat", "Yüksel", "Hedefe uç"] },
  { id: 18, title: "18. Program Yazma", steps: ["Sorunu anla", "Algoritmayı çiz", "Kodu yaz", "Test edip düzelt"] },
  { id: 19, title: "19. 3D Baskı", steps: ["Modeli tasarla", "Dilimleyiciye at", "Yazıcıya gönder", "Parçayı al"] },
  { id: 20, title: "20. Dosya Kaydetme", steps: ["Projeyi bitir", "Kaydet'e bas", "İsim ver", "Klasöre ekle"] },
  { id: 21, title: "21. Asansör", steps: ["Kat tuşuna bas", "Kapıyı kapat", "Kata çık", "Kapıyı aç"] },
  { id: 22, title: "22. Geri Sayım", steps: ["süre = 10 yap", "Ekrana yazdır", "1 saniye bekle", "süre - 1 yap"] },
  { id: 23, title: "23. Web Sitesi", steps: ["HTML yapısını kur", "CSS ile süsle", "JS ile canlandır", "Yayınla"] },
  { id: 24, title: "24. Robot Şarj", steps: ["Pili ölç", "Düşükse üsse git", "Bağlan ve doldur", "Dolunca çık"] },
  { id: 25, title: "25. Yarışma Günü", steps: ["Projeyi tasarla", "Prototipi kur", "Hataları gider", "Jüriye sun"] },
];

function mix(steps: string[], seed: number) {
  const arr = steps.map((text, idx) => ({ text, idx }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (seed * 5 + i * 3) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface FlowOrderGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function FlowOrderGame({ solvedIds = [], onSolve }: FlowOrderGameProps) {
  const [idx, setIdx] = useState(0);
  const flow = FLOWS[idx];
  const [picked, setPicked] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);

  const mixed = mix(flow.steps, flow.id);
  const done = picked.length === flow.steps.length;

  const select = (i: number) => {
    setIdx(i);
    setPicked([]);
    setWrong(false);
  };

  const pickStep = (origIdx: number) => {
    if (picked.includes(origIdx)) return;
    if (origIdx === picked.length) {
      const next = [...picked, origIdx];
      setPicked(next);
      setWrong(false);
      if (next.length === flow.steps.length) onSolve?.(flow.id);
    } else {
      setWrong(true);
    }
  };

  return (
    <div className="rounded-3xl border border-lime-300 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FLOWS.map((f, i) => (
          <button
            key={f.id}
            onClick={() => select(i)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx ? "border-lime-600 bg-lime-100 text-lime-950" : solvedIds.includes(f.id) ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(f.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {f.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 bg-lime-50 border border-lime-200 rounded-2xl p-4">
        {flow.steps.map((_, i) => (
          <div key={i} className={`rounded-xl border-2 p-3 text-center min-h-[72px] flex flex-col justify-center ${picked[i] !== undefined ? "bg-white border-emerald-400" : "bg-white/60 border-dashed border-lime-400"}`}>
            <span className="text-[10px] font-bold text-slate-400">{i + 1}. Adım</span>
            <span className="text-xs font-bold text-slate-800 mt-0.5">{picked[i] !== undefined ? flow.steps[picked[i]] : "?"}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2.5">
        {mixed.map((m) => (
          <button
            key={m.idx}
            disabled={picked.includes(m.idx)}
            onClick={() => pickStep(m.idx)}
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
              picked.includes(m.idx)
                ? "border-slate-200 bg-slate-100 opacity-35"
                : "border-slate-200 bg-white hover:border-lime-500 hover:bg-lime-50 active:scale-95"
            }`}
          >
            <ListOrdered className="h-4 w-4 text-lime-700" />
            {m.text}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {done ? (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800">
            <span>🎉 Süper! Akış sırası doğru!</span>
            {idx < FLOWS.length - 1 && (
              <button onClick={() => select(idx + 1)} className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white">
                Sonraki →
              </button>
            )}
          </div>
        ) : wrong ? (
          <p className="text-xs font-bold text-rose-600">Önce farklı bir adım olmalı, tekrar dene!</p>
        ) : (
          <span className="text-xs text-slate-500">4 adımı doğru sırayla seç.</span>
        )}
        <button onClick={() => select(idx)} className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700">
          <RotateCcw className="h-3.5 w-3.5" /> Sıfırla
        </button>
      </div>
    </div>
  );
}
