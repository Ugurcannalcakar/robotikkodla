import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Code2,
  Cpu,
  Gamepad2,
  GraduationCap,
  Puzzle,
  Sparkles,
  Trophy,
  Volume2,
} from "lucide-react";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";

const tiers = [
  {
    id: "okul-oncesi",
    href: "/okul-oncesi",
    age: "3–6 Yaş",
    title: "Okul Öncesi",
    subtitle: "Okuma-Yazma Gerektirmeyen Algoritma",
    description:
      "Türkçe sesli yönlendirme, büyük dokunmatik yön-ok butonları ve eğlenceli örüntü bulmacalarıyla erken yaşta algoritmik düşünme.",
    features: [
      "Labirent, Örüntü, Hata Avı",
      "Hafıza, Robot Parçaları",
      "Yazdırılabilir Kartlar",
    ],
    image: "/images/level-preschool.jpg",
    badgeBg: "bg-sky-600 text-white",
    subtitleColor: "text-sky-600",
    checkColor: "text-sky-600",
    ctaBg: "bg-sky-600 hover:bg-sky-700",
  },
  {
    id: "ilkokul",
    href: "/ilkokul",
    age: "7–10 Yaş",
    title: "İlkokul",
    subtitle: "Hikayeleştirilmiş Görsel Blok Kodlama",
    description:
      "Döngü matematiği, koşul (Eğer-İse), ikili kod (0/1), koordinat avı ve piksel kodlamayla temelden güçlü algoritma becerisi.",
    features: [
      "12 Farklı Oyun Kategorisi",
      "Değişken Kutuları",
      "Otomatik Gelişim Karnesi",
    ],
    image: "/images/level-primary.jpg",
    badgeBg: "bg-amber-500 text-white",
    subtitleColor: "text-amber-600",
    checkColor: "text-amber-500",
    ctaBg: "bg-amber-500 hover:bg-amber-600",
  },
  {
    id: "ortaokul",
    href: "/ortaokul",
    age: "10–14 Yaş",
    title: "Ortaokul",
    subtitle: "Dijital Laboratuvar & Simülasyon",
    description:
      "Canlı sensör simülasyonları, mantık devreleri, Arduino/Python hata avı ve robotik rota planlama.",
    features: [
      "Sensör, Mantık, Ohm Lab",
      "C++ & Python",
      "Yıllık Haftalık Kodlama Ligi",
    ],
    image: "/images/level-middle.jpg",
    badgeBg: "bg-emerald-600 text-white",
    subtitleColor: "text-emerald-600",
    checkColor: "text-emerald-600",
    ctaBg: "bg-emerald-600 hover:bg-emerald-700",
  },
  {
    id: "lise",
    href: "/lise",
    age: "14–18 Yaş",
    title: "Lise",
    subtitle: "Mühendislik, AI & TEKNOFEST",
    description:
      "Sıfırdan Python/C++, Yapay Zekâ, Siber Güvenlik, Arduino/ESP32, Veri Bilimi ve Web Geliştirme.",
    features: [
      "Python, AI, Siber Güvenlik",
      "Veri Bilimi & Web (HTML)",
      "3 Kademeli: TEKNOFEST",
    ],
    image: "/images/level-highschool.jpg",
    badgeBg: "bg-slate-800 text-white",
    subtitleColor: "text-slate-700",
    checkColor: "text-slate-800",
    ctaBg: "bg-slate-900 hover:bg-slate-800",
  },
];

const whyItems = [
  {
    title: "Türkçe Sesli Yönlendirme",
    icon: Volume2,
    color: "text-sky-600 bg-sky-50",
  },
  {
    title: "Eğlenceli Oyunlar",
    icon: Gamepad2,
    color: "text-indigo-600 bg-indigo-50",
  },
  {
    title: "Otomatik Gelişim Karnesi",
    icon: BarChart3,
    color: "text-emerald-600 bg-emerald-50",
  },
  {
    title: "Robotik Görevler",
    icon: Bot,
    color: "text-blue-600 bg-blue-50",
  },
  {
    title: "Kodlama Mantığı",
    icon: Cpu,
    color: "text-slate-700 bg-slate-100",
  },
  {
    title: "1300+ Görev ve Tüm Yıl",
    icon: Trophy,
    color: "text-amber-600 bg-amber-50",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col bg-transparent">
      {/* Seamless Hero Section (No hard divider from Navbar) */}
      <section className="relative overflow-hidden pt-4 pb-10 sm:pt-8 sm:pb-12">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold text-slate-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Türkiye Yüzyılı Maarif Modeli ile Uyumlu • K–12 Kodlama Platformu
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#0f2942] sm:text-5xl lg:text-[54px] leading-[1.12]">
                Türkiye&apos;nin <br />
                <span className="text-[#0f2942]">ROBOTİK </span>
                <span className="text-orange-500">KODLA</span>
                <span className="text-[#0f2942]">MA</span> <br />
                Platformu
              </h1>

              <p className="max-w-xl text-sm sm:text-base text-slate-600 leading-relaxed">
                Bilgisayara hiçbir program kurmadan; telefon, tablet veya bilgisayardan{" "}
                <strong className="text-slate-900">sesli algoritma oyunları</strong>,{" "}
                <strong className="text-slate-900">görsel blok mantığı</strong> ve{" "}
                <strong className="text-slate-900">eğlenceli robotik görevlerle</strong>{" "}
                geleceğin mühendislerini yetiştirin.
              </p>

              {/* Quick Navigation Pills */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/haftalik-plan"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-md shadow-orange-500/25 transition hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-400"
                >
                  <Trophy className="h-4 w-4 text-yellow-100" />
                  Haftalık Kodlama Ligi
                  <span className="h-2 w-2 rounded-full bg-yellow-200 animate-pulse" />
                </Link>
                <Link
                  href="/okul-oncesi"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-sm transition hover:border-amber-300 hover:bg-amber-50"
                >
                  <Puzzle className="h-4 w-4 text-amber-500" />
                  Okul Öncesi
                </Link>
                <Link
                  href="/ilkokul"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-sm transition hover:border-sky-300 hover:bg-sky-50"
                >
                  <GraduationCap className="h-4 w-4 text-sky-600" />
                  İlkokul
                </Link>
                <Link
                  href="/ortaokul"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
                >
                  <Cpu className="h-4 w-4 text-emerald-600" />
                  Ortaokul
                </Link>
                <Link
                  href="/lise"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
                >
                  <Code2 className="h-4 w-4 text-indigo-600" />
                  Lise
                </Link>
              </div>
            </div>

            {/* Right Robot Illustration — True Transparent PNG floating on soft sky glow */}
            <div className="relative lg:col-span-5 flex justify-center items-center">
              <div className="pointer-events-none absolute inset-4 rounded-full bg-sky-300/25 blur-3xl" />
              <img
                src="/images/hero-robot.png"
                alt="RobotikKodla Maskot Robot"
                className="relative z-10 h-auto w-full max-w-[420px] object-contain drop-shadow-[0_18px_28px_rgba(15,41,66,0.14)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Kademe Cards flowing directly from the Hero */}
      <section className="pb-12 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tiers.map((tier) => (
              <div
                key={tier.id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
              >
                <div>
                  {/* Card Illustration Header */}
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={tier.image}
                      alt={tier.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      className={`absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-xs font-extrabold shadow ${tier.badgeBg}`}
                    >
                      {tier.age}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    <h2 className="text-xl font-extrabold text-slate-900 text-center">
                      {tier.title}
                    </h2>
                    <p
                      className={`mt-1 text-xs font-bold text-center ${tier.subtitleColor}`}
                    >
                      {tier.subtitle}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 text-center">
                      {tier.description}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${tier.checkColor}`}
                          />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    href={tier.href}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold text-white shadow-sm transition ${tier.ctaBg}`}
                  >
                    {tier.title} Oyunlarına Gir
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Neden RobotikKodla? — Open airy layout directly on page canvas */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left List */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f2942]">
                Neden Robotik<span className="text-orange-500">Kodla</span>?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Geleceğin dünyasında çocuklarınızın bir adım önde olması için en yenilikçi ve kapsamlı kodlama eğitimini sunuyoruz.
              </p>
              <ul className="space-y-2.5 pt-1">
                {[
                  "Türkiye Yüzyılı Maarif Modeli ile Uyumlu İçerik",
                  "Yaşa ve Seviyeye Özel 4 Kademeli Eğitim",
                  "Etkileşimli Oyunlar ve Sesli Rehberlik",
                  "MEB Yıllık Müfredatı ile Tam Uyum",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Link
                  href="/haftalik-plan"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-extrabold text-slate-800 shadow-sm hover:bg-slate-50 transition"
                >
                  Daha Fazla Bilgi
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right 2x3 Floating Icon Grid */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {whyItems.map((w) => {
                const Icon = w.icon;
                return (
                  <div
                    key={w.title}
                    className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-[0_6px_24px_rgba(15,41,66,0.06)] transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <div
                      className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${w.color}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-800 leading-snug">
                      {w.title}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Leaderboard */}
      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <WeeklyLeaderboard week={1} showCta />
        </div>
      </section>

      {/* Bottom Dark Space CTA Banner */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#071426] via-[#0f2942] to-[#0b3b69] px-6 py-8 sm:px-10 sm:py-10 text-white shadow-xl">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage: "radial-gradient(#38bdf8 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="lg:max-w-md border-l-4 border-orange-500 pl-4">
                <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  Geleceğin Mühendisleri <br />
                  <span className="text-white">Robotik</span>
                  <span className="text-orange-400">Kodla</span> ile Yetiştiriliyor!
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-sky-100/90 max-w-sm">
                Hemen başlayın, çocuklarınızın kodlama yolculuğuna siz de katılın. Öğretmen ve öğrenci paneliyle gelişimi takip edin.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/ogretmen-paneli"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
                >
                  Öğretmen &amp; Öğrenci Paneli
                </Link>
                <Link
                  href="/haftalik-plan"
                  className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-orange-500/30 hover:bg-orange-400 transition"
                >
                  Hemen Başla
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
