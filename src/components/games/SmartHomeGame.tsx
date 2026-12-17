"use client";

import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";

interface HomeMission {
  id: number;
  title: string;
  story: string;
  sensorName: string;
  testLabel: string;
  options: { id: string; label: string; correct: boolean }[];
}

const MISSIONS: HomeMission[] = [
  {
    id: 1,
    title: "1. Gece Bahçe Lambası",
    story: "Akşam oldu ve bahçe çok karanlık! Işık sensörü karanlığı algılayınca ev ne yapmalı?",
    sensorName: "LDR Işık Sensörü",
    testLabel: "Geceyi Başlat ve Test Et",
    options: [
      { id: "light", label: "Bahçe Lambasını Yak", correct: true },
      { id: "ac", label: "Klimayı Çalıştır", correct: false },
      { id: "garage", label: "Garaj Kapısını Aç", correct: false },
    ],
  },
  {
    id: 2,
    title: "2. Sıcak Hava Kliması",
    story: "Oda sıcaklığı 32°C'ye çıktı! Sıcaklık sensörü (DHT11) bunu görünce ne yapmalı?",
    sensorName: "DHT11 Sıcaklık Sensörü",
    testLabel: "Sıcaklığı 32°C Yap ve Test Et",
    options: [
      { id: "awning", label: "Pencere Tentesini Aç", correct: false },
      { id: "ac", label: "Salon Klimasını Çalıştır", correct: true },
      { id: "light", label: "Bahçe Lambasını Yak", correct: false },
    ],
  },
  {
    id: 3,
    title: "3. Yağmur Tentesi",
    story: "Aniden yağmur başladı! Pencere ıslanmasın diye yağmur sensörü hangi komutu vermeli?",
    sensorName: "Yağmur Sensörü",
    testLabel: "Yağmuru Başlat ve Test Et",
    options: [
      { id: "garage", label: "Garaj Kapısını Aç", correct: false },
      { id: "light", label: "Bahçe Lambasını Yak", correct: false },
      { id: "awning", label: "Pencere Tentesini Aç", correct: true },
    ],
  },
  {
    id: 4,
    title: "4. Akıllı Garaj",
    story: "Araba evin kapısına yaklaştı! Mesafe sensörü (Ultrasonik) arabayı görünce ne yapmalı?",
    sensorName: "Ultrasonik Mesafe Sensörü",
    testLabel: "Arabayı Yaklaştır ve Test Et",
    options: [
      { id: "garage", label: "Garaj Kapısını Aç", correct: true },
      { id: "ac", label: "Klimayı Çalıştır", correct: false },
      { id: "awning", label: "Pencere Tentesini Aç", correct: false },
    ],
  },
  {
    id: 5,
    title: "5. Sabah Enerji Tasarrufu",
    story: "Güneş doğdu ve bahçe aydınlandı! Elektrik israfı olmasın diye LDR sensörü ne yapmalı?",
    sensorName: "LDR Işık Sensörü",
    testLabel: "Gündüzü Başlat ve Test Et",
    options: [
      { id: "light_off", label: "Bahçe Lambasını Kapat", correct: true },
      { id: "ac", label: "Klimayı Son Hızda Aç", correct: false },
      { id: "garage", label: "Garajı Sürekli Açık Bırak", correct: false },
    ],
  },
  {
    id: 6,
    title: "6. Soğuk Kış Günü",
    story: "Ev sıcaklığı 16°C'ye düştü! Sıcaklık sensörü üşümemek için hangi komutu vermeli?",
    sensorName: "DHT11 Sıcaklık Sensörü",
    testLabel: "Sıcaklığı 16°C Yap ve Test Et",
    options: [
      { id: "ac", label: "Soğutucuyu Aç", correct: false },
      { id: "heater", label: "Kombi / Isıtıcıyı Çalıştır", correct: true },
      { id: "awning", label: "Tenteyi Aç", correct: false },
    ],
  },
  {
    id: 7,
    title: "7. Kuruyan Bahçe",
    story: "Toprak nem sensörü bahçenin çok kuruduğunu ölçtü! Bitkiler için ne yapılmalı?",
    sensorName: "Toprak Nem Sensörü",
    testLabel: "Toprak Nemini Ölç ve Test Et",
    options: [
      { id: "water", label: "Akıllı Sulamayı Başlat", correct: true },
      { id: "garage", label: "Garajı Kapat", correct: false },
      { id: "light", label: "Bahçe Lambasını Yak", correct: false },
    ],
  },
  {
    id: 8,
    title: "8. Gece Hareket Güvenliği",
    story: "Gece herkes uyurken kapı önünde hareket algılandı! PIR hareket sensörü ne yapmalı?",
    sensorName: "PIR Hareket Sensörü",
    testLabel: "Hareketi Algıla ve Test Et",
    options: [
      { id: "awning", label: "Tenteyi Kapat", correct: false },
      { id: "ac", label: "Klimayı Kapat", correct: false },
      { id: "alert", label: "Güvenlik Işığını Yak ve Uyarı Ver", correct: true },
    ],
  },
];

const EXTRA_HOME_TITLES = [
  "9. Akşam Işık Otomasyonu",
  "10. Yaz Sıcaklığı Kontrolü",
  "11. Ani Sağanak Koruması",
  "12. Otomatik Garaj Girişi",
  "13. Güneşli Sabah Tasarrufu",
  "14. Kış Isıtma Planı",
  "15. Sera Nem Dengesi",
  "16. Bahçe Güvenlik Nöbeti",
  "17. Akıllı Balkon Sensörü",
  "18. Öğle Serinletme",
  "19. Fırtına Tentesi",
  "20. Misafir Araç Algılama",
  "21. Gündüz Işık Kapatma",
  "22. Gece Sıcaklık Koruması",
  "23. Çiçek Sulama Zamanı",
  "24. Akıllı Kapı Alarmı",
  "25. Tam Otomatik Akıllı Ev",
];

const ALL_MISSIONS: HomeMission[] = [
  ...MISSIONS,
  ...EXTRA_HOME_TITLES.map((title, i) => {
    const base = MISSIONS[i % MISSIONS.length];
    return { ...base, id: 9 + i, title };
  }),
];

interface SmartHomeGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function SmartHomeGame({ solvedIds = [], onSolve }: SmartHomeGameProps = {}) {
  const arena = useGameArena({
    gameKey: "primary_smarthome",
    returnPath: "/ilkokul?game=smarthome&arena=1",
    allItems: ALL_MISSIONS,
    solvedIds,
    onSolve,
  });
  const [picked, setPicked] = useState<string | null>(null);
  const [tested, setTested] = useState(false);

  const mission = arena.currentItem;
  const selectedOpt = mission.options.find((o) => o.id === picked);
  const isRight = tested && Boolean(selectedOpt?.correct);
  const isWrong = tested && Boolean(picked) && !selectedOpt?.correct;

  useEffect(() => {
    setPicked(null);
    setTested(false);
  }, [mission.id, arena.mode, arena.tier, arena.infSeed]);

  const load = (nextIdx: number) => {
    if (arena.selectBasicIdx(nextIdx)) {
      setPicked(null);
      setTested(false);
    }
  };

  const handleTest = () => {
    if (!picked) return;
    setTested(true);
    if (selectedOpt?.correct) {
      arena.handleWin();
    }
  };

  const sceneType = ((mission.id - 1) % 4) + 1;
  const isNight = sceneType === 1 && tested;
  const isRaining = sceneType === 3 && tested;
  const carNear = sceneType === 4 && tested;
  const lightOn = isRight && sceneType === 1;
  const acOn = isRight && sceneType === 2;
  const awningOpen = isRight && sceneType === 3;
  const garageOpen = isRight && sceneType === 4;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      {/* Guided Mission Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {arena.mode === "basic" ? (
          <BasicLevelStrip
            items={arena.basicItems}
            activeIdx={arena.idx}
            maxUnlockedIdx={arena.maxUnlockedIdx}
            solvedIds={solvedIds}
            onSelect={load}
            getLabel={(m) => m.title}
            accent="emerald"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {mission.title}</span>
        )}
        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800">
          Sensör: {mission.sensorName}
        </span>
      </div>

      {/* Clear 1-Sentence Story */}
      <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-extrabold text-emerald-950">
        {mission.story}
      </div>

      {/* Live SVG Smart House */}
      <div className="overflow-hidden rounded-3xl border-2 border-slate-200">
        <svg viewBox="0 0 640 240" className="w-full h-auto">
          <rect width="640" height="240" fill={isNight ? "#0f172a" : "#bae6fd"} className="transition-colors duration-500" />
          <circle cx="570" cy="46" r="22" fill={isNight ? "#fef08a" : "#f59e0b"} />
          {isRaining && (
            <g stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round">
              {[80, 150, 220, 310, 410, 500].map((rx) => (
                <line key={rx} x1={rx} y1="18" x2={rx - 10} y2="56" />
              ))}
            </g>
          )}
          <rect y="195" width="640" height="45" fill="#15803d" />
          <polygon points="150,90 320,30 490,90" fill="#dc2626" stroke="#991b1b" strokeWidth="3" />
          <rect x="170" y="90" width="300" height="108" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />

          {/* Living Room */}
          <rect x="195" y="112" width="95" height="65" rx="8" fill={acOn ? "#cffafe" : "#fef3c7"} stroke={mission.id === 2 ? "#0284c7" : "#64748b"} strokeWidth={mission.id === 2 ? "3.5" : "2"} />
          <text x="242" y="146" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">
            {acOn ? "KLİMA AÇIK" : mission.id === 2 && tested ? "32°C SICAK" : "SALON"}
          </text>

          {/* Awning */}
          <rect x="190" y="102" width={awningOpen ? "105" : "24"} height="12" rx="4" fill="#f97316" className="transition-all duration-300" />

          {/* Garage */}
          <rect x="330" y="112" width="115" height="86" rx="6" fill="#1e293b" stroke={mission.id === 4 ? "#10b981" : "#475569"} strokeWidth="3" />
          <rect x="334" y="116" width="107" height={garageOpen ? "18" : "78"} rx="4" fill="#94a3b8" className="transition-all duration-300" />
          <text x="387" y="168" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#e2e8f0">
            {garageOpen ? "GARAJ AÇIK" : "GARAJ"}
          </text>

          {/* Garden Lamp */}
          <rect x="92" y="128" width="6" height="70" fill="#334155" />
          <circle cx="95" cy="122" r="14" fill={lightOn ? "#fde047" : "#64748b"} stroke={mission.id === 1 ? "#f59e0b" : "none"} strokeWidth="3" />
          {lightOn && <circle cx="95" cy="122" r="34" fill="#fde047" opacity="0.3" />}

          {/* Car */}
          {carNear && (
            <g transform="translate(505, 168)">
              <rect width="74" height="24" rx="8" fill="#0284c7" />
              <circle cx="16" cy="24" r="7" fill="#0f172a" />
              <circle cx="58" cy="24" r="7" fill="#0f172a" />
            </g>
          )}
        </svg>
      </div>

      {/* 3 Simple Option Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {mission.options.map((opt) => {
          const active = picked === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setPicked(opt.id);
                setTested(false);
              }}
              className={`rounded-2xl border-2 border-b-4 px-4 py-3.5 text-sm font-extrabold transition active:translate-y-0.5 ${
                active
                  ? "border-sky-600 bg-sky-50 text-sky-900 shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              → {opt.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!picked}
        onClick={handleTest}
        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-40 transition"
      >
        <Play className="h-4 w-4 fill-white" />
        {mission.testLabel}
      </button>

      {isRight && (
        <FeedbackBanner
          status="right"
          message="Harika! Sensör kuralın tam doğru çalıştı!"
          onNext={() =>
            arena.handleNext(() => {
              setPicked(null);
              setTested(false);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {isWrong && (
        <FeedbackBanner
          status="wrong"
          message="Bu kural bu durum için doğru değil. Başka bir eylem seçip tekrar test et!"
        />
      )}
      </>
      )}
    </div>
  );
}
