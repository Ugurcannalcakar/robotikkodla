import Link from "next/link";
import { Cpu, GraduationCap, Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-sm transition-transform group-hover:scale-105">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              robotikkodla<span className="text-indigo-600">.com</span>
            </span>
            <p className="text-[11px] font-medium text-slate-500 leading-none">
              K–12 Robotik & Kodlama Platformu
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/okul-oncesi" className="hover:text-amber-600 transition-colors">
            Okul Öncesi (4–6)
          </Link>
          <Link href="/ilkokul" className="hover:text-emerald-600 transition-colors">
            İlkokul (7–10)
          </Link>
          <Link href="/ortaokul" className="hover:text-indigo-600 transition-colors">
            Ortaokul (10–14)
          </Link>
          <Link href="/lise" className="hover:text-purple-600 transition-colors">
            Lise (14–18)
          </Link>
          <Link href="/ogretmen-paneli" className="hover:text-slate-900 transition-colors flex items-center gap-1">
            <GraduationCap className="h-4 w-4" />
            Öğretmen Paneli
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/studyo"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            Kodlama Stüdyosu
          </Link>
        </div>
      </div>
    </header>
  );
}
