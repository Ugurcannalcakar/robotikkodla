"use client";

import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle2,
  Code2,
  Cpu,
  Lock,
  ShieldAlert,
  Sparkles,
  Terminal,
} from "lucide-react";

type LiseTab = "algo" | "ai" | "ctf" | "system";
type LevelTier = 1 | 2 | 3;

interface QuestionItem {
  id: string;
  tier: LevelTier;
  tag: string;
  title: string;
  lesson: string; // short 1-2 sentence confidence-building intro
  code?: string[];
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

const ALGO_PROBLEMS: QuestionItem[] = [
  // Seviye 1: Sıfırdan Başla
  {
    id: "a-1-1",
    tier: 1,
    tag: "Python Giriş",
    title: "İlk Kod Çıktısı",
    lesson: "Python'da `print()` komutu parantez içindeki sonucu ekrana yazar.",
    code: ["puan = 10", "puan = puan + 5", "print(puan)"],
    prompt: "Bu kod çalıştığında ekranda hangi sayı görünür?",
    options: ["10", "15", "20", "5"],
    answer: "15",
    explain: "Başta 10 olan puana 5 eklendi: 10 + 5 = 15.",
  },
  {
    id: "a-1-2",
    tier: 1,
    tag: "Koşul (if)",
    title: "Sınav Geçme Kontrolü",
    lesson: "`if` satırındaki koşul doğruysa hemen altındaki kod çalışır.",
    code: ["notu = 65", "if notu >= 50:", "    print('Geçti')", "else:", "    print('Kaldı')"],
    prompt: "Ekrana ne yazılır?",
    options: ["Geçti", "Kaldı", "65", "Hata"],
    answer: "Geçti",
    explain: "65 >= 50 doğru olduğu için 'Geçti' yazdırılır.",
  },
  // Seviye 2: Geliştir
  {
    id: "a-2-1",
    tier: 2,
    tag: "Liste & Döngü",
    title: "En Büyük Sayıyı Bulma",
    lesson: "Dizilerde (list) `for` döngüsü her elemanı sırayla gezer.",
    code: ["sayilar = [4, 12, 7, 19, 3]", "en_buyuk = sayilar[0]", "for s in sayilar:", "    if s > en_buyuk: en_buyuk = s", "print(en_buyuk)"],
    prompt: "Ekran çıktısı nedir?",
    options: ["4", "12", "19", "7"],
    answer: "19",
    explain: "Döngü tüm elemanları karşılaştırıp en büyük olan 19'u bulur.",
  },
  {
    id: "a-2-2",
    tier: 2,
    tag: "Bitwise",
    title: "Binary Search (İkili Arama)",
    lesson: "Sıralı bir listede her adımda yarısını eleyerek arama yapmaya ikili arama denir.",
    prompt: "1.024 kişilik sıralı bir okul listesinde bir ismi ikili aramayla EN FAZLA kaç denemede bulursun?",
    options: ["10", "100", "512", "1024"],
    answer: "10",
    explain: "Her adımda liste yarıya bölünür: 1024 → 512 → ... → 1 (10 adım, log₂1024).",
  },
  // Seviye 3: TEKNOFEST & İleri
  {
    id: "a-3-1",
    tier: 3,
    tag: "Big-O",
    title: "Zaman Karmaşıklığı Analizi",
    lesson: "İç içe döngülerde dış döngü n, iç döngü her adımda 2'ye katlanıyorsa karmaşıklık O(n log n) olur.",
    code: ["for (int i = 0; i < n; i++) {", "  for (int j = 1; j < n; j *= 2) {", "    // O(1) işlem", "  }", "}"],
    prompt: "Bu kod bloğunun zaman karmaşıklığı nedir?",
    options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
    answer: "O(n log n)",
    explain: "Dış döngü n, iç döngü log₂n kez çalışır → O(n log n).",
  },
];

const CTF_CHALLENGES: QuestionItem[] = [
  // Seviye 1
  {
    id: "c-1-1",
    tier: 1,
    tag: "Siber Hijyen",
    title: "En Güçlü Şifre Hangisi?",
    lesson: "Büyük/küçük harf, rakam ve özel sembol içeren uzun şifrelerin kırılması çok zordur.",
    prompt: "Bir okul veya sosyal medya hesabı için en güvenli şifre hangisidir?",
    options: ["12345678", "ahmet2010", "futbol123", "Rk!9#mQ2$pL"],
    answer: "Rk!9#mQ2$pL",
    explain: "Uzun ve karmaşık karakterler kaba kuvvet (brute-force) saldırılarını zorlaştırır.",
  },
  {
    id: "c-1-2",
    tier: 1,
    tag: "Oltalama",
    title: "Sahte Mesajı Yakala!",
    lesson: "Sizi panikletip hemen şifre isteyen ve garip linkler içeren mesajlar genelde oltalama (phishing) tuzağıdır.",
    prompt: "Telefona 'Hesabınız 1 saat içinde kapanacak, hemen şifrenizi girin!' mesajı geldi. Ne yapmalısın?",
    options: ["Linke hemen tıkla", "Şifreni yazıp gönder", "Tıklamadan sil / resmi uygulamadan kontrol et", "Arkadaşlarına ilet"],
    answer: "Tıklamadan sil / resmi uygulamadan kontrol et",
    explain: "Güvenilir kurumlar mesaj veya e-postayla şifrenizi istemez.",
  },
  // Seviye 2
  {
    id: "c-2-1",
    tier: 2,
    tag: "Crypto",
    title: "Basit Şifre Çözme (Sezar -1)",
    lesson: "Her harfi alfabede 1 adım geri kaydırarak gizli mesajı açabilirsin.",
    prompt: "`LPE` kelimesindeki her harfi alfabede 1 harf GERİ alırsan hangi kelime çıkar? (İpucu: L→K, P→O, E→D)",
    options: ["KOD", "KOL", "BOT", "SET"],
    answer: "KOD",
    explain: "L→K, P→O, E→D = KOD!",
  },
  // Seviye 3
  {
    id: "c-3-1",
    tier: 3,
    tag: "Web Sec",
    title: "SQL Injection Tespiti",
    lesson: "Doğrulanmayan kullanıcı girdileri veritabanı sorgusunu manipüle edebilir.",
    prompt: "Giriş ekranını kırmak için kullanılan klasik SQL Injection girdisi hangisidir?",
    options: ["admin@site.com", "' OR '1'='1", "https://robotikkodla.com", "password123!"],
    answer: "' OR '1'='1",
    explain: "Prepared statement (parametreli sorgu) kullanmak bu açığı tamamen kapatır.",
  },
];

const SYSTEM_QUESTIONS: QuestionItem[] = [
  // Seviye 1
  {
    id: "s-1-1",
    tier: 1,
    tag: "Elektronik Giriş",
    title: "LED'i Korumak",
    lesson: "LED'ler fazla akım geçince bozulur. Bu yüzden önüne akımı sınırlayan küçük bir parça takılır.",
    prompt: "LED'in aşırı akımdan yanmaması için devreye hangi parça bağlanır?",
    options: ["Direnç", "Hoparlör", "Anten", "Ekran"],
    answer: "Direnç",
    explain: "220Ω veya 330Ω direnç LED'den geçen akımı güvenli seviyeye indirir.",
  },
  {
    id: "s-1-2",
    tier: 1,
    tag: "Sensörler",
    title: "Mesafe Ölçen Parça",
    lesson: "Akıllı park sensörleri ses dalgası gönderip yansıma süresinden uzaklık hesaplar.",
    prompt: "Bir robotun önündeki engelin kaç cm uzakta olduğunu hangi sensör ölçer?",
    options: ["Ultrasonik Sensör", "Buzzer", "LED", "Buton"],
    answer: "Ultrasonik Sensör",
    explain: "HC-SR04 ultrasonik sensör 2 cm – 400 cm arası mesafe ölçer.",
  },
  // Seviye 2
  {
    id: "s-2-1",
    tier: 2,
    tag: "Haberleşme",
    title: "2 Kabloyla Çoklu Sensör",
    lesson: "I2C protokolü sadece SDA ve SCL hatları üzerinden adresleme ile birden fazla sensörü bağlar.",
    prompt: "Tek hat üzerinde (2 kablo) 5 sensörü aynı ESP32'ye bağlamak için hangisi uygundur?",
    options: ["I2C", "Analog ADC", "PWM", "RS-232"],
    answer: "I2C",
    explain: "I2C her cihaza ayrı adres vererek sadece 2 pinde onlarca sensör çalıştırır.",
  },
  // Seviye 3
  {
    id: "s-3-1",
    tier: 3,
    tag: "TEKNOFEST",
    title: "PID Kontrolcü & LiPo",
    lesson: "Çizgi izleyen robotlarda PID kontrolcünün D (Türev) terimi ani salınımları frenler.",
    prompt: "Robotun çizgi üzerinde sağa-sola aşırı titremesini (overshoot) azaltan PID terimi?",
    options: ["D (Türev / Derivative)", "Sadece delay()", "Rastgele gürültü", "Baud rate"],
    answer: "D (Türev / Derivative)",
    explain: "D terimi hatanın değişim hızına tepki verip yumuşak dönüş sağlar.",
  },
];

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

export function LiseArenaHub() {
  const [tier, setTier] = useState<LevelTier>(1);
  const [tab, setTab] = useState<LiseTab>("algo");
  const [solved, setSolved] = useState<string[]>([]);
  const [xp, setXp] = useState(0);

  // Simple index & pick states per tab
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);

  // AI simple thermostat (Tier 1/2) & advanced perceptron (Tier 3)
  const [temp, setTemp] = useState(22);
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(1.2);
  const [bias, setBias] = useState(-1.8);
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(1);

  const markSolved = (id: string, pts = 100) => {
    if (solved.includes(id)) return;
    setSolved((s) => [...s, id]);
    setXp((v) => v + pts);
  };

  const resetTab = (nextTab: LiseTab) => {
    setTab(nextTab);
    setIdx(0);
    setPick(null);
  };

  const changeTier = (nextTier: LevelTier) => {
    setTier(nextTier);
    setIdx(0);
    setPick(null);
  };

  const currentList =
    tab === "algo"
      ? ALGO_PROBLEMS.filter((q) => q.tier === tier)
      : tab === "ctf"
        ? CTF_CHALLENGES.filter((q) => q.tier === tier)
        : SYSTEM_QUESTIONS.filter((q) => q.tier === tier);
  const q = currentList[idx % Math.max(1, currentList.length)] || ALGO_PROBLEMS[0];

  const z = Number((w1 * x1 + w2 * x2 + bias).toFixed(2));
  const yHat = sigmoid(z);
  const prediction = yHat >= 0.5 ? 1 : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        {/* Top Engineering Header */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-mono font-bold text-cyan-300">
              <Lock className="h-3.5 w-3.5" />
              ÖZEL ÖNİZLEME • LİSE (14–18 YAŞ)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              robotikkodla<span className="text-cyan-400">::mühendislik</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Sıfırdan başlayıp adım adım TEKNOFEST, Yapay Zekâ ve Siber Güvenlik seviyesine yüksel.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-mono">
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-center">
              <p className="text-[10px] text-slate-500 uppercase">Çözülen</p>
              <p className="text-lg font-bold text-emerald-400">{solved.length}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-center">
              <p className="text-[10px] text-slate-500 uppercase">XP</p>
              <p className="text-lg font-bold text-cyan-400">{xp}</p>
            </div>
          </div>
        </div>

        {/* 3-Tier Difficulty Selector (Defaults to friendly Level 1!) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { t: 1 as LevelTier, title: "1. Sıfırdan Başla", sub: "Hiç bilmeden rahatça öğren", color: "border-emerald-500 bg-emerald-500/15 text-emerald-300" },
            { t: 2 as LevelTier, title: "2. Geliştir (Orta)", sub: "Döngü, I2C ve şifre çözme", color: "border-amber-500 bg-amber-500/15 text-amber-300" },
            { t: 3 as LevelTier, title: "3. TEKNOFEST & AI", sub: "Big-O, Nöron & SQL Güvenlik", color: "border-cyan-500 bg-cyan-500/15 text-cyan-300" },
          ].map((lvl) => (
            <button
              key={lvl.t}
              onClick={() => changeTier(lvl.t)}
              className={`rounded-2xl border-2 px-4 py-3 text-left transition ${
                tier === lvl.t
                  ? lvl.color
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
              }`}
            >
              <p className="text-sm font-extrabold">{lvl.title}</p>
              <p className="text-[11px] opacity-80">{lvl.sub}</p>
            </button>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "algo" as LiseTab, label: "Kod & Mantık", icon: Code2 },
            { id: "ai" as LiseTab, label: "Yapay Zekâ Lab", icon: Brain },
            { id: "ctf" as LiseTab, label: "Siber Güvenlik", icon: ShieldAlert },
            { id: "system" as LiseTab, label: "Arduino / ESP32", icon: Cpu },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => resetTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
                  active
                    ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* AI LAB: Simple thermostat in Level 1–2, full Perceptron in Level 3 */}
        {tab === "ai" ? (
          tier < 3 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" /> Yapay Zekâ Mantığına Giriş
                </span>
                <h2 className="text-xl font-bold text-white">Akıllı Sınıflandırıcı: Sıcak mı, Normal mi?</h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Bilgisayarlar karar verirken sayılara bakar. Aşağıda sıcaklığı kaydırıp yapay zekânın kararını gözlemle!
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center space-y-3">
                <p className="font-mono text-4xl font-extrabold text-cyan-300">{temp} °C</p>
                <input type="range" min={10} max={45} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-full max-w-md accent-cyan-500" />
                <div className={`inline-block rounded-xl px-5 py-2 text-sm font-extrabold ${temp >= 28 ? "bg-rose-500/20 text-rose-300 border border-rose-500/40" : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"}`}>
                  {temp >= 28 ? "Karar: SICAK → Klimayı Aç (1)" : "Karar: NORMAL → Bekle (0)"}
                </div>
                <p className="text-xs text-slate-400">
                  Aşama 3&apos;e geçince bu karar eşiğini (<code>bias</code>) ve ağırlıkları kendin programlayacaksın!
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity className="h-5 w-5 text-cyan-400" /> Canlı Yapay Nöron (Perceptron)
                </h2>
                <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs">
                  <label className="block space-y-1">
                    <span className="flex justify-between text-slate-300"><span>w₁ (Ağırlık 1)</span><span className="text-cyan-400">{w1.toFixed(1)}</span></span>
                    <input type="range" min={-3} max={3} step={0.2} value={w1} onChange={(e) => setW1(Number(e.target.value))} className="w-full accent-cyan-500" />
                  </label>
                  <label className="block space-y-1">
                    <span className="flex justify-between text-slate-300"><span>w₂ (Ağırlık 2)</span><span className="text-cyan-400">{w2.toFixed(1)}</span></span>
                    <input type="range" min={-3} max={3} step={0.2} value={w2} onChange={(e) => setW2(Number(e.target.value))} className="w-full accent-cyan-500" />
                  </label>
                  <label className="block space-y-1">
                    <span className="flex justify-between text-slate-300"><span>b (Bias)</span><span className="text-amber-400">{bias.toFixed(1)}</span></span>
                    <input type="range" min={-4} max={4} step={0.2} value={bias} onChange={(e) => setBias(Number(e.target.value))} className="w-full accent-amber-500" />
                  </label>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setX1((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border py-2 font-mono text-xs font-bold ${x1 ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-slate-700 bg-slate-950 text-slate-400"}`}>x₁ = {x1}</button>
                  <button onClick={() => setX2((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border py-2 font-mono text-xs font-bold ${x2 ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-slate-700 bg-slate-950 text-slate-400"}`}>x₂ = {x2}</button>
                </div>
              </div>
              <div className="flex flex-col justify-center rounded-xl border border-slate-800 bg-slate-950 p-6 text-center space-y-2 font-mono">
                <p className="text-xs text-slate-400">z = ({w1.toFixed(1)}·{x1}) + ({w2.toFixed(1)}·{x2}) + ({bias.toFixed(1)})</p>
                <p className="text-3xl font-extrabold text-cyan-300">z = {z}</p>
                <p className="text-sm text-slate-300">σ(z) = {(yHat * 100).toFixed(1)}%</p>
                <p className={`inline-block mx-auto rounded-lg px-4 py-1 text-sm font-bold ${prediction ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-400"}`}>
                  Çıkış (ŷ) = {prediction}
                </p>
              </div>
            </div>
          )
        ) : (
          /* SHARED FRIENDLY QUESTION VIEW FOR ALGO, CTF & ARDUINO/ESP32 */
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-cyan-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300">
                  {q.tag}
                </span>
                <h2 className="text-lg font-bold text-white">{q.title}</h2>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {(idx % currentList.length) + 1} / {currentList.length}
              </span>
            </div>

            {/* Warm, short mini-lesson BEFORE every question */}
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-xs sm:text-sm text-indigo-200 flex items-start gap-2">
              <Terminal className="h-4 w-4 mt-0.5 shrink-0 text-cyan-400" />
              <span><strong>Kısa Bilgi:</strong> {q.lesson}</span>
            </div>

            {q.code && (
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs sm:text-sm text-cyan-300 leading-relaxed">
                {q.code.join("\n")}
              </pre>
            )}

            <p className="text-sm sm:text-base font-semibold text-white">{q.prompt}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setPick(opt);
                    if (opt === q.answer) markSolved(q.id, tier * 100);
                  }}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-bold transition ${
                    pick === opt
                      ? opt === q.answer
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                        : "border-rose-500 bg-rose-500/20 text-rose-300"
                      : "border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-500"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {pick === q.answer && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-200">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {q.explain} (+{tier * 100} XP)
                </span>
                <button
                  onClick={() => {
                    if (idx + 1 < currentList.length) {
                      setIdx(idx + 1);
                      setPick(null);
                    } else if (tier < 3) {
                      changeTier((tier + 1) as LevelTier);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                >
                  {idx + 1 < currentList.length ? "Sonraki Soru" : tier < 3 ? `Seviye ${tier + 1}'e Geç` : "Tamamlandı!"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {pick && pick !== q.answer && (
              <p className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-2.5 text-xs font-bold text-rose-300">
                ✗ Olmadı, üstteki kısa bilgiyi okuyup tekrar dene!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
