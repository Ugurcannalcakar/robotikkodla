import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  CheckCircle2,
  Code2,
  Cpu,
  Gamepad2,
  GraduationCap,
  Printer,
  Puzzle,
  Sparkles,
  Star,
  Volume2,
  Zap,
} from "lucide-react";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";

const tiers = [
  {
    id: "okul-oncesi",
    href: "/okul-oncesi",
    age: "4–6 Yaş",
    title: "Okul Öncesi",
    subtitle: "Okuma-Yazma Gerektirmeyen Algoritma",
    stats: "9 Oyun • 225 Bölüm",
    description:
      "Türkçe sesli yönlendirme, büyük dokunmatik yön-ok butonları ve eğlenceli örüntü bulmacalarıyla erken yaşta algoritmik düşünme.",
    features: [
      "Sesli Yön-Ok Labirenti & 2x Döngü",
      "Örüntü, Sıralama, Ayırma ve Hafıza",
      "Yazdırılabilir Kartlar & Gelişim Karnesi",
    ],
    tags: ["Labirent", "Örüntü", "Hata Avı", "Hafıza", "Robot Parçaları"],
    color: "from-amber-500 to-orange-500",
    borderColor: "border-amber-200 hover:border-amber-400",
    softBg: "from-amber-50 via-orange-50/40 to-white",
    textAccent: "text-amber-700",
    ctaBg: "bg-amber-500 group-hover:bg-amber-600",
    icon: Puzzle,
  },
  {
    id: "ilkokul",
    href: "/ilkokul",
    age: "7–10 Yaş",
    title: "İlkokul",
    subtitle: "Hikayeleştirilmiş Görsel Blok Kodlama",
    stats: "12 Kategori • 300 Görev",
    description:
      "Döngü matematiği, koşul (Eğer-İse), ikili kod (0/1), koordinat avı ve piksel kodlamayla temelden güçlü algoritma becerisi.",
    features: [
      "12 Farklı İnteraktif Oyun Kategorisi",
      "Değişken Kutuları & Mantık Kapıları",
      "Otomatik Gelişim Karnesi (300 Yıldız)",
    ],
    tags: ["Eğer-İse", "Döngü", "İkili Kod", "Piksel", "Koordinat"],
    color: "from-emerald-500 to-teal-500",
    borderColor: "border-emerald-200 hover:border-emerald-400",
    softBg: "from-emerald-50 via-teal-50/40 to-white",
    textAccent: "text-emerald-700",
    ctaBg: "bg-emerald-600 group-hover:bg-emerald-700",
    icon: Bot,
  },
  {
    id: "ortaokul",
    href: "/ortaokul",
    age: "10–14 Yaş",
    title: "Ortaokul",
    subtitle: "Dijital Laboratuvar & Simülasyon",
    stats: "6 Modül • 555 Görev",
    description:
      "Canlı sensör simülasyonları, mantık devreleri, Arduino/Python hata avı, robotik rota planlama ve Ohm kanunu deneyleri.",
    features: [
      "Ultrasonik, LDR & Sıcaklık Simülatörü",
      "Mantık Kapıları, C++ & Python Hata Avı",
      "MEB 37 Haftalık Plan & Sıralama",
    ],
    tags: ["Sensör", "Mantık", "Hata Avı", "Ohm Lab", "Algoritma"],
    color: "from-sky-500 to-indigo-600",
    borderColor: "border-sky-200 hover:border-sky-400",
    softBg: "from-sky-50 via-indigo-50/40 to-white",
    textAccent: "text-sky-700",
    ctaBg: "bg-sky-600 group-hover:bg-sky-700",
    icon: Cpu,
  },
  {
    id: "lise",
    href: "/lise",
    age: "14–18 Yaş",
    title: "Lise",
    subtitle: "Mühendislik, AI & TEKNOFEST",
    stats: "7 Kategori • 35 Hafta",
    description:
      "Sıfırdan Python/C++, Yapay Zekâ (Perceptron), Siber Güvenlik, Arduino/ESP32, Veri Bilimi, Web (HTML/CSS/JS) ve Git.",
    features: [
      "3 Kademeli: Sıfırdan → TEKNOFEST",
      "Canlı Yapay Zekâ Nöron & Veri Grafiği",
      "Siber Güvenlik & Web Geliştirme",
    ],
    tags: ["Python", "AI", "Siber", "Veri", "Web", "Git"],
    color: "from-violet-600 to-fuchsia-600",
    borderColor: "border-violet-200 hover:border-violet-400",
    softBg: "from-violet-50 via-fuchsia-50/40 to-white",
    textAccent: "text-violet-700",
    ctaBg: "bg-violet-600 group-hover:bg-violet-700",
    icon: Code2,
  },
];

const stats = [
  { value: "1300+", label: "Benzersiz Oyun & Deney", icon: Gamepad2, color: "text-indigo-600 bg-indigo-50" },
  { value: "34", label: "Farklı Eğitim Kategorisi", icon: Star, color: "text-amber-600 bg-amber-50" },
  { value: "%100", label: "Tarayıcı Tabanlı & Kurulumsuz", icon: Zap, color: "text-emerald-600 bg-emerald-50" },
  { value: "Sesli", label: "Mobil & Tablet Uyumlu", icon: Volume2, color: "text-rose-600 bg-rose-50" },
];

const steps = [
  {
    step: "1",
    title: "Yaş Grubunu Seç",
    desc: "Okul öncesi (4–6) veya ilkokul (7–10) kademesinden tek tıkla başla. Üyelik zorunluluğu yok.",
    color: "bg-amber-500",
  },
  {
    step: "2",
    title: "Oyna, Düşün & Kodla",
    desc: "Her oyunda nasıl oynanır rehberi, sesli anlatım ve anında yeşil/kırmızı geri bildirim ile öğren.",
    color: "bg-emerald-600",
  },
  {
    step: "3",
    title: "İlerlemeyi & Karneyi Gör",
    desc: "Toplanan yıldızları takip et, dönem sonu yazdırılabilir gelişim karnesini ve etkinlik kartlarını al.",
    color: "bg-indigo-600",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-white py-12 sm:py-16">
        {/* Subtle Tech Dot Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        {/* Decorative background glows */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-orange-200/40 via-rose-200/40 to-indigo-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 top-24 h-56 w-56 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-16 h-64 w-64 rounded-full bg-emerald-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-4 py-1.5 text-xs font-bold text-indigo-700 shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Türkiye Yüzyılı Maarif Modeli ile Uyumlu • K–12 Kodlama Platformu
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.15]">
            Türkiye&apos;nin{" "}
            <span className="bg-gradient-to-r from-orange-500 via-rose-500 to-indigo-600 bg-clip-text text-transparent">
              ROBOTİK KODLA
            </span>
            MA Platformu
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-600 sm:text-lg leading-relaxed">
            Bilgisayara hiçbir program kurmadan; telefon, tablet veya bilgisayardan{" "}
            <strong className="text-slate-900">sesli algoritma oyunları</strong>,{" "}
            <strong className="text-slate-900">görsel blok mantığı</strong> ve{" "}
            <strong className="text-slate-900">eğlenceli robotik görevlerle</strong>{" "}
            geleceğin mühendislerini yetiştirin.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/haftalik-plan"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <CalendarDays className="h-5 w-5" />
              Haftalık Plan (37 Hafta)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/okul-oncesi"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-amber-500/25 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Puzzle className="h-5 w-5" />
              Okul Öncesi
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ilkokul"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Bot className="h-5 w-5" />
              İlkokul
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ortaokul"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-sky-500/25 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Cpu className="h-5 w-5" />
              Ortaokul
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/lise"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-violet-500/25 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Code2 className="h-5 w-5" />
              Lise
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Highlight Stats Bar */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur"
                >
                  <div className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900">{item.value}</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">{item.label}</p>
                </div>
              );
            })}
          </div>

          {/* Interactive Live Showcase Strip */}
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-4 text-left sm:grid-cols-3">
            <Link
              href="/okul-oncesi"
              className="group rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  🎬 Video &amp; Oyun
                </span>
                <span className="text-xl">🤖⭐</span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-amber-700">
                Sesli &amp; Animasyonlu Dersler
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Okuma-yazma bilmeyen minikler için sesli yönlendirme, 2x döngüler ve renkli labirentler.
              </p>
            </Link>

            <Link
              href="/ortaokul"
              className="group rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-indigo-50 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="rounded-full bg-sky-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  ⚡ Canlı Sensör Labı
                </span>
                <span className="text-xl">💡📡</span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-sky-700">
                Arduino, Devre &amp; Sensörler
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Sokak lambası, akıllı bariyer ve Ohm kanununu kurulumsuz tarayıcı simülasyonuyla dene.
              </p>
            </Link>

            <Link
              href="/lise"
              className="group rounded-3xl border border-slate-800 bg-slate-900 p-5 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="rounded-full bg-violet-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  🧠 AI &amp; Siber CTF
                </span>
                <span className="font-mono text-xs text-emerald-400">O(n) ✓</span>
              </div>
              <h3 className="text-sm font-extrabold text-white group-hover:text-violet-300">
                Python, Yapay Zekâ &amp; Liderlik
              </h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                Yapay nöron (Perceptron), siber güvenlik senaryoları ve haftalık hız sıralaması.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Active Tier Cards */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
              Eğitim Kademeleri
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Yaş Grubuna Özel Tasarlanmış Oyun Dünyası
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-slate-600">
              Her kademe, çocuğun yaşına ve dikkat süresine uygun görsel, sesli ve adım adım ilerleyen görevlerden oluşur.
            </p>
          </div>

          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tiers.map((tier) => {
              const Icon = tier.icon;
              return (
                <Link
                  key={tier.id}
                  href={tier.href}
                  className={`group flex flex-col justify-between rounded-3xl border-2 bg-gradient-to-br p-7 shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:shadow-xl ${tier.softBg} ${tier.borderColor}`}
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tier.color} text-white shadow-md`}
                      >
                        <Icon className="h-7 w-7" />
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`rounded-full bg-white px-3 py-1 text-xs font-extrabold shadow-sm ${tier.textAccent}`}>
                          {tier.age}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">{tier.stats}</span>
                      </div>
                    </div>

                    <h3 className="text-2xl font-extrabold text-slate-900">{tier.title}</h3>
                    <p className={`mt-1 text-sm font-bold ${tier.textAccent}`}>{tier.subtitle}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{tier.description}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tier.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-slate-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <ul className="mt-5 space-y-2.5">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <CheckCircle2 className={`h-4 w-4 shrink-0 ${tier.textAccent}`} />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-sm transition ${tier.ctaBg}`}
                  >
                    {tier.title} Oyunlarına Gir
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-slate-200/70 bg-slate-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              3 Kolay Adımda Hemen Başlayın
            </h2>
          </div>

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div
                  className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl text-base font-extrabold text-white shadow-sm ${s.color}`}
                >
                  {s.step}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Weekly Leaderboard (Kahoot-style competition) */}
      <section className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <WeeklyLeaderboard week={1} showCta />
        </div>
      </section>

      {/* Teacher / Parent Callout */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-8 text-white shadow-xl sm:p-10">
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                  <Printer className="h-3.5 w-3.5" />
                  Sınıf & Ev Kullanımına Uygun
                </div>
                <h2 className="text-2xl font-extrabold sm:text-3xl">
                  Öğretmen &amp; Öğrenci Panelini Keşfedin
                </h2>
                <p className="mt-2 text-sm text-indigo-100 sm:text-base">
                  Sınıfınızdaki öğrencilere kullanıcı adı ve şifre oluşturun, yıldızlarını takip edin ve yazdırılabilir gelişim karneleri hazırlayın.
                </p>
              </div>
              <Link
                href="/ogretmen-paneli"
                className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-indigo-700 shadow-md transition hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                <GraduationCap className="h-5 w-5" />
                Panele Git
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
