"use client";

import { useEffect, useState } from "react";
import { ListOrdered, RotateCcw } from "lucide-react";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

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

const ARENA_FLOWS: Record<ArenaTier, { title: string; steps: string[] }[]> = {
  kolay: [
    { title: "LED Yakma", steps: ["Pini OUTPUT yap", "LED'i HIGH yap", "LED'i LOW yap"] },
    { title: "Buton Okuma", steps: ["Butonu oku", "Basıldı mı bak", "Buzzer çal"] },
    { title: "Skor Artırma", steps: ["skor = 0 yap", "Yıldızı topla", "skor = skor + 1"] },
    { title: "Kapı Sensörü", steps: ["Hareketi algıla", "Motoru çalıştır", "Kapıyı aç"] },
    { title: "Gece Lambası", steps: ["Işığı ölç", "Karanlık mı bak", "Lambayı yak"] },
    { title: "Robot Şarjı", steps: ["Pili kontrol et", "Şarja bağla", "Tam dolunca başlat"] },
  ],
  orta: [
    { title: "Park Sensörü", steps: ["Ses dalgası gönder", "Yankı süresini ölç", "Mesafeyi hesapla", "Yakınsa buzzer çal"] },
    { title: "Akıllı Sulama", steps: ["Toprak nemini oku", "Kuru mu kontrol et", "Pompayı çalıştır", "Islanınca kapat"] },
    { title: "Devre Kurulumu", steps: ["Pili çıkar", "Parçaları yerleştir", "Kabloları bağla", "Pili takıp test et"] },
    { title: "Sıcaklık Fanı", steps: ["Sensörü oku", "°C'ye çevir", "30°C üstü mü bak", "Üstüyse fanı aç"] },
    { title: "Çizgi İzleyen", steps: ["Sensörleri oku", "Çizgi yönünü bul", "Dönüş kararını ver", "Motorları sür"] },
    { title: "Program Geliştirme", steps: ["Sorunu anla", "Algoritmayı çiz", "Kodu yaz", "Test edip düzelt"] },
  ],
  zor: [
    { title: "Akıllı Sera Otomasyonu", steps: ["Sensörleri başlat", "Sıcaklık ve nemi oku", "Eşik değerle karşılaştır", "Fan veya pompayı aç", "Durumu ekrana yaz"] },
    { title: "Otonom Engel Kaçınma", steps: ["Mesafe sensörünü oku", "Engel 20 cm altında mı bak", "Motorları durdur", "90° sağa dön", "Yol açıksa ilerle"] },
    { title: "Şifreli Kasa Sistemi", steps: ["Tuş takımından kodu oku", "Kayıtlı şifreyle karşılaştır", "Doğruysa yeşil LED yak", "Servo kilidi 90° aç", "5 sn sonra kilidi kapat"] },
    { title: "3D Baskı Süreci", steps: ["CAD modelini tasarla", "STL olarak dışa aktar", "Dilimleyicide G-code üret", "Yazıcı tablasını ısıt", "Parçayı bas ve çıkar"] },
    { title: "Drone Görev Uçuşu", steps: ["Pil ve GPS kontrolü yap", "Pervaneleri başlat", "Hedef koordinata uç", "Yardım paketini bırak", "Başlangıç üssüne dön"] },
  ],
  ultra: [
    { title: "IoT Akıllı Ev Sistemi", steps: ["Wi-Fi bağlantısını kur", "Sensör verisini oku", "Veriyi JSON formatına çevir", "Bulut sunucuya gönder", "Eşik aşıldıysa röleyi tetikle", "Telefona bildirim yolla"] },
    { title: "Yapay Zekâ Görüntü Tanıma", steps: ["Kameradan kare yakala", "Görüntüyü boyutlandır", "Yapay zekâ modeline ver", "Tahmin olasılığını hesapla", "Sınıfı ekranda işaretle", "Robota yön komutu yolla"] },
    { title: "Hata Ayıklama Döngüsü", steps: ["Hata belirtisini gözlemle", "Seri Monitörde veriyi izle", "Hatalı satırı tespit et", "Kodu ve devreyi düzelt", "Yeni test senaryosu koş", "Çalışan sürümü kaydet"] },
    { title: "Otonom Yarışma Robotu", steps: ["Kalibrasyon verisini yükle", "IR dizisini yüksek hızda oku", "PID hata değerini hesapla", "Sol-sağ PWM hızını ayarla", "Bitiş çizgisini algıla", "Motorları frenleyip dur"] },
  ],
};

function generateArenaFlow(tier: ArenaTier, seed: number): FlowPuzzle {
  const pool = ARENA_FLOWS[tier];
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  const idx = Math.abs((seed * 7 + tierSalt) >>> 0) % pool.length;
  const picked = pool[idx];
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return {
    id: 10000 + seed,
    title: `${tName} • ${picked.title} (${picked.steps.length} Adım)`,
    steps: picked.steps,
  };
}

function mix(steps: string[], seed: number) {
  const arr = steps.map((text, idx) => ({ text, idx }));
  let s = ((seed * 1664525 + 1013904223) ^ 0x5bd1e995) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && arr.every((item, i) => item.idx === i)) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
  }
  return arr;
}

interface FlowOrderGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function FlowOrderGame({ solvedIds = [], onSolve }: FlowOrderGameProps) {
  const arena = useGameArena({
    gameKey: "primary_flow",
    returnPath: "/ilkokul?game=flow&arena=1",
    allItems: FLOWS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaFlow(tier, seed),
  });
  const flow = arena.currentItem;
  const [picked, setPicked] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    setPicked([]);
    setWrong(false);
  }, [flow.id, arena.mode, arena.tier, arena.infSeed]);

  const mixed = mix(flow.steps, flow.id + arena.infSeed);
  const done = picked.length === flow.steps.length;

  const select = (i: number) => {
    if (arena.selectBasicIdx(i)) {
      setPicked([]);
      setWrong(false);
    }
  };

  const pickStep = (origIdx: number) => {
    if (picked.includes(origIdx)) return;
    if (origIdx === picked.length) {
      const next = [...picked, origIdx];
      setPicked(next);
      setWrong(false);
      if (next.length === flow.steps.length) arena.handleWin();
    } else {
      setWrong(true);
    }
  };

  return (
    <div className="rounded-3xl border border-lime-300 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      {arena.mode === "basic" ? (
        <BasicLevelStrip
          items={arena.basicItems}
          activeIdx={arena.idx}
          maxUnlockedIdx={arena.maxUnlockedIdx}
          solvedIds={solvedIds}
          onSelect={select}
          getLabel={(f) => f.title}
          accent="emerald"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {flow.title}</p>
      )}

      <div className={`grid grid-cols-1 ${flow.steps.length <= 3 ? "sm:grid-cols-3" : flow.steps.length === 4 ? "sm:grid-cols-4" : flow.steps.length === 5 ? "sm:grid-cols-5" : "sm:grid-cols-3 lg:grid-cols-6"} gap-2.5 bg-lime-50 border border-lime-200 rounded-2xl p-4`}>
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
            <button
              onClick={() =>
                arena.handleNext(() => {
                  setPicked([]);
                  setWrong(false);
                })
              }
              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white"
            >
              {arena.nextLabel}
            </button>
          </div>
        ) : wrong ? (
          <p className="text-xs font-bold text-rose-600">Önce farklı bir adım olmalı, tekrar dene!</p>
        ) : (
          <span className="text-xs text-slate-500">{flow.steps.length} adımı doğru sırayla seç.</span>
        )}
        <button
          onClick={() => {
            setPicked([]);
            setWrong(false);
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Sıfırla
        </button>
      </div>
      </>
      )}
    </div>
  );
}
