"use client";

import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

type HomeScene = "night" | "hot" | "rain" | "garage" | "day" | "cold" | "garden" | "security";

interface HomeMission {
  id: number;
  title: string;
  story: string;
  sensorName: string;
  testLabel: string;
  scene: HomeScene;
  options: { id: string; label: string; correct: boolean }[];
}

const MISSIONS: HomeMission[] = [
  {
    id: 1, title: "1. Gece Bahçe Lambası", scene: "night",
    story: "Akşam oldu ve bahçe çok karanlık! Işık sensörü karanlığı algılayınca ev ne yapmalı?",
    sensorName: "LDR Işık Sensörü", testLabel: "Geceyi Başlat ve Test Et",
    options: [
      { id: "light", label: "Bahçe Lambasını Yak", correct: true },
      { id: "ac", label: "Klimayı Çalıştır", correct: false },
      { id: "garage", label: "Garaj Kapısını Aç", correct: false },
    ],
  },
  {
    id: 2, title: "2. Sıcak Hava Kliması", scene: "hot",
    story: "Oda sıcaklığı 32°C'ye çıktı! Sıcaklık sensörü (DHT11) bunu görünce ne yapmalı?",
    sensorName: "DHT11 Sıcaklık Sensörü", testLabel: "Sıcaklığı 32°C Yap ve Test Et",
    options: [
      { id: "awning", label: "Pencere Tentesini Aç", correct: false },
      { id: "ac", label: "Salon Klimasını Çalıştır", correct: true },
      { id: "light", label: "Bahçe Lambasını Yak", correct: false },
    ],
  },
  {
    id: 3, title: "3. Yağmur Tentesi", scene: "rain",
    story: "Aniden yağmur başladı! Pencere ıslanmasın diye yağmur sensörü hangi komutu vermeli?",
    sensorName: "Yağmur Sensörü", testLabel: "Yağmuru Başlat ve Test Et",
    options: [
      { id: "garage", label: "Garaj Kapısını Aç", correct: false },
      { id: "light", label: "Bahçe Lambasını Yak", correct: false },
      { id: "awning", label: "Pencere Tentesini Aç", correct: true },
    ],
  },
  {
    id: 4, title: "4. Akıllı Garaj", scene: "garage",
    story: "Araba evin kapısına yaklaştı! Mesafe sensörü (Ultrasonik) arabayı görünce ne yapmalı?",
    sensorName: "Ultrasonik Mesafe Sensörü", testLabel: "Arabayı Yaklaştır ve Test Et",
    options: [
      { id: "garage", label: "Garaj Kapısını Aç", correct: true },
      { id: "ac", label: "Klimayı Çalıştır", correct: false },
      { id: "awning", label: "Pencere Tentesini Aç", correct: false },
    ],
  },
  {
    id: 5, title: "5. Sabah Enerji Tasarrufu", scene: "day",
    story: "Güneş doğdu ve bahçe aydınlandı! Elektrik israfı olmasın diye LDR sensörü ne yapmalı?",
    sensorName: "LDR Işık Sensörü", testLabel: "Gündüzü Başlat ve Test Et",
    options: [
      { id: "light_off", label: "Bahçe Lambasını Kapat", correct: true },
      { id: "ac", label: "Klimayı Son Hızda Aç", correct: false },
      { id: "garage", label: "Garajı Sürekli Açık Bırak", correct: false },
    ],
  },
  {
    id: 6, title: "6. Soğuk Kış Günü", scene: "cold",
    story: "Ev sıcaklığı 16°C'ye düştü! Sıcaklık sensörü üşümemek için hangi komutu vermeli?",
    sensorName: "DHT11 Sıcaklık Sensörü", testLabel: "Sıcaklığı 16°C Yap ve Test Et",
    options: [
      { id: "ac", label: "Soğutucuyu Aç", correct: false },
      { id: "heater", label: "Kombi / Isıtıcıyı Çalıştır", correct: true },
      { id: "awning", label: "Tenteyi Aç", correct: false },
    ],
  },
  {
    id: 7, title: "7. Kuruyan Bahçe", scene: "garden",
    story: "Toprak nem sensörü bahçenin çok kuruduğunu ölçtü! Bitkiler için ne yapılmalı?",
    sensorName: "Toprak Nem Sensörü", testLabel: "Toprak Nemini Ölç ve Test Et",
    options: [
      { id: "water", label: "Akıllı Sulamayı Başlat", correct: true },
      { id: "garage", label: "Garajı Kapat", correct: false },
      { id: "light", label: "Bahçe Lambasını Yak", correct: false },
    ],
  },
  {
    id: 8, title: "8. Gece Hareket Güvenliği", scene: "security",
    story: "Gece herkes uyurken kapı önünde hareket algılandı! PIR hareket sensörü ne yapmalı?",
    sensorName: "PIR Hareket Sensörü", testLabel: "Hareketi Algıla ve Test Et",
    options: [
      { id: "awning", label: "Tenteyi Kapat", correct: false },
      { id: "ac", label: "Klimayı Kapat", correct: false },
      { id: "alert", label: "Güvenlik Işığını Yak ve Uyarı Ver", correct: true },
    ],
  },
  {
    id: 9, title: "9. Mutfak Gaz Güvenliği", scene: "security",
    story: "MQ-2 gaz sensörü mutfakta 450 ppm gaz kaçağı ölçtü! Ev hangi acil komutu vermeli?",
    sensorName: "MQ-2 Gaz Sensörü", testLabel: "Gaz Sensörünü Test Et",
    options: [
      { id: "vent", label: "Aspiratörü Aç ve Alarm Çal", correct: true },
      { id: "heater", label: "Isıtıcıyı Çalıştır", correct: false },
      { id: "light_off", label: "Tüm Işıkları Söndür", correct: false },
    ],
  },
  {
    id: 10, title: "10. Güneşli Öğle Gölgeliği", scene: "day",
    story: "Öğlen güneş ışığı 900 lux oldu ve salon çok ısınıyor! Işık sensörü ne yapmalı?",
    sensorName: "LDR + Sıcaklık Sensörü", testLabel: "Güneş Işığını Test Et",
    options: [
      { id: "awning", label: "Pencere Tentesini / Perdeyi İndir", correct: true },
      { id: "heater", label: "Kombiyi Aç", correct: false },
      { id: "garage", label: "Garajı Aç", correct: false },
    ],
  },
  {
    id: 11, title: "11. Islak Toprak Koruması", scene: "rain",
    story: "Yağmur yağdığı için toprak nemi %85'e çıktı! Sulama pompası ne yapmalı?",
    sensorName: "Toprak Nem + Yağmur Sensörü", testLabel: "Nem Değerini Test Et",
    options: [
      { id: "water_off", label: "Sulamayı Durdur (Su Tasarrufu)", correct: true },
      { id: "water", label: "Daha Çok Sula", correct: false },
      { id: "garage", label: "Garajı Aç", correct: false },
    ],
  },
  {
    id: 12, title: "12. Araç Çıkışı Sonrası Garaj", scene: "garage",
    story: "Araba garajdan çıkıp uzaklaştı (mesafe > 200 cm)! Güvenlik için garaj ne yapmalı?",
    sensorName: "Ultrasonik Mesafe Sensörü", testLabel: "Mesafeyi Test Et",
    options: [
      { id: "garage_close", label: "Garaj Kapısını Otomatik Kapat", correct: true },
      { id: "ac", label: "Klimayı Aç", correct: false },
      { id: "water", label: "Bahçeyi Sula", correct: false },
    ],
  },
  {
    id: 13, title: "13. Uyku Modu Otomasyonu", scene: "night",
    story: "Saat 23:00 oldu ve salonda 30 dakikadır hareket yok! Akıllı ev ne yapmalı?",
    sensorName: "Saat + PIR Hareket Sensörü", testLabel: "Uyku Modunu Test Et",
    options: [
      { id: "sleep", label: "Salon Işıklarını Kapat ve Tasarrufa Geç", correct: true },
      { id: "garage", label: "Garaj Kapısını Aç", correct: false },
      { id: "awning", label: "Tenteyi Aç", correct: false },
    ],
  },
  {
    id: 14, title: "14. Rüzgârda Tente Koruması", scene: "rain",
    story: "Rüzgâr sensörü fırtına hızında esinti ölçtü! Kumaş yırtılmasın diye tente ne yapmalı?",
    sensorName: "Rüzgâr Hızı Sensörü", testLabel: "Rüzgârı Test Et",
    options: [
      { id: "awning_close", label: "Tenteyi Güvenle Topla / Kapat", correct: true },
      { id: "light", label: "Bahçe Lambasını Yak", correct: false },
      { id: "ac", label: "Klimayı Çalıştır", correct: false },
    ],
  },
  {
    id: 15, title: "15. Tam Otomatik Enerji Dengesi", scene: "day",
    story: "Çatıdaki güneş paneli tam güç üretiyor ve ev bataryası %40! Akıllı kontrolcü ne yapmalı?",
    sensorName: "Güneş Paneli + Pil Sensörü", testLabel: "Enerji Akışını Test Et",
    options: [
      { id: "charge", label: "Güneş Enerjisiyle Ev Bataryasını Şarj Et", correct: true },
      { id: "heater", label: "Boşa Isıtıcı Çalıştır", correct: false },
      { id: "alert", label: "Hırsız Alarmı Çal", correct: false },
    ],
  },
];

function generateArenaSmartHome(tier: ArenaTier, seed: number): HomeMission {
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
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  if (tier === "kolay") {
    const base = MISSIONS[rnd() % 8];
    return {
      ...base,
      id: 10000 + seed,
      title: `${tName} • ${base.title.replace(/^\d+\.\s*/, "")} #${seed}`,
      options: shuffleLocal(base.options),
    };
  }

  if (tier === "orta") {
    const mode = rnd() % 4;
    if (mode === 0) {
      const thresh = 26 + (rnd() % 4);
      const hot = rnd() % 2 === 0;
      const temp = hot ? thresh + 2 + (rnd() % 5) : thresh - 3 - (rnd() % 4);
      return {
        id: 10000 + seed,
        title: `${tName} • Sıcaklık Eşiği #${seed}`,
        scene: hot ? "hot" : "day",
        sensorName: "DHT11 Sıcaklık",
        testLabel: `${temp}°C Ölçümü Test Et`,
        story: `Klima eşiği ${thresh}°C. Sensör şu an ${temp}°C ölçtü! Sistem ne yapmalı?`,
        options: shuffleLocal([
          { id: "ac", label: "Klimayı Çalıştır", correct: hot },
          { id: "ac_off", label: "Klimayı Kapalı Tut (Tasarruf)", correct: !hot },
          { id: "garage", label: "Garaj Kapısını Aç", correct: false },
          { id: "water", label: "Bahçeyi Sula", correct: false },
        ]),
      };
    }
    if (mode === 1) {
      const thresh = 250 + (rnd() % 150);
      const dark = rnd() % 2 === 0;
      const lux = dark ? thresh - 60 - (rnd() % 80) : thresh + 80 + (rnd() % 200);
      return {
        id: 10000 + seed,
        title: `${tName} • Işık Eşiği #${seed}`,
        scene: dark ? "night" : "day",
        sensorName: "LDR Işık Sensörü",
        testLabel: `${lux} lux Test Et`,
        story: `Gece lambası ${thresh} lux altında yanar. Şu an ortam ${lux} lux! Ne yapılmalı?`,
        options: shuffleLocal([
          { id: "light", label: "Bahçe Lambasını Yak", correct: dark },
          { id: "light_off", label: "Lambayı Kapalı Tut", correct: !dark },
          { id: "heater", label: "Isıtıcıyı Çalıştır", correct: false },
          { id: "awning", label: "Tenteyi Aç", correct: false },
        ]),
      };
    }
    if (mode === 2) {
      const thresh = 35 + (rnd() % 15);
      const dry = rnd() % 2 === 0;
      const soil = dry ? thresh - 10 - (rnd() % 12) : thresh + 15 + (rnd() % 20);
      return {
        id: 10000 + seed,
        title: `${tName} • Toprak Nemi #${seed}`,
        scene: "garden",
        sensorName: "Toprak Nem Sensörü",
        testLabel: `%${soil} Nemi Test Et`,
        story: `Sulama eşiği %${thresh}. Toprak nemi %${soil} ölçüldü! Sistem ne yapmalı?`,
        options: shuffleLocal([
          { id: "water", label: "Akıllı Sulamayı Başlat", correct: dry },
          { id: "water_off", label: "Sulamayı Beklet", correct: !dry },
          { id: "ac", label: "Klimayı Aç", correct: false },
          { id: "alert", label: "Güvenlik Alarmı Çal", correct: false },
        ]),
      };
    }
    const dist = 20 + (rnd() % 180);
    const near = dist <= 80;
    return {
      id: 10000 + seed,
      title: `${tName} • Garaj Mesafesi #${seed}`,
      scene: "garage",
      sensorName: "Ultrasonik Sensör",
      testLabel: `${dist} cm Test Et`,
      story: `Garaj kapısı araç 80 cm veya altına yaklaşınca açılır. Sensör ${dist} cm ölçtü!`,
      options: shuffleLocal([
        { id: "garage", label: "Garaj Kapısını Aç", correct: near },
        { id: "garage_close", label: "Garajı Kapalı Tut", correct: !near },
        { id: "light", label: "Bahçe Lambasını Yak", correct: false },
        { id: "awning", label: "Tenteyi Aç", correct: false },
      ]),
    };
  }

  if (tier === "zor") {
    const dualCases: Omit<HomeMission, "id" | "title">[] = [
      {
        scene: "security", sensorName: "LDR + PIR Hareket", testLabel: "Çift Sensörü Test Et",
        story: "Kural: Gece (ışık < 200 lux) VE hareket varsa güvenlik ışığı yanar. Durum: 90 lux, hareket VAR!",
        options: [
          { id: "alert", label: "Güvenlik Işığını Yak ve Bildirim Gönder", correct: true },
          { id: "idle", label: "Hiçbir Şey Yapma", correct: false },
          { id: "ac", label: "Klimayı Çalıştır", correct: false },
          { id: "water", label: "Bahçeyi Sula", correct: false },
        ],
      },
      {
        scene: "rain", sensorName: "Yağmur + Toprak Nemi", testLabel: "Çift Sensörü Test Et",
        story: "Toprak kuru (%20) AMA şu an şiddetli yağmur yağıyor! Akıllı bahçe ne yapmalı?",
        options: [
          { id: "wait_rain", label: "Yağmurdan Yararlan, Pompayı Kapalı Tut", correct: true },
          { id: "water", label: "Yine de Pompayı Son Hız Aç", correct: false },
          { id: "garage", label: "Garaj Kapısını Aç", correct: false },
          { id: "heater", label: "Isıtıcıyı Çalıştır", correct: false },
        ],
      },
      {
        scene: "hot", sensorName: "DHT11 + Pencere Sensörü", testLabel: "Çift Sensörü Test Et",
        story: "Oda 33°C sıcak AMA salon penceresi AÇIK! Enerji tasarrufu için sistem ilk ne yapmalı?",
        options: [
          { id: "warn_win", label: "Önce Pencereyi Kapat Uyarısı Ver, Sonra Klimayı Aç", correct: true },
          { id: "ac_max", label: "Pencere Açıkken Klimayı Son Hız Çalıştır", correct: false },
          { id: "heater", label: "Isıtıcıyı Aç", correct: false },
          { id: "light", label: "Bahçe Lambasını Yak", correct: false },
        ],
      },
      {
        scene: "night", sensorName: "Saat + PIR Hareket", testLabel: "Çift Sensörü Test Et",
        story: "Kural: Evde kimse yokken (hareket=0) VE ışıklar açıksa kapat. Durum: Hareket YOK, ışık AÇIK!",
        options: [
          { id: "light_off", label: "Işıkları Kapat (Tasarruf)", correct: true },
          { id: "light", label: "Tüm Işıkları Açık Bırak", correct: false },
          { id: "garage", label: "Garajı Aç", correct: false },
          { id: "awning", label: "Tenteyi Aç", correct: false },
        ],
      },
    ];
    const pick = dualCases[rnd() % dualCases.length];
    return { ...pick, id: 10000 + seed, title: `${tName} • Çift Sensör #${seed}`, options: shuffleLocal(pick.options) };
  }

  // Ultra: Priority & Safety Conflict Resolution
  const ultraCases: Omit<HomeMission, "id" | "title">[] = [
    {
      scene: "security", sensorName: "Gaz + Klima + Aydınlatma", testLabel: "Öncelik Kuralını Test Et",
      story: "ACİL DURUM: Oda 31°C sıcak VE aynı anda mutfakta 520 ppm GAZ KAÇAĞI algılandı! En yüksek öncelik nedir?",
      options: [
        { id: "gas_prio", label: "Gaz Vanasını Kes, Aspiratörü ve Acil Alarmı Çalıştır", correct: true },
        { id: "ac", label: "Sadece Klimayı Aç", correct: false },
        { id: "water", label: "Bahçeyi Sula", correct: false },
        { id: "awning", label: "Tenteyi İndir", correct: false },
      ],
    },
    {
      scene: "rain", sensorName: "Yağmur + Rüzgâr Hızı", testLabel: "Öncelik Kuralını Test Et",
      story: "Yağmur yağıyor AMA aynı anda 80 km/s fırtına rüzgârı var! Tente zarar görmesin diye ne yapılmalı?",
      options: [
        { id: "storm_safe", label: "Tenteyi Kapat ve Pencereyi Kilitle (Fırtına Önceliği)", correct: true },
        { id: "awning", label: "Tenteyi Tamamen Aç", correct: false },
        { id: "garage", label: "Garajı Açık Bırak", correct: false },
        { id: "water", label: "Sulamayı Başlat", correct: false },
      ],
    },
    {
      scene: "day", sensorName: "Batarya + Güneş + Yük", testLabel: "Enerji Yöneticisini Test Et",
      story: "Elektrik kesildi, ev bataryası %14 ve gece karanlık! Hangi sistemler öncelikle beslenmeli?",
      options: [
        { id: "critical", label: "Klima/Isıtıcıyı Kapat, Sadece Güvenlik ve Acil Işıkları Besle", correct: true },
        { id: "all_on", label: "Tüm Klima ve Bahçe Işıklarını Son Güçte Aç", correct: false },
        { id: "garage", label: "Garajı Sürekli Aç-Kapa Yap", correct: false },
        { id: "water", label: "Bahçeyi 1 Saat Sula", correct: false },
      ],
    },
    {
      scene: "cold", sensorName: "Sıcaklık + Dış Kapı + PIR", testLabel: "Öncelik Kuralını Test Et",
      story: "Dışarısı -4°C, ev içi 15°C ve dış kapı 5 dakikadır açık kalmış! Akıllı ev nasıl tepki vermeli?",
      options: [
        { id: "door_warn", label: "Kapı Açık Uyarısı Ver, Kapanınca Isıtıcıyı Verimli Çalıştır", correct: true },
        { id: "ac", label: "Klimayı Soğutma Modunda Aç", correct: false },
        { id: "awning", label: "Tenteyi Aç", correct: false },
        { id: "water", label: "Bahçe Sulamayı Aç (Donma Riski!)", correct: false },
      ],
    },
  ];
  const pick = ultraCases[rnd() % ultraCases.length];
  return { ...pick, id: 10000 + seed, title: `${tName} • Öncelik Mimarı #${seed}`, options: shuffleLocal(pick.options) };
}

interface SmartHomeGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function SmartHomeGame({ solvedIds = [], onSolve }: SmartHomeGameProps = {}) {
  const arena = useGameArena({
    gameKey: "primary_smarthome",
    returnPath: "/ilkokul?game=smarthome&arena=1",
    allItems: MISSIONS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaSmartHome(tier, seed),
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

  const scene = mission.scene;
  const isNight = (scene === "night" || scene === "security") && tested;
  const isRaining = scene === "rain" && tested;
  const carNear = scene === "garage" && tested;
  const lightOn = isRight && (scene === "night" || scene === "security");
  const acOn = isRight && scene === "hot";
  const heatOn = isRight && scene === "cold";
  const awningOpen = isRight && (scene === "rain" || selectedOpt?.id === "awning");
  const garageOpen = isRight && scene === "garage" && selectedOpt?.id === "garage";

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
          <rect x="195" y="112" width="95" height="65" rx="8" fill={acOn ? "#cffafe" : heatOn ? "#ffedd5" : "#fef3c7"} stroke={scene === "hot" ? "#0284c7" : scene === "cold" ? "#ea580c" : "#64748b"} strokeWidth={scene === "hot" || scene === "cold" ? "3.5" : "2"} />
          <text x="242" y="146" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">
            {acOn ? "KLİMA AÇIK" : heatOn ? "ISITICI AÇIK" : scene === "hot" && tested ? "SICAK" : scene === "cold" && tested ? "SOĞUK" : "SALON"}
          </text>

          {/* Awning */}
          <rect x="190" y="102" width={awningOpen ? "105" : "24"} height="12" rx="4" fill="#f97316" className="transition-all duration-300" />

          {/* Garage */}
          <rect x="330" y="112" width="115" height="86" rx="6" fill="#1e293b" stroke={scene === "garage" ? "#10b981" : "#475569"} strokeWidth="3" />
          <rect x="334" y="116" width="107" height={garageOpen ? "18" : "78"} rx="4" fill="#94a3b8" className="transition-all duration-300" />
          <text x="387" y="168" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#e2e8f0">
            {garageOpen ? "GARAJ AÇIK" : "GARAJ"}
          </text>

          {/* Garden Lamp */}
          <rect x="92" y="128" width="6" height="70" fill="#334155" />
          <circle cx="95" cy="122" r="14" fill={lightOn ? "#fde047" : "#64748b"} stroke={scene === "night" || scene === "security" ? "#f59e0b" : "none"} strokeWidth="3" />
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
      <div className={`grid grid-cols-1 ${mission.options.length >= 4 ? "sm:grid-cols-2" : "sm:grid-cols-3"} gap-3`}>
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
