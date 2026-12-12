import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  GraduationCap,
  Puzzle,
  Sparkles,
  Trophy,
  Usb,
} from "lucide-react";

const tiers = [
  {
    id: "okul-oncesi",
    href: "/okul-oncesi",
    age: "4–6 Yaş",
    title: "Okul Öncesi",
    subtitle: "Okuma-Yazma Gerektirmeyen Algoritma",
    description:
      "Türkçe sesli yönlendirme, büyük dokunmatik yön-ok butonları ve örüntü bulmacalarıyla erken yaşta algoritmik düşünme.",
    features: ["Sesli Yön-Ok Labirenti", "2x Tekrar Döngü Oyunları", "Veli Gelişim Karnesi (PDF)"],
    badge: "Sesli & Dokunmatik",
    color: "from-amber-500 to-orange-500",
    bgLight: "bg-amber-50 border-amber-200 hover:border-amber-400",
    textAccent: "text-amber-700",
    icon: Puzzle,
  },
  {
    id: "ilkokul",
    href: "/ilkokul",
    age: "7–10 Yaş",
    title: "İlkokul",
    subtitle: "Hikayeleştirilmiş Blok Kodlama",
    description:
      "Renkli sürükle-bırak bloklarla robot karakterleri yönetme, temel koşul (Eğer-İse) ve sensör mantığını keşfetme.",
    features: ["Görsel Blok Görevleri", "Temel LED & Buzzer Mantığı", "Oyunlaştırılmış Rozetler"],
    badge: "Görsel Bloklar",
    color: "from-emerald-500 to-teal-500",
    bgLight: "bg-emerald-50 border-emerald-200 hover:border-emerald-400",
    textAccent: "text-emerald-700",
    icon: Bot,
  },
  {
    id: "ortaokul",
    href: "/ortaokul",
    age: "10–14 Yaş",
    title: "Ortaokul",
    subtitle: "Bloktan Koda & Sanal Devre",
    description:
      "Google Blockly ile blok kodlarken yan panelde canlı C++/Python kodunu gör, sanal devre simülatöründe test et.",
    features: ["Blockly + Canlı Kod Önizleme", "Tarayıcı Devre Simülatörü", "Arduino / ESP32 Başlangıç"],
    badge: "Blok + Simülatör",
    color: "from-indigo-500 to-blue-600",
    bgLight: "bg-indigo-50 border-indigo-200 hover:border-indigo-400",
    textAccent: "text-indigo-700",
    icon: Blocks,
  },
  {
    id: "lise",
    href: "/lise",
    age: "14–18 Yaş",
    title: "Lise",
    subtitle: "C++ / MicroPython & Yarışma",
    description:
      "VS Code tabanlı Monaco editör, Web Serial ile doğrudan karta kod yükleme ve TEKNOFEST / TÜBİTAK proje şablonları.",
    features: ["Arduino C++ & MicroPython IDE", "Web Serial Doğrudan Yükleme", "TEKNOFEST & TÜBİTAK Kampı"],
    badge: "Pro IDE & Yarışma",
    color: "from-purple-600 to-fuchsia-600",
    bgLight: "bg-purple-50 border-purple-200 hover:border-purple-400",
    textAccent: "text-purple-700",
    icon: Code2,
  },
];

export default function HomePage() {
  const activeTiers = tiers.filter((t) => t.id === "okul-oncesi" || t.id === "ilkokul");
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Türkiye Yüzyılı Maarif Modeli ile Uyumlu K–12 Robotik Platformu
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Türkiye&apos;nin{" "}
            <span className="bg-gradient-to-r from-orange-500 via-rose-500 to-indigo-600 bg-clip-text text-transparent">
              ROBOTİK KODLA
            </span>{" "}
            Platformu
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Bilgisayara hiçbir program veya sürücü kurmadan; tarayıcı üzerinden{" "}
            <strong>blok kodlama</strong>, <strong>Arduino C++</strong>,{" "}
            <strong>MicroPython</strong> ve <strong>canlı devre simülasyonu</strong> ile
            geleceğin mühendislerini yetiştirin.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/okul-oncesi"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-base font-semibold text-white shadow-md hover:bg-amber-600 transition-all"
            >
              <Puzzle className="h-5 w-5" />
              Okul Öncesi (4–6 Yaş)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ilkokul"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-semibold text-white shadow-md hover:bg-emerald-700 transition-all"
            >
              <Bot className="h-5 w-5" />
              İlkokul (7–10 Yaş)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ogretmen-paneli"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 transition-all"
            >
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              Öğretmen & Öğrenci Girişi
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Tier K-12 Selector */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Yaş Grubuna Göre K–12 Eğitim Yolculuğu
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Her kademe, öğrencinin bilişsel gelişimine uygun arayüz ve araçlarla özel olarak tasarlandı.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-w-4xl mx-auto">
            {activeTiers.map((tier) => {
              const Icon = tier.icon;
              return (
                <Link
                  key={tier.id}
                  href={tier.href}
                  className={`group flex flex-col justify-between rounded-2xl border p-6 transition-all hover:-translate-y-1 hover:shadow-lg ${tier.bgLight}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tier.color} text-white shadow-sm`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span
                        className={`rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm ${tier.textAccent}`}
                      >
                        {tier.age}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900">{tier.title}</h3>
                    <p className={`text-xs font-semibold mt-0.5 ${tier.textAccent}`}>
                      {tier.subtitle}
                    </p>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                      {tier.description}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs font-medium text-slate-700">
                          <CheckCircle2 className={`h-4 w-4 shrink-0 ${tier.textAccent}`} />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={`mt-6 flex items-center gap-1 text-sm font-bold ${tier.textAccent}`}>
                    Müfredatı İncele
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Key Advantages */}
      <section className="py-16 bg-slate-50 border-t border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600 mb-4">
                <Puzzle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Okul Öncesi (225 Bölüm)</h3>
              <p className="mt-2 text-sm text-slate-600">
                Okuma-yazma gerektirmeyen sesli labirent, örüntü, sıralama, ayırma, hafıza ve robot parçaları oyunları.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 mb-4">
                <Bot className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">İlkokul (300 Görev)</h3>
              <p className="mt-2 text-sm text-slate-600">
                Blok kodlama, döngü matematiği, eğer-ise mantığı, ikili kod (0/1), koordinat avı ve piksel kodlama.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 border border-slate-200 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 mb-4">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Öğretmen & Öğrenci Paneli</h3>
              <p className="mt-2 text-sm text-slate-600">
                Öğrencilere kullanıcı adı ve şifre verin, sınıf bazlı takip ve dönem sonu yazdırılabilir gelişim karneleri oluşturun.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
