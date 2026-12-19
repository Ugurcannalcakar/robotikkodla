import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  Cpu,
  Gamepad2,
  GraduationCap,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";

const tiers = [
  {
    id: "okul-oncesi",
    href: "/okul-oncesi",
    age: "4–6 Yaş",
    cardBorder: "border-sky-200/80 hover:border-sky-400",
    agePill: "bg-sky-500 text-white",
    subtitleColor: "text-sky-700",
    checkColor: "text-sky-600",
    ctaClass:
      "bg-sky-50 text-sky-800 border-sky-200 group-hover:bg-sky-600 group-hover:border-sky-600 group-hover:text-white",
    title: "Okul Öncesi",
    subtitle: "Okuma-yazma gerektirmeyen sesli algoritma",
    description:
      "Türkçe sesli yönergeler, dokunmatik yön kartları, örüntü ve labirent etkinlikleriyle ekran başında verimli öğrenme.",
    features: [
      "10 sesli algoritma ve örüntü oyunu",
      "Yazdırılabilir ekransız sınıf kartları",
      "Veli için PDF gelişim karnesi",
    ],
    image: "/images/level-preschool.jpg",
    ctaLabel: "Okul Öncesi Parkuru",
  },
  {
    id: "ilkokul",
    href: "/ilkokul",
    age: "7–10 Yaş",
    cardBorder: "border-amber-200/80 hover:border-amber-400",
    agePill: "bg-amber-500 text-white",
    subtitleColor: "text-amber-700",
    checkColor: "text-amber-600",
    ctaClass:
      "bg-amber-50 text-amber-800 border-amber-200 group-hover:bg-amber-500 group-hover:border-amber-500 group-hover:text-white",
    title: "İlkokul",
    subtitle: "Görsel blok kodlama ve problem çözme",
    description:
      "Döngü, eğer-ise koşulu, ikili sayı sistemi ve koordinat kavramlarını hikâyeli görevlerle uygulamalı olarak öğretir.",
    features: [
      "14 oyun ve görev kategorisi",
      "15 aşamalı temel parkur + Seviye Arenası",
      "Konu anlatım videoları ve gelişim karnesi",
    ],
    image: "/images/level-primary.jpg",
    ctaLabel: "İlkokul Parkuru",
  },
  {
    id: "ortaokul",
    href: "/ortaokul",
    age: "10–14 Yaş",
    cardBorder: "border-emerald-200/80 hover:border-emerald-400",
    agePill: "bg-emerald-600 text-white",
    subtitleColor: "text-emerald-700",
    checkColor: "text-emerald-600",
    ctaClass:
      "bg-emerald-50 text-emerald-800 border-emerald-200 group-hover:bg-emerald-600 group-hover:border-emerald-600 group-hover:text-white",
    title: "Ortaokul",
    subtitle: "Sensör, devre ve algoritma laboratuvarı",
    description:
      "Canlı sensör deneyleri, dijital mantık kapıları, Ohm kanunu ve Python/C++ hata ayıklama ile uygulamalı STEM eğitimi.",
    features: [
      "Sensör, mantık kapısı ve Ohm deneyleri",
      "Arduino C++ ve Python kod alıştırmaları",
      "Devre tamir ve robot rota simülasyonu",
    ],
    image: "/images/level-middle.jpg",
    ctaLabel: "Ortaokul Laboratuvarı",
  },
  {
    id: "lise",
    href: "/lise",
    age: "14–18 Yaş",
    cardBorder: "border-indigo-200/80 hover:border-indigo-400",
    agePill: "bg-indigo-600 text-white",
    subtitleColor: "text-indigo-700",
    checkColor: "text-indigo-600",
    ctaClass:
      "bg-indigo-50 text-indigo-800 border-indigo-200 group-hover:bg-indigo-600 group-hover:border-indigo-600 group-hover:text-white",
    title: "Lise",
    subtitle: "Mühendislik, yapay zekâ ve proje hazırlığı",
    description:
      "Python/C++, yapay zekâ sınıflandırıcıları, siber güvenlik, Arduino/ESP32 ve veri bilimiyle proje temelli çalışma.",
    features: [
      "Yapay zekâ, siber güvenlik ve veri bilimi",
      "Arduino/ESP32 ve otonom drone görevleri",
      "TEKNOFEST ve TÜBİTAK proje altyapısı",
    ],
    image: "/images/level-highschool.jpg",
    ctaLabel: "Lise Mühendislik Merkezi",
  },
];

const steps = [
  {
    number: "01",
    tag: "Başlangıç",
    icon: Compass,
    badgeClass: "bg-sky-600 text-white",
    iconBoxClass: "bg-sky-100 text-sky-700",
    surfaceClass: "bg-gradient-to-b from-sky-50/60 via-white to-white border-sky-200/80",
    accentBorder: "border-t-4 border-t-sky-500",
    chipClass: "bg-sky-50 text-sky-800 border-sky-200/80",
    chips: ["4–6 Yaş", "7–10 Yaş", "10–14 Yaş", "14–18 Yaş"],
    title: "Yaş grubuna uygun parkur seçilir",
    description:
      "Okul öncesi, ilkokul, ortaokul veya lise kademesinden başlanır. Bilgisayar, tablet ya da telefondan herhangi bir program kurmadan doğrudan tarayıcıda çalışır.",
  },
  {
    number: "02",
    tag: "Uygulama",
    icon: Gamepad2,
    badgeClass: "bg-amber-500 text-white",
    iconBoxClass: "bg-amber-100 text-amber-700",
    surfaceClass: "bg-gradient-to-b from-amber-50/60 via-white to-white border-amber-200/80",
    accentBorder: "border-t-4 border-t-amber-500",
    chipClass: "bg-amber-50 text-amber-800 border-amber-200/80",
    chips: ["Sesli Rehber", "15 Temel Parkur", "Seviye Arenası"],
    title: "Adım adım görevlerle pratik yapılır",
    description:
      "Her kategoride 15 aşamalı temel parkur bulunur. Öğrenci sesli ve görsel rehberlikle görevleri çözer, ilerledikçe Seviye Arenası ve haftalık lig görevlerine geçer.",
  },
  {
    number: "03",
    tag: "Ölçme & Takip",
    icon: BarChart3,
    badgeClass: "bg-emerald-600 text-white",
    iconBoxClass: "bg-emerald-100 text-emerald-700",
    surfaceClass: "bg-gradient-to-b from-emerald-50/60 via-white to-white border-emerald-200/80",
    accentBorder: "border-t-4 border-t-emerald-500",
    chipClass: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
    chips: ["PDF Karne", "Haftalık Lig", "Sınıf Paneli"],
    title: "Karne ve sınıf panelinden takip edilir",
    description:
      "Tamamlanan görevler, doğruluk oranları ve haftalık sıralama puanları öğrenci profilinde toplanır. Veliler PDF karne alabilir, öğretmenler sınıf ilerlemesini tek panelden izler.",
  },
];

const faqs = [
  {
    q: "Hangi cihazlardan giriş yapılabilir? Ek program kurmak gerekir mi?",
    a: "Güncel bir web tarayıcısına sahip bilgisayar, tablet ve akıllı telefonların tamamında çalışır. Herhangi bir uygulama, editör veya sürücü kurulumu gerekmez.",
  },
  {
    q: "Okul öncesi çocuğum okuma-yazma bilmiyor, tek başına kullanabilir mi?",
    a: "Evet. Okul öncesi bölümündeki yönergelerin tamamı Türkçe sesli olarak okunur ve büyük dokunmatik butonlarla yönlendirilir. Ayrıca evde veya sınıfta kullanılabilen yazdırılabilir ekransız etkinlik kartları da bulunur.",
  },
  {
    q: "Haftalık Kodlama Ligi nasıl çalışıyor?",
    a: "Eğitim yılı boyunca her hafta yeni görevler açılır. Öğrenciler doğruluk ve çözüm hızına göre puan toplar, geçmiş haftaları ise antrenman modunda diledikleri zaman tekrar çözebilir.",
  },
  {
    q: "Öğretmenler sınıflarını ve öğrenci gelişimini nasıl takip eder?",
    a: "Öğretmen paneli üzerinden sınıf ve öğrenci hesapları oluşturulabilir. Her öğrencinin tamamladığı parkurlar, haftalık puanları ve kademe bazlı ilerleme durumu tek ekrandan izlenebilir.",
  },
  {
    q: "Arduino veya robotik set olmadan ortaokul ve lise bölümleri kullanılabilir mi?",
    a: "Evet. Sensör deneyleri, mantık kapıları, Ohm kanunu hesaplamaları, devre tamiri ve Python/C++ alıştırmalarının tamamı tarayıcı içi simülasyonlarla donanım gerektirmeden uygulanabilir.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col bg-transparent">
      {/* Hero Section */}
      <section className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-sky-800 shadow-xs">
                <BookOpen className="h-4 w-4 text-sky-600" />
                <span>K–12 Robotik Kodlama ve Algoritma Platformu</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2942] sm:text-5xl lg:text-[50px] leading-[1.12]">
                Okul öncesinden liseye, <br className="hidden sm:inline" />
                adım adım{" "}
                <span className="text-orange-600">robotik kodlama</span>
              </h1>

              <p className="max-w-xl text-base text-slate-600 leading-relaxed">
                Kurulum gerektirmeden telefon, tablet veya bilgisayardan çalışır.
                4–18 yaş arası her kademe için sesli yönlendirmeli oyunlar, görsel blok
                kodlama, sanal sensör laboratuvarları ve öğretmen takip paneli tek
                platformda.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="#kademeler"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition hover:-translate-y-0.5 hover:from-orange-400 hover:to-amber-400"
                >
                  Kademeni Seç
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/haftalik-plan"
                  className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-xs transition hover:border-amber-300 hover:bg-amber-50"
                >
                  <Trophy className="h-4 w-4 text-amber-500" />
                  Haftalık Kodlama Ligi
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm font-medium text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Program kurulumu gerekmez
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Türkiye Yüzyılı Maarif Modeli uyumlu
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-emerald-600" />
                  Ev ve sınıf kullanımına uygun
                </span>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="relative lg:col-span-5 flex justify-center lg:justify-end">
              <div className="pointer-events-none absolute inset-6 rounded-full bg-sky-300/20 blur-3xl" />
              <img
                src="/images/hero-robot.png"
                alt="RobotikKodla Eğitim Maskotu"
                className="relative h-auto w-full max-w-[360px] sm:max-w-[400px] object-contain drop-shadow-[0_14px_24px_rgba(15,41,66,0.12)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Education Tiers */}
      <section
        id="kademeler"
        className="scroll-mt-20 border-y border-sky-100/80 bg-gradient-to-b from-white/70 via-sky-50/45 to-white py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
              4 Kademeli Müfredat
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f2942]">
              Yaş grubuna uygun öğrenme yolu
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              Her öğrenci kendi seviyesinden başlar. 15 aşamalı temel parkuru
              tamamladıkça Seviye Arenası ve ileri mühendislik modüllerine geçer.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {tiers.map((tier) => (
              <article
                key={tier.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${tier.cardBorder}`}
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={tier.image}
                      alt={`${tier.title} (${tier.age})`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <span className={`absolute left-3 top-3 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${tier.agePill}`}>
                      {tier.age}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-extrabold text-[#0f2942]">
                      {tier.title}
                    </h3>
                    <p className={`mt-0.5 text-xs font-bold ${tier.subtitleColor}`}>
                      {tier.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {tier.description}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-slate-700 leading-snug"
                        >
                          <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${tier.checkColor}`} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    href={tier.href}
                    className={`inline-flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${tier.ctaClass}`}
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="nasil-calisir" className="scroll-mt-20 py-10 sm:py-14 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                Nasıl Çalışır?
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f2942]">
                Üç adımda düzenli kodlama pratiği
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                Karmaşık kurulumlar veya donanım engeli olmadan, doğrudan uygulamaya
                odaklanan sade bir öğrenme akışı.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
              <div className="rounded-2xl border border-sky-100 bg-sky-50/70 px-3.5 py-2.5 text-center">
                <div className="text-sm sm:text-base font-extrabold text-sky-900">4 Kademe</div>
                <div className="text-[11px] font-semibold text-sky-700">4–18 Yaş</div>
              </div>
              <div className="rounded-2xl border border-amber-100 bg-amber-50/70 px-3.5 py-2.5 text-center">
                <div className="text-sm sm:text-base font-extrabold text-amber-900">15+ Parkur</div>
                <div className="text-[11px] font-semibold text-amber-700">Seviye Arenası</div>
              </div>
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-2.5 text-center">
                <div className="text-sm sm:text-base font-extrabold text-emerald-900">Kurulumsuz</div>
                <div className="text-[11px] font-semibold text-emerald-700">Telefon &amp; PC</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {steps.map((step) => {
              const SIcon = step.icon;
              return (
                <div
                  key={step.number}
                  className={`flex flex-col justify-between rounded-2xl border p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${step.surfaceClass} ${step.accentBorder}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2">
                        <span className={`inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-extrabold shadow-xs ${step.badgeClass}`}>
                          {step.number}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          {step.tag}
                        </span>
                      </div>
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${step.iconBoxClass}`}>
                        <SIcon className="h-5 w-5" />
                      </span>
                    </div>

                    <h3 className="mt-4 text-base sm:text-lg font-extrabold text-[#0f2942]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                    {step.chips.map((chip) => (
                      <span
                        key={chip}
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${step.chipClass}`}
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Parents & Teachers Trust Section */}
      <section
        id="veli-ogretmen"
        className="scroll-mt-20 border-y border-sky-100/80 bg-gradient-to-b from-sky-50/50 via-white to-amber-50/35 py-10 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Evde ve Sınıfta Güvenli Kullanım
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f2942]">
                Veliler ve öğretmenler için tasarlandı
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-emerald-800 shadow-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Reklamsız ve güvenli
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-sky-800 shadow-xs">
                <BookOpen className="h-3.5 w-3.5 text-sky-600" />
                MEB müfredatına uyumlu
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-3 py-1.5 text-amber-800 shadow-xs">
                <Cpu className="h-3.5 w-3.5 text-amber-600" />
                Donanımsız sanal lab
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Parents */}
            <div className="flex flex-col justify-between rounded-2xl border border-sky-200/90 bg-gradient-to-br from-sky-50/90 via-white to-sky-50/30 p-6 sm:p-7 shadow-sm">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-3">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm shadow-sky-600/20">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-[#0f2942]">
                        Veliler için
                      </h3>
                      <p className="text-xs font-semibold text-sky-700">
                        Evde güvenli ve ölçülebilir öğrenme
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-sky-200 bg-white px-3 py-1 text-[11px] font-bold text-sky-800 shadow-xs">
                    PDF Gelişim Karnesi
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                  Çocuğunuzun ekran süresini oyunla öğrenmeye dönüştüren, yaşına
                  uygun ve takip edilebilir bir çalışma ortamı.
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  {[
                    "4–6 yaş için okuma-yazma gerektirmeyen Türkçe sesli yönlendirme",
                    "Reklamsız, dikkat dağıtmayan ve yaş kademesine göre ayrılmış içerik",
                    "Tamamlanan görevleri gösteren yazdırılabilir PDF gelişim karnesi",
                    "Tablet, telefon ve bilgisayarda kurulumsuz erişim",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-5 border-t border-sky-100 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/okul-oncesi"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-sky-700"
                >
                  Kademeleri incele
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs font-semibold text-slate-500">
                  4–18 yaş tüm seviyeler
                </span>
              </div>
            </div>

            {/* Teachers & Schools */}
            <div className="flex flex-col justify-between rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/90 via-white to-amber-50/30 p-6 sm:p-7 shadow-sm">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-3">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm shadow-amber-500/20">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-[#0f2942]">
                        Öğretmenler ve okullar için
                      </h3>
                      <p className="text-xs font-semibold text-amber-700">
                        Hazır müfredat ve sınıf yönetimi
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-amber-200 bg-white px-3 py-1 text-[11px] font-bold text-amber-800 shadow-xs">
                    Sınıf &amp; Puan Paneli
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                  Ders içi uygulama, sınıf yönetimi ve haftalık ödev takibi için
                  hazır müfredat ve sanal laboratuvar altyapısı.
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  {[
                    "Türkiye Yüzyılı Maarif Modeli ve MEB yıllık akışına uyumlu haftalık plan",
                    "Sınıf ve öğrenci hesaplarını tek ekrandan yönetme ve puan takibi",
                    "Yazdırılabilir ekransız etkinlik kartları ve konu anlatım videoları",
                    "Fiziksel donanım olmadan da kullanılabilen devre ve sensör simülatörü",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-5 border-t border-amber-100 flex flex-wrap items-center gap-3">
                <Link
                  href="/ogretmen-paneli"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-amber-600"
                >
                  Öğretmen paneline git
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/studyo"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-900 transition hover:bg-amber-50"
                >
                  <Cpu className="h-4 w-4 text-amber-600" />
                  Devre &amp; Blok Stüdyosu
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Leaderboard */}
      <section className="py-14 sm:py-16 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                Canlı Sıralama
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0f2942]">
                Haftalık Kodlama Ligi
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Öğrenciler her hafta açılan görevlerde doğruluk ve hız üzerinden
              puan kazanır.
            </p>
          </div>
          <WeeklyLeaderboard week={1} showCta />
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="sss"
        className="scroll-mt-20 border-t border-sky-100/80 bg-sky-50/35 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Sıkça Sorulan Sorular
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f2942]">
              Merak edilenler
            </h2>
          </div>

          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-xs">
            {faqs.map((item) => (
              <details key={item.q} className="group p-5 sm:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm sm:text-base font-semibold text-[#0f2942] [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#0f2942] via-[#173b66] to-indigo-900 px-6 py-9 sm:px-10 sm:py-11 text-white shadow-lg shadow-sky-900/15">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-200">
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  <span>Okul Öncesi · İlkokul · Ortaokul · Lise</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                  Sınıfınız veya çocuğunuz için bugün başlayın
                </h2>
                <p className="text-sm text-sky-100/90 leading-relaxed">
                  Yaşa uygun parkuru inceleyin ya da öğretmen ve öğrenci hesabınızla
                  giriş yaparak ilerlemenizi kayıt altına alın.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/ogretmen-paneli"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Öğretmen &amp; Öğrenci Paneli
                </Link>
                <Link
                  href="/haftalik-plan"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition hover:from-orange-400 hover:to-amber-400"
                >
                  Haftalık Lige Göz At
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
