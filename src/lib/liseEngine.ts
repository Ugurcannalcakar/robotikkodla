// Deterministic 35-Week Lise Engineering Engine (7 Categories, Zero-Repeat Procedural + Large Banks)

export const LISE_TOTAL_WEEKS = 35;

export type LiseTab = "algo" | "ai" | "ctf" | "system" | "data" | "web" | "git";
export type LevelTier = 1 | 2 | 3;

export interface LiseQuestion {
  id: string;
  week: number;
  tier: LevelTier;
  tag: string;
  title: string;
  lesson: string;
  code?: string[];
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface LiseDataMission {
  id: string;
  week: number;
  tier: LevelTier;
  title: string;
  labels: string[];
  values: number[];
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

export function getLiseTier(week: number): { tier: LevelTier; label: string; badge: string } {
  if (week <= 12) return { tier: 1, label: "Seviye 1 • Sıfırdan Başla", badge: "bg-emerald-100 text-emerald-800 border-emerald-200" };
  if (week <= 24) return { tier: 2, label: "Seviye 2 • Geliştir (Orta)", badge: "bg-amber-100 text-amber-800 border-amber-200" };
  return { tier: 3, label: "Seviye 3 • TEKNOFEST & AI", badge: "bg-indigo-100 text-indigo-800 border-indigo-200" };
}

function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng: () => number, min: number, max: number) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function shuffle<T>(rng: () => number, arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function numOpts(rng: () => number, ans: number, spread = 8): string[] {
  const s = new Set<number>([ans]);
  while (s.size < 4) {
    const cand = ans + randInt(rng, 1, spread) * (rng() < 0.5 ? -1 : 1);
    if (cand >= 0) s.add(cand);
  }
  return shuffle(rng, Array.from(s)).map(String);
}

// 1. PROCEDURAL ALGO (12 Tier-1, 8 Tier-2, 8 Tier-3 procedural variants — seedOffset aware!)
function genAlgo(rng: () => number, week: number, tier: LevelTier, seedOffset = 0): LiseQuestion {
  const id = seedOffset > 0 ? `la-${week}-${seedOffset}` : `la-${week}`;
  if (tier === 1) {
    const variant = (week - 1 + seedOffset) % 12;
    if (variant === 0) {
      const a = randInt(rng, 4, 25);
      const b = randInt(rng, 3, 18);
      return {
        id, week, tier, tag: "Python Giriş", title: `Değişken & Toplam`,
        lesson: "`print()` komutu değişkenin en son değerini ekrana yazar.",
        code: [`puan = ${a}`, `puan = puan + ${b}`, `print(puan)`],
        prompt: "Ekranda hangi sayı görünür?",
        options: numOpts(rng, a + b, 6), answer: String(a + b),
        explain: `${a} + ${b} = ${a + b}.`,
      };
    }
    if (variant === 1) {
      const notu = randInt(rng, 30, 95);
      const esik = randInt(rng, 45, 65);
      const pass = notu >= esik;
      return {
        id, week, tier, tag: "Koşul (if)", title: `Geçti / Kaldı`,
        lesson: "`if` şartı doğruysa ilk blok, yanlışsa `else` bloğu çalışır.",
        code: [`notu = ${notu}`, `if notu >= ${esik}:`, `    print('Geçti')`, `else:`, `    print('Kaldı')`],
        prompt: "Ekran çıktısı nedir?",
        options: shuffle(rng, ["Geçti", "Kaldı", String(notu), "Hata"]),
        answer: pass ? "Geçti" : "Kaldı",
        explain: `${notu} >= ${esik} ${pass ? "doğru" : "yanlış"} → '${pass ? "Geçti" : "Kaldı"}'.`,
      };
    }
    if (variant === 2) {
      const mult = randInt(rng, 2, 5);
      const x = randInt(rng, 3, 12);
      return {
        id, week, tier, tag: "Operatör", title: `Çarpma & Öncelik`,
        lesson: "Python'da çarpma (`*`) toplamadan (`+`) önce yapılır.",
        code: [`x = ${x}`, `sonuc = x * ${mult} + 1`, `print(sonuc)`],
        prompt: "Ekrana ne yazılır?",
        options: numOpts(rng, x * mult + 1, 5), answer: String(x * mult + 1),
        explain: `${x} × ${mult} + 1 = ${x * mult + 1}.`,
      };
    }
    if (variant === 3) {
      const words = ["ROBOT", "KODLA", "VERI", "DEVRE", "PYTHON", "SENSOR", "YAPAY", "ALGORITMA", "DRONE", "SERVO"];
      const w = words[randInt(rng, 0, words.length - 1)];
      return {
        id, week, tier, tag: "String", title: `Metin Uzunluğu`,
        lesson: "`len(metin)` bir metindeki toplam karakter sayısını verir.",
        code: [`kelime = '${w}'`, `print(len(kelime))`],
        prompt: "Ekranda hangi sayı yazar?",
        options: numOpts(rng, w.length, 3), answer: String(w.length),
        explain: `'${w}' kelimesi ${w.length} harflidir.`,
      };
    }
    if (variant === 4) {
      const a = randInt(rng, 15, 39);
      const b = randInt(rng, 3, 6);
      const q = Math.floor(a / b);
      return {
        id, week, tier, tag: "Tam Bölme", title: `Tam Sayı Bölme (//)`,
        lesson: "`//` operatörü bölme işleminin sadece tam kısmını verir.",
        code: [`print(${a} // ${b})`],
        prompt: "Ekrana hangi sayı yazılır?",
        options: numOpts(rng, q, 4), answer: String(q),
        explain: `${a} // ${b} = ${q}.`,
      };
    }
    if (variant === 5) {
      const base = randInt(rng, 2, 4);
      const exp = randInt(rng, 2, 4);
      const ans = Math.pow(base, exp);
      return {
        id, week, tier, tag: "Üs Alma", title: `Üs Operatörü (**)`,
        lesson: "Python'da `a ** b` ifadesi a üzeri b hesaplar.",
        code: [`print(${base} ** ${exp})`],
        prompt: "Çıktı kaç olur?",
        options: numOpts(rng, ans, 6), answer: String(ans),
        explain: `${base}^${exp} = ${ans}.`,
      };
    }
    if (variant === 6) {
      const arr = [randInt(rng, 3, 9), randInt(rng, 10, 19), randInt(rng, 20, 29), randInt(rng, 30, 39)];
      const idx = randInt(rng, 0, 3);
      return {
        id, week, tier, tag: "Liste İndeks", title: `Listeden Eleman Seçme`,
        lesson: "Python listelerinde indeksler her zaman 0'dan başlar.",
        code: [`sayilar = [${arr.join(", ")}]`, `print(sayilar[${idx}])`],
        prompt: "Ekrana hangi sayı yazılır?",
        options: shuffle(rng, arr.map(String)), answer: String(arr[idx]),
        explain: `${idx}. indeksteki eleman ${arr[idx]}'dir.`,
      };
    }
    if (variant === 7) {
      const a = randInt(rng, 2, 8);
      const b = randInt(rng, 9, 16);
      return {
        id, week, tier, tag: "Takas (Swap)", title: `Değişken Değiş Tokuşu`,
        lesson: "Python'da `a, b = b, a` tek satırda iki değişkenin değerini takas eder.",
        code: [`a = ${a}`, `b = ${b}`, `a, b = b, a`, `print(a)`],
        prompt: "Son satırda `a` kaç yazdırılır?",
        options: numOpts(rng, b, 5), answer: String(b),
        explain: "Takas sonrası a değişkeni b'nin eski değerini alır.",
      };
    }
    if (variant === 8) {
      const n = randInt(rng, 3, 6);
      return {
        id, week, tier, tag: "For Döngüsü", title: `range() Tekrar Sayısı`,
        lesson: "`range(n)` 0'dan n-1'e kadar toplam n adet sayı üretir.",
        code: [`sayac = 0`, `for i in range(${n}):`, `    sayac += 2`, `print(sayac)`],
        prompt: "`sayac` son değeri nedir?",
        options: numOpts(rng, n * 2, 4), answer: String(n * 2),
        explain: `Döngü ${n} kez döner ve her turda +2 eklenir: ${n * 2}.`,
      };
    }
    if (variant === 9) {
      const x = randInt(rng, 4, 11);
      return {
        id, week, tier, tag: "Fonksiyon", title: `def & return`,
        lesson: "`def` ile tanımlanan fonksiyon `return` ile çağrıldığı yere sonuç döndürür.",
        code: [`def iki_kati(n):`, `    return n * 2`, `print(iki_kati(${x}))`],
        prompt: "Fonksiyon hangi değeri yazdırır?",
        options: numOpts(rng, x * 2, 5), answer: String(x * 2),
        explain: `iki_kati(${x}) = ${x * 2}.`,
      };
    }
    if (variant === 10) {
      const items = [randInt(rng, 2, 6), randInt(rng, 3, 7), randInt(rng, 4, 8)];
      const sum = items[0] + items[1] + items[2];
      return {
        id, week, tier, tag: "Liste Toplamı", title: `sum() Fonksiyonu`,
        lesson: "`sum(liste)` bir sayı listesindeki tüm elemanları toplar.",
        code: [`notlar = [${items.join(", ")}]`, `print(sum(notlar))`],
        prompt: "Ekrana ne yazılır?",
        options: numOpts(rng, sum, 5), answer: String(sum),
        explain: `${items.join(" + ")} = ${sum}.`,
      };
    }
    const sliceWords = ["PYTHON", "ROBOTIK", "ARDUINO", "YAZILIM", "SENSORE", "KODLAMA"];
    const w = sliceWords[randInt(rng, 0, sliceWords.length - 1)];
    const cut = randInt(rng, 2, 4);
    const ans = w.slice(0, cut);
    const optSet = Array.from(new Set([ans, w.slice(cut), w, w.slice(1, cut + 1), w.slice(0, cut + 1)])).slice(0, 4);
    return {
      id, week, tier, tag: "Dilimleme", title: `String Slicing`,
      lesson: "`metin[:k]` ifadesi metnin ilk k karakterini alır.",
      code: [`s = '${w}'`, `print(s[:${cut}])`],
      prompt: "Ekran çıktısı nedir?",
      options: shuffle(rng, optSet),
      answer: ans,
      explain: `İlk ${cut} karakter: '${ans}'.`,
    };
  }

  if (tier === 2) {
    const variant = (week - 1 + seedOffset) % 8;
    if (variant === 0) {
      const nums = [randInt(rng, 2, 9), randInt(rng, 10, 35), randInt(rng, 5, 22), randInt(rng, 12, 48)];
      const mx = Math.max(...nums);
      return {
        id, week, tier, tag: "Liste", title: `En Büyük Eleman`,
        lesson: "`max()` listedeki en büyük sayıyı döndürür.",
        code: [`liste = [${nums.join(", ")}]`, `print(max(liste))`],
        prompt: "Ekran çıktısı nedir?",
        options: shuffle(rng, nums.map(String)), answer: String(mx),
        explain: `Listedeki en büyük değer ${mx}.`,
      };
    }
    if (variant === 1) {
      const p = randInt(rng, 6, 14);
      const size = Math.pow(2, p);
      return {
        id, week, tier, tag: "Binary Search", title: `İkili Arama Adımı`,
        lesson: "Sıralı listede ikili arama en fazla log₂(N) adım sürer.",
        prompt: `${size.toLocaleString("tr-TR")} elemanlı sıralı dizide hedef en fazla kaç adımda bulunur?`,
        options: numOpts(rng, p, 4), answer: String(p),
        explain: `log₂(${size}) = ${p} adım.`,
      };
    }
    if (variant === 2) {
      const a = randInt(rng, 17, 79);
      const b = randInt(rng, 5, 9);
      return {
        id, week, tier, tag: "Mod (%)", title: `Kalan Hesabı`,
        lesson: "`%` operatörü bölme işleminden kalanı verir.",
        code: [`print(${a} % ${b})`],
        prompt: "Çıktı kaçtır?",
        options: numOpts(rng, a % b, 3), answer: String(a % b),
        explain: `${a} mod ${b} = ${a % b}.`,
      };
    }
    if (variant === 3) {
      const n = randInt(rng, 4, 8);
      const sum = (n * (n + 1)) / 2;
      return {
        id, week, tier, tag: "Döngü", title: `Toplam Döngüsü`,
        lesson: "1'den n'e kadar toplam formülü: n·(n+1)/2.",
        code: [`toplam = 0`, `for i in range(1, ${n + 1}):`, `    toplam += i`, `print(toplam)`],
        prompt: "Ekrana kaç yazılır?",
        options: numOpts(rng, sum, 6), answer: String(sum),
        explain: `1+2+...+${n} = ${sum}.`,
      };
    }
    if (variant === 4) {
      const a = randInt(rng, 2, 6);
      const b = randInt(rng, 3, 8);
      const c = randInt(rng, 4, 9);
      const ans = a * 2 + b * 2 + c * 2;
      return {
        id, week, tier, tag: "List Comprehension", title: `Liste Üreteci`,
        lesson: "`[x*2 for x in liste]` her elemanı 2 ile çarparak yeni liste oluşturur.",
        code: [`d = [${a}, ${b}, ${c}]`, `yeni = [x * 2 for x in d]`, `print(sum(yeni))`],
        prompt: "Ekran çıktısı nedir?",
        options: numOpts(rng, ans, 6), answer: String(ans),
        explain: `[${a * 2}, ${b * 2}, ${c * 2}] toplamı = ${ans}.`,
      };
    }
    if (variant === 5) {
      const x = randInt(rng, 10, 30);
      const y = randInt(rng, 5, 15);
      return {
        id, week, tier, tag: "Sözlük (dict)", title: `Anahtar-Değer Erişimi`,
        lesson: "Python sözlüklerinde değerlere anahtar adıyla ulaşılır.",
        code: [`skor = {'ali': ${x}, 'ece': ${y}}`, `skor['ece'] += 10`, `print(skor['ece'])`],
        prompt: "Ekrana ne yazılır?",
        options: numOpts(rng, y + 10, 5), answer: String(y + 10),
        explain: `${y} + 10 = ${y + 10}.`,
      };
    }
    if (variant === 6) {
      const raw = [randInt(rng, 1, 4), randInt(rng, 5, 8), randInt(rng, 1, 4), randInt(rng, 9, 12)];
      const uniq = new Set(raw).size;
      return {
        id, week, tier, tag: "Küme (set)", title: `Tekrarları Temizleme`,
        lesson: "`set(liste)` tekrar eden elemanları kaldırır.",
        code: [`veri = [${raw.join(", ")}]`, `print(len(set(veri)))`],
        prompt: "Ekrana kaç yazılır?",
        options: numOpts(rng, uniq, 2), answer: String(uniq),
        explain: `Benzersiz eleman sayısı: ${uniq}.`,
      };
    }
    const n = randInt(rng, 3, 5);
    let fact = 1;
    for (let k = 2; k <= n; k++) fact *= k;
    return {
      id, week, tier, tag: "Faktöriyel", title: `Çarpım Döngüsü (${n}!)`,
      lesson: "Faktöriyel 1'den n'e kadar sayıların çarpımıdır.",
      code: [`f = 1`, `for i in range(1, ${n + 1}): f *= i`, `print(f)`],
      prompt: "`f` değeri kaç olur?",
      options: numOpts(rng, fact, 8), answer: String(fact),
      explain: `${n}! = ${fact}.`,
    };
  }

  // Tier 3 (8 distinct advanced procedural variants)
  const variant = (week - 1 + seedOffset) % 8;
  if (variant === 0) {
    const fibs = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34];
    const n = randInt(rng, 5, 8);
    return {
      id, week, tier, tag: "Recursion", title: `Fibonacci(${n})`,
      lesson: "Özyinelemeli `fib(n)` önceki iki terimin toplamıdır.",
      code: [`def fib(n):`, `    return n if n<=1 else fib(n-1)+fib(n-2)`, `print(fib(${n}))`],
      prompt: `fib(${n}) kaç döndürür?`,
      options: numOpts(rng, fibs[n], 5), answer: String(fibs[n]),
      explain: `Fibonacci(${n}) = ${fibs[n]}.`,
    };
  }
  if (variant === 1) {
    const d1 = randInt(rng, 1, 7);
    const unique = randInt(rng, 8, 14);
    const d2 = randInt(rng, 15, 22);
    return {
      id, week, tier, tag: "Bitwise XOR", title: `Tek Elemanı Bul`,
      lesson: "`a ^ a = 0` ve `0 ^ b = b` olduğundan çiftler birbirini götürür.",
      code: [`arr = [${d1}, ${unique}, ${d2}, ${d1}, ${d2}]`, `ans = 0`, `for x in arr: ans ^= x`],
      prompt: "`ans` değeri nedir?",
      options: shuffle(rng, [String(unique), String(d1), String(d2), "0"]), answer: String(unique),
      explain: `Çift olan ${d1} ve ${d2} sıfırlanır; geriye ${unique} kalır.`,
    };
  }
  if (variant === 2) {
    const a = randInt(rng, 3, 12);
    const shift = randInt(rng, 1, 3);
    const ans = a << shift;
    return {
      id, week, tier, tag: "Bit Kaydırma", title: `Sola Kaydırma (<<)`,
      lesson: "`a << k` işlemi sayıyı 2^k ile çarpar.",
      code: [`print(${a} << ${shift})`],
      prompt: "Ekrana hangi sayı yazılır?",
      options: numOpts(rng, ans, 8), answer: String(ans),
      explain: `${a} × 2^${shift} = ${ans}.`,
    };
  }
  if (variant === 3) {
    const n = randInt(rng, 4, 11);
    const k = randInt(rng, 2, 5);
    const add = randInt(rng, 1, 4);
    const ans = n * k + add;
    return {
      id, week, tier, tag: "Lambda", title: `Anonim Fonksiyon`,
      lesson: "`lambda x: ...` tek satırlık hızlı fonksiyon tanımlar.",
      code: [`f = lambda x: x * ${k} + ${add}`, `print(f(${n}))`],
      prompt: "Çıktı kaçtır?",
      options: numOpts(rng, ans, 6), answer: String(ans),
      explain: `${n} × ${k} + ${add} = ${ans}.`,
    };
  }
  if (variant === 4) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 3, 7);
    const ans = a * b;
    return {
      id, week, tier, tag: "2D Matris", title: `Matris Eleman Sayısı`,
      lesson: "m satır × n sütunluk bir matriste m·n hücre vardır.",
      code: [`mat = [[0]*${b} for _ in range(${a})]`, `print(len(mat) * len(mat[0]))`],
      prompt: "Toplam kaç hücre vardır?",
      options: numOpts(rng, ans, 5), answer: String(ans),
      explain: `${a} satır × ${b} sütun = ${ans}.`,
    };
  }
  if (variant === 5) {
    const nums = [randInt(rng, 2, 6), randInt(rng, 7, 11), randInt(rng, 12, 16), randInt(rng, 17, 21)];
    const k = randInt(rng, 1, 3);
    const ans = nums[nums.length - k];
    return {
      id, week, tier, tag: "Negatif İndeks", title: `Sondan Erişim`,
      lesson: "Python'da negatif indeks `-1` son elemanı, `-2` sondan ikinciyi verir.",
      code: [`veri = [${nums.join(", ")}]`, `print(veri[-${k}])`],
      prompt: "Ekrana hangi sayı yazılır?",
      options: shuffle(rng, nums.map(String)), answer: String(ans),
      explain: `Sondan ${k}. eleman ${ans} değeridir.`,
    };
  }
  if (variant === 6) {
    const a = randInt(rng, 5, 14);
    const b = randInt(rng, 3, 12);
    const ans = a & b;
    return {
      id, week, tier, tag: "Bitwise AND", title: `Bit Düzeyinde VE (&)`,
      lesson: "`&` operatörü iki sayının ikili gösteriminde her iki biti de 1 olan yerleri korur.",
      code: [`print(${a} & ${b})  # ${a.toString(2)} & ${b.toString(2)}`],
      prompt: "Sonuç onluk tabanda kaç olur?",
      options: numOpts(rng, ans, 5), answer: String(ans),
      explain: `${a} (${a.toString(2)}) & ${b} (${b.toString(2)}) = ${ans}.`,
    };
  }
  const cases = [
    { code: ["for (int i=0; i<n; i++)", "  for (int j=1; j<n; j*=2)", "    // O(1)"], ans: "O(n log n)", why: "Dış n, iç log n kez çalışır." },
    { code: ["for (int i=0; i<n; i++)", "  for (int j=0; j<n; j++)", "    // O(1)"], ans: "O(n²)", why: "İki tam iç içe döngü n×n = O(n²)." },
    { code: ["for (int i=1; i<n; i*=2)", "  // O(1)"], ans: "O(log n)", why: "Her turda i iki katına çıkar." },
    { code: ["for (int i=0; i<n; i++)", "  sum += arr[i];"], ans: "O(n)", why: "Dizi tek geçişte taranır → O(n)." },
    { code: ["return arr[0] + arr[n-1];"], ans: "O(1)", why: "Girdi boyutundan bağımsız sabit süre → O(1)." },
  ];
  const cc = cases[(week + seedOffset) % cases.length];
  return {
    id, week, tier, tag: "Big-O", title: `Zaman Karmaşıklığı`,
    lesson: "Algoritmaların büyüme hızını Big-O notasyonuyla ölçeriz.",
    code: cc.code, prompt: "Bu kodun zaman karmaşıklığı nedir?",
    options: shuffle(rng, Array.from(new Set([cc.ans, "O(log n)", "O(n)", "O(n log n)", "O(n²)"])).slice(0, 4)),
    answer: cc.ans, explain: cc.why,
  };
}

// 2. PROCEDURAL CTF (Unique Caesar / Hex / Security scenarios per week)
const CAESAR_WORDS = ["KOD", "BOT", "DATA", "WEB", "AI", "CPU", "LED", "RAM", "GIT", "API", "SQL", "PWM"];
function caesarShift(word: string, shift: number) {
  return word.split("").map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65)).join("");
}

function genCtf(rng: () => number, week: number, tier: LevelTier, seedOffset = 0): LiseQuestion {
  const id = `lc-${week}-${seedOffset}`;
  if (tier === 1) {
    const scenarios = [
      { tag: "Siber Hijyen", title: "Güçlü Şifre", lesson: "Tahmin edilmesi zor şifreler farklı karakter türlerini bir arada kullanır.", prompt: "Hangisi en güvenli şifredir?", options: ["12345678", "ali2010", "qwe123", `Rk!${week}#pQ${week + 2}$`], answer: `Rk!${week}#pQ${week + 2}$`, explain: "Büyük/küçük harf, rakam ve sembol kombinasyonu güvenlidir." },
      { tag: "Oltalama", title: "Sahte Link Tespiti", lesson: "Güvenli bir girişten önce adres çubuğundaki alan adını dikkatle kontrol et.", prompt: "Hangisi sahte (phishing) banka adresi olabilir?", options: ["https://resmibanka.com.tr", "http://resm1-banka-giris.xyz", "https://mobil.resmibanka.com.tr", "https://www.turkiye.gov.tr"], answer: "http://resm1-banka-giris.xyz", explain: "Garip uzantı (.xyz) ve harf oyunları (1 yerine i) oltalama belirtisidir." },
      { tag: "HTTPS", title: "Güvenli Bağlantı", lesson: "Web protokolleri verinin ağ üzerinde nasıl taşındığını belirler.", prompt: "Tarayıcı adres çubuğundaki kilit / `https://` ne anlama gelir?", options: ["Bağlantı şifrelidir", "Site daha hızlıdır", "Reklam yoktur", "Virüs taraması kapalıdır"], answer: "Bağlantı şifrelidir", explain: "TLS/SSL şifrelemesi araya girmeyi önler." },
      { tag: "2FA", title: "İki Adımlı Doğrulama", lesson: "Tek bir parola yerine ek bir doğrulama katmanı güvenliği ciddi ölçüde artırır.", prompt: "Hesap güvenliğini en çok artıran ek ayar hangisidir?", options: ["2FA (İki Adımlı Doğrulama)", "Kolay şifre", "Ekran parlaklığı", "Yazı tipi"], answer: "2FA (İki Adımlı Doğrulama)", explain: "Telefon/uygulama onayı ikinci güvenlik duvarıdır." },
      { tag: "Sosyal Mühendislik", title: "Acil Şifre İsteği", lesson: "Hiçbir gerçek yönetici veya banka senden e-posta/SMS ile şifreni istemez.", prompt: "'Hesabın 1 saat içinde silinecek, hemen şifreni yaz' mesajı nedir?", options: ["Sosyal mühendislik saldırısı", "Resmi güncelleme", "Sistem hızlandırma", "Donanım uyarısı"], answer: "Sosyal mühendislik saldırısı", explain: "Panik yaratarak bilgi çalmaya çalışan klasik oltalama taktiğidir." },
      { tag: "Wi-Fi", title: "Halka Açık Ağlar", lesson: "Şifresiz ortak Wi-Fi ağlarında trafik kolayca dinlenebilir.", prompt: "Kafe gibi ortak Wi-Fi ağında hangisini yapmak risklidir?", options: ["Bankacılık şifresi girmek", "Hava durumuna bakmak", "Haber okumak", "Harita açmak"], answer: "Bankacılık şifresi girmek", explain: "Hassas işlemler için mobil veri veya güvenli VPN tercih edilmelidir." },
      { tag: "Güncelleme", title: "Güvenlik Yaması", lesson: "Yazılım güncellemeleri keşfedilen güvenlik açıklarını kapatır.", prompt: "İşletim sistemi güncellemelerini yapmanın en önemli nedeni nedir?", options: ["Güvenlik açıklarını kapatmak", "Depolamayı doldurmak", "İnterneti yavaşlatmak", "Sadece duvar kağıdını değiştirmek"], answer: "Güvenlik açıklarını kapatmak", explain: "Güncel olmayan sistemler bilinen açıklara karşı savunmasızdır." },
      { tag: "Zararlı Yazılım", title: "Fidye Yazılımı (Ransomware)", lesson: "Bazı zararlı yazılımlar dosyaları şifreleyerek erişimi engeller.", prompt: "Bilgisayardaki dosyaları şifreleyip para isteyen zararlı yazılım türü?", options: ["Ransomware (Fidye yazılımı)", "Antivirüs", "Derleyici", "Tarayıcı eklentisi"], answer: "Ransomware (Fidye yazılımı)", explain: "Düzenli çevrimdışı yedek almak en güçlü savunmadır." },
      { tag: "Yedekleme", title: "3-2-1 Kuralı", lesson: "Önemli proje dosyaları tek bir diskte tutulmamalıdır.", prompt: "Veri kaybına karşı en güvenli alışkanlık hangisidir?", options: ["Düzenli yedek almak", "Tüm dosyaları Masaüstünde tutmak", "Şifreyi ekrana yapıştırmak", "Antivirüsü kapatmak"], answer: "Düzenli yedek almak", explain: "Bulut + harici disk yedeği veri kaybını önler." },
      { tag: "İzinler", title: "Uygulama İzinleri", lesson: "Bir uygulama yalnızca görevi için gereken izinleri istemelidir.", prompt: "Basit bir el feneri uygulamasının rehber ve SMS izni istemesi neyi gösterir?", options: ["Şüpheli / gereksiz veri toplama", "Daha parlak ışık", "Pil tasarrufu", "Normal çalışma"], answer: "Şüpheli / gereksiz veri toplama", explain: "En az yetki (Least Privilege) ilkesine aykırıdır." },
      { tag: "USB Güvenliği", title: "Bilinmeyen USB Bellek", lesson: "Yerde bulunan veya kaynağı belirsiz USB bellekler zararlı kod taşıyabilir.", prompt: "Okul bahçesinde bulduğun bilinmeyen bir USB belleği ne yapmalısın?", options: ["Kendi bilgisayarına takmamalı, görevliye teslim etmelisin", "Hemen takıp içindeki .exe dosyasını açmalısın", "Tüm sınıfta paylaşmalısın", "İçine şifrelerini kopyalamalısın"], answer: "Kendi bilgisayarına takmamalı, görevliye teslim etmelisin", explain: "USB Drop saldırıları fiziksel güvenlik testlerinde sıkça kullanılır." },
      { tag: "Parola Yönetimi", title: "Aynı Şifre Riski", lesson: "Her sitede aynı şifreyi kullanmak tek bir sızıntıda tüm hesapları riske atar.", prompt: "Neden her hesap için farklı şifre kullanmalıyız?", options: ["Bir site hacklenirse diğer hesaplar korunur", "Hatırlaması daha uzun sürer", "İnternet hızlanır", "Ekran daha net olur"], answer: "Bir site hacklenirse diğer hesaplar korunur", explain: "Credential Stuffing saldırılarına karşı en etkili yöntem benzersiz şifrelerdir." },
    ];
    const s = scenarios[(week - 1 + seedOffset) % scenarios.length];
    return { id, week, tier, ...s, options: shuffle(rng, s.options) };
  }
  if (tier === 2) {
    const mode = (week + seedOffset) % 3;
    if (mode === 0) {
      const dec = randInt(rng, 18, 240);
      const hex = "0x" + dec.toString(16).toUpperCase();
      return {
        id, week, tier, tag: "Encoding", title: `${week}. Hafta • Hex → Decimal`,
        lesson: "Hexadecimal tabanında A=10, B=11, C=12, D=13, E=14, F=15.",
        prompt: `${hex} sayısının onluk (decimal) karşılığı kaçtır?`,
        options: numOpts(rng, dec, 12), answer: String(dec),
        explain: `${hex} = ${dec}.`,
      };
    }
    if (mode === 1) {
      const word = CAESAR_WORDS[randInt(rng, 0, CAESAR_WORDS.length - 1)];
      const shift = randInt(rng, 1, 4);
      const enc = caesarShift(word, shift);
      return {
        id, week, tier, tag: "Crypto", title: `${week}. Hafta • Sezar Şifresi (-${shift})`,
        lesson: `Her harfi İngiliz alfabesinde ${shift} adım geri kaydır.`,
        prompt: `\`${enc}\` metni ${shift} harf geri kaydırılırsa hangi kelime çıkar?`,
        options: shuffle(rng, [word, ...shuffle(rng, CAESAR_WORDS.filter((w) => w !== word)).slice(0, 3)]),
        answer: word, explain: `${enc} → ${word} (shift -${shift}).`,
      };
    }
    const dec = randInt(rng, 10, 62);
    const bin = dec.toString(2).padStart(6, "0");
    return {
      id, week, tier, tag: "Binary CTF", title: `${week}. Hafta • İkili Kod Çözme`,
      lesson: "İkili (binary) bit değerleri sağdan sola 1, 2, 4, 8, 16, 32 şeklindedir.",
      prompt: `\`0b${bin}\` ikili bayrağının onluk (decimal) karşılığı nedir?`,
      options: numOpts(rng, dec, 8), answer: String(dec),
      explain: `0b${bin} = ${dec}.`,
    };
  }
  const adv = [
    { tag: "SQLi", title: "SQL Injection", lesson: "Parametresiz sorgu kullanıcı girdisiyle bozulabilir.", prompt: "Giriş doğrulamasını kırmak için kullanılan SQL Injection girdisi?", options: ["admin@okul.tr", "' OR '1'='1", "https://site.com", "merhaba123"], answer: "' OR '1'='1", explain: "Koşul her zaman TRUE döner." },
    { tag: "XSS", title: "Cross-Site Scripting", lesson: "Filtrelenmeyen HTML/JS tarayıcıda çalışır.", prompt: "Basit bir XSS test girdisi hangisidir?", options: ["<script>alert(1)</script>", "SELECT * FROM users", "git status", "ping 1.1.1.1"], answer: "<script>alert(1)</script>", explain: "Input escape edilmezse JavaScript çalışır." },
    { tag: "Hashing", title: "Şifre Saklama", lesson: "Şifreler veritabanında düz metin değil hash olarak tutulur.", prompt: "Hangisi güvenli şifre hashleme algoritmasıdır?", options: ["bcrypt / Argon2", "Düz metin (plain)", "Base64", "Sezar"], answer: "bcrypt / Argon2", explain: "Base64 şifreleme değil kodlamadır; bcrypt yavaş ve güvenlidir." },
    { tag: "Ağ Güvenlik", title: "Firewall (Güvenlik Duvarı)", lesson: "İzin verilmeyen port ve trafiği engeller.", prompt: "Sunucuda gereksiz portları kapatan katman hangisidir?", options: ["Firewall", "Ekran Kartı", "Yazıcı", "Hoparlör"], answer: "Firewall", explain: "Firewall gelen/giden ağ paketlerini filtreler." },
    { tag: "Portlar", title: "HTTPS Portu", lesson: "Standart ağ servisleri bilinen port numaraları üzerinden dinler.", prompt: "Güvenli web trafiği (HTTPS) varsayılan olarak hangi portu kullanır?", options: ["443", "21", "25", "3306"], answer: "443", explain: "HTTP 80, HTTPS 443, SSH 22 portunu kullanır." },
    { tag: "SQL Savunma", title: "Prepared Statement", lesson: "SQL Injection'ı kökten önlemek için kullanıcı girdisi sorgu yapısından ayrılır.", prompt: "SQL Injection saldırısını engelleyen en doğru yöntem hangisidir?", options: ["Parametreli sorgu (Prepared Statement)", "Daha uzun tablo adı", "CSS gizleme", "HTML yorum satırı"], answer: "Parametreli sorgu (Prepared Statement)", explain: "Parametreli sorgularda girdi kod olarak değil veri olarak işlenir." },
    { tag: "Web Güvenlik", title: "CSRF Koruması", lesson: "Kullanıcının haberi olmadan başka bir siteden istek gönderilmesini önlemek gerekir.", prompt: "Form işlemlerinde CSRF saldırısını engellemek için ne kullanılır?", options: ["CSRF Token + SameSite Cookie", "Sadece koyu tema", "Base64 başlık", "Daha büyük buton"], answer: "CSRF Token + SameSite Cookie", explain: "Benzersiz oturum token'ı yetkisiz dış istekleri reddeder." },
    { tag: "Kriptografi", title: "Asimetrik Şifreleme", lesson: "Açık anahtar (public key) ile şifrelenen veri yalnızca gizli anahtarla açılır.", prompt: "Hangisi açık/gizli anahtar çifti kullanan asimetrik şifrelemedir?", options: ["RSA / ECC", "MD5", "ROT13", "ASCII"], answer: "RSA / ECC", explain: "RSA ve ECC, TLS/HTTPS el sıkışmasında kullanılan asimetrik algoritmalardır." },
    { tag: "Ağ Saldırısı", title: "DDoS Nedir?", lesson: "Binlerce cihazdan eşzamanlı trafik göndererek servisi erişilemez kılma saldırısıdır.", prompt: "Bir web sunucusunu aşırı sahte istekle çökertmeye çalışan saldırı türü?", options: ["DDoS", "Compile", "Refactoring", "Caching"], answer: "DDoS", explain: "Distributed Denial of Service saldırıları Rate Limit ve CDN ile hafifletilir." },
    { tag: "Kimlik", title: "JWT (JSON Web Token)", lesson: "API kimlik doğrulamasında imzalı token'lar kullanılır.", prompt: "Bir JWT'nin değiştirilmediğini doğrulayan üçüncü bölüm nedir?", options: ["Signature (İmza)", "CSS Stili", "DNS Kaydı", "MAC Adresi"], answer: "Signature (İmza)", explain: "JWT: Header.Payload.Signature yapısındadır; imza gizli anahtarla doğrulanır." },
  ];
  if ((week + seedOffset) % 4 === 0) {
    const plain = randInt(rng, 12, 45);
    const key = randInt(rng, 3, 15);
    const cipher = plain ^ key;
    return {
      id, week, tier, tag: "XOR Kripto", title: `${week}. Hafta • XOR Anahtar Çözme`,
      lesson: "XOR simetriktir: `(şifreli ^ anahtar) = açık_metin`.",
      code: [`sifreli = ${cipher}`, `anahtar = ${key}`, `cozulmus = sifreli ^ anahtar`],
      prompt: "`cozulmus` değeri kaçtır?",
      options: numOpts(rng, plain, 7), answer: String(plain),
      explain: `${cipher} ^ ${key} = ${plain}.`,
    };
  }
  const a = adv[(week + seedOffset) % adv.length];
  return { id, week, tier, ...a, options: shuffle(rng, a.options) };
}

// 3. PROCEDURAL SYSTEM / ARDUINO / ESP32
function genSystem(rng: () => number, week: number, tier: LevelTier, seedOffset = 0): LiseQuestion {
  const id = `ls-${week}-${seedOffset}`;
  if (tier === 1) {
    const bank = [
      { tag: "Elektronik", title: "LED Koruma", lesson: "Direnç aşırı akımı sınırlar.", prompt: "LED yanmasın diye seri olarak ne bağlanır?", options: ["Direnç", "Anten", "Hoparlör", "Ekran"], answer: "Direnç", explain: "220Ω–330Ω seri direnç kullanılır." },
      { tag: "Sensör", title: "Uzaklık Ölçümü", lesson: "Ultrasonik sensör ses dalgasıyla ölçüm yapar.", prompt: "Engel mesafesini ses dalgasıyla ölçen sensör hangisidir?", options: ["Ultrasonik (HC-SR04)", "Buzzer", "LED", "Buton"], answer: "Ultrasonik (HC-SR04)", explain: "HC-SR04 2–400 cm aralığında ölçüm yapar." },
      { tag: "Zamanlama", title: "delay() Birimi", lesson: "1 saniye = 1000 milisaniye.", prompt: `${(week % 4) + 2} saniye beklemek için Arduino'da ne yazılır?`, options: [`delay(${((week % 4) + 2) * 1000})`, `delay(${(week % 4) + 2})`, `delay(${((week % 4) + 2) * 10})`, `delay(${((week % 4) + 2) * 100})`], answer: `delay(${((week % 4) + 2) * 1000})`, explain: "delay() milisaniye cinsinden çalışır." },
      { tag: "Güç", title: "GND Hattı", lesson: "Her devrede referans sıfır noktası GND'dir.", prompt: "Devrede eksi / toprak hattı hangi kısaltmayla gösterilir?", options: ["GND", "VCC", "SDA", "TX"], answer: "GND", explain: "GND = Ground (0V referansı)." },
      { tag: "Arduino", title: "setup() Fonksiyonu", lesson: "Arduino kodunda başlangıç ayarları tek sefer çalışan fonksiyona yazılır.", prompt: "Arduino'da kart açıldığında yalnızca 1 kez çalışan fonksiyon hangisidir?", options: ["setup()", "loop()", "delay()", "analogRead()"], answer: "setup()", explain: "pinMode ve Serial.begin gibi ayarlar setup() içine yazılır." },
      { tag: "Arduino", title: "loop() Fonksiyonu", lesson: "Sensör okuma ve motor kontrolü sürekli tekrarlanan fonksiyonda yer alır.", prompt: "Arduino'da güç kesilene kadar sürekli tekrar eden fonksiyon?", options: ["loop()", "setup()", "pinMode()", "end()"], answer: "loop()", explain: "loop() bitince başa döner ve sonsuza kadar çalışır." },
      { tag: "Sensör", title: "Işık Sensörü (LDR)", lesson: "LDR ışığa duyarlı bir dirençtir.", prompt: "Gece olunca otomatik yanan sokak lambasında hangi sensör kullanılır?", options: ["LDR (Fotoresistör)", "Servo Motor", "Buzzer", "Röle"], answer: "LDR (Fotoresistör)", explain: "LDR ortam parlaklığına göre direncini değiştirir." },
      { tag: "Aktüatör", title: "Servo Motor Açısı", lesson: "Standart SG90 servo motorlar belirli bir açı aralığında hassas döner.", prompt: "Standart bir SG90 servo motor hangi açı aralığında çalışır?", options: ["0° – 180°", "0° – 3600°", "Sadece 90°", "0° – 15°"], answer: "0° – 180°", explain: "Servo kollar 0 ile 180 derece arasında konumlanır." },
      { tag: "Analog", title: "Arduino ADC Aralığı", lesson: "Arduino UNO'nun 10-bit analog girişi 0 ile 1023 arası değer okur.", prompt: "`analogRead(A0)` Arduino UNO'da en fazla hangi sayıyı döndürür?", options: ["1023", "100", "255", "10"], answer: "1023", explain: "10-bit = 2^10 = 1024 değer (0..1023)." },
      { tag: "PWM", title: "analogWrite() Aralığı", lesson: "Arduino PWM çıkışı 8-bit çözünürlükle parlaklık veya hız ayarlar.", prompt: "Arduino'da `analogWrite(9, deger)` en yüksek parlaklık için kaç alır?", options: ["255", "1023", "50", "5000"], answer: "255", explain: "8-bit PWM aralığı 0..255'tir." },
      { tag: "ESP32", title: "Lojik Voltaj", lesson: "ESP32 modern ve hızlı bir karttır ancak 3.3V mantık seviyesiyle çalışır.", prompt: "ESP32 dijital pinlerinin çalışma voltajı kaç volttur?", options: ["3.3V", "12V", "24V", "220V"], answer: "3.3V", explain: "ESP32 pinlerine doğrudan 5V vermek karta zarar verebilir." },
      { tag: "Haberleşme", title: "Seri Monitör", lesson: "Sensör verilerini bilgisayarda izlemek için Seri Monitör başlatılır.", prompt: "Arduino'da Seri Monitörü 9600 hızında başlatan komut hangisidir?", options: ["Serial.begin(9600);", "Monitor.open();", "print(9600);", "pinMode(9600);"], answer: "Serial.begin(9600);", explain: "9600 baud hızı en yaygın seri iletişim hızıdır." },
    ];
    const b = bank[(week - 1 + seedOffset) % bank.length];
    return { id, week, tier, ...b, options: shuffle(rng, b.options) };
  }
  if (tier === 2) {
    const mode = (week + seedOffset) % 5;
    if (mode === 0) {
      const cells = randInt(rng, 2, 6); // 2S..6S LiPo
      const fullV = (cells * 4.2).toFixed(1);
      return {
        id, week, tier, tag: "Batarya", title: `${week}. Hafta • ${cells}S LiPo Voltajı`,
        lesson: "Her LiPo hücresi tam şarjda 4.2V, nominalde 3.7V verir.",
        prompt: `${cells}S LiPo bataryanın tam şarj voltajı kaç V'tur?`,
        options: shuffle(rng, [`${fullV} V`, `${(cells * 3.7).toFixed(1)} V`, `${(cells * 5.0).toFixed(1)} V`, `${(cells * 3.2).toFixed(1)} V`]),
        answer: `${fullV} V`, explain: `${cells} × 4.2V = ${fullV}V.`,
      };
    }
    if (mode === 1) {
      const vSrc = [5, 9, 12][randInt(rng, 0, 2)];
      const iMa = [10, 20][randInt(rng, 0, 1)];
      const rOhms = Math.round(((vSrc - 2) / (iMa / 1000)));
      return {
        id, week, tier, tag: "Ohm Kanunu", title: `${week}. Hafta • LED Direnç Hesabı`,
        lesson: "Seri direnç formülü: R = (V_kaynak - V_LED) / I.",
        code: [`V_kaynak = ${vSrc} V`, `V_LED = 2 V`, `Hedef I = ${iMa} mA`],
        prompt: "LED için en uygun seri direnç kaç Ω olur?",
        options: shuffle(rng, [`${rOhms} Ω`, `${rOhms * 2} Ω`, `${Math.round(rOhms / 2)} Ω`, `${rOhms + 100} Ω`]),
        answer: `${rOhms} Ω`,
        explain: `R = (${vSrc} - 2) / ${iMa / 1000} A = ${rOhms} Ω.`,
      };
    }
    if (mode === 2) {
      const pct = [20, 40, 50, 60, 80][randInt(rng, 0, 4)];
      const pwmVal = Math.round((pct / 100) * 255);
      const avgV = ((5 * pct) / 100).toFixed(1);
      return {
        id, week, tier, tag: "PWM", title: `${week}. Hafta • PWM Ortalama Gerilim`,
        lesson: "5V Arduino pininde PWM duty cycle oranı ortalama çıkış gerilimini belirler.",
        code: [`analogWrite(9, ${pwmVal}); // %${pct} görev döngüsü`],
        prompt: `5V sistemde %${pct} PWM sinyali ortalama kaç Volt verir?`,
        options: shuffle(rng, [`${avgV} V`, `${(5 - Number(avgV)).toFixed(1)} V`, "5.0 V", `${(Number(avgV) / 2).toFixed(1)} V`]),
        answer: `${avgV} V`,
        explain: `5V × %${pct} = ${avgV}V.`,
      };
    }
    if (mode === 3) {
      const cap = [1200, 1800, 2400, 3000, 4000][randInt(rng, 0, 4)];
      const draw = [200, 300, 400, 600][randInt(rng, 0, 3)];
      const hrs = Number((cap / draw).toFixed(1));
      return {
        id, week, tier, tag: "Enerji", title: `${week}. Hafta • Pil Çalışma Süresi`,
        lesson: "Çalışma süresi ≈ Pil Kapasitesi (mAh) / Çekilen Akım (mA).",
        prompt: `${cap} mAh batarya ortalama ${draw} mA çeken bir robotu yaklaşık kaç saat çalıştırır?`,
        options: shuffle(rng, Array.from(new Set([`${hrs} saat`, `${hrs * 2} saat`, `${Math.max(1, Number((hrs / 2).toFixed(1)))} saat`, `${hrs + 3} saat`])).slice(0, 4)),
        answer: `${hrs} saat`,
        explain: `${cap} / ${draw} = ${hrs} saat.`,
      };
    }
    const adcQuarter = randInt(rng, 1, 3);
    const adcVal = adcQuarter * 256;
    const mapped = adcQuarter * 45;
    return {
      id, week, tier, tag: "ADC & map()", title: `${week}. Hafta • Sensör Ölçekleme`,
      lesson: "`map(deger, 0, 1024, 0, 180)` potansiyometreyi servo açısına dönüştürür.",
      code: [`int aci = map(${adcVal}, 0, 1024, 0, 180);`],
      prompt: "`aci` değişkeni kaç derece olur?",
      options: shuffle(rng, ["45°", "90°", "135°", "180°"]),
      answer: `${mapped}°`,
      explain: `${adcVal} / 1024 = ${adcQuarter}/4 → 180 × ${adcQuarter}/4 = ${mapped}°.`,
    };
  }
  const adv = [
    { tag: "PID", title: "Salınım Sönümleme", lesson: "D (Türev) terimi ani hataya frenleme yapar.", prompt: "Çizgi izleyen robotta titremeyi azaltan PID terimi?", options: ["D (Türev)", "Sadece delay()", "Baud rate", "Pull-up"], answer: "D (Türev)", explain: "D terimi overshoot'u sönümler." },
    { tag: "I2C", title: "2 Kablolu Bus", lesson: "SDA ve SCL hatlarıyla çoklu sensör bağlanır.", prompt: "Tek hatta adresleme ile çoklu sensör bağlayan protokol?", options: ["I2C", "Analog ADC", "PWM", "RS-232"], answer: "I2C", explain: "I2C 127'ye kadar cihaz destekler." },
    { tag: "ESP32", title: "Enerji Tasarrufu", lesson: "Deep Sleep mikroamper düzeyinde tüketim sağlar.", prompt: "Pille aylarca çalışan sensör düğümünde hangi mod açılır?", options: ["Deep Sleep", "LED hep açık", "delay(1)", "Max Wi-Fi"], answer: "Deep Sleep", explain: "Uykudan timer/pin ile uyanır." },
    { tag: "SPI", title: "Yüksek Hızlı İletişim", lesson: "OLED ekran ve SD kartlarda MOSI, MISO, SCK, CS hatları kullanılır.", prompt: "SD kart ve hızlı ekranlar için 4 hatlı (MOSI/MISO/SCK/CS) protokol?", options: ["SPI", "1-Wire", "Bluetooth", "Analog"], answer: "SPI", explain: "SPI tam çift yönlü (full-duplex) ve I2C'den çok daha hızlıdır." },
    { tag: "Kesme (ISR)", title: "Donanım Kesmesi (Interrupt)", lesson: "Acil buton veya enkoder sinyali `delay()` beklenmeden anında yakalanır.", prompt: "Enkoder darbelerini kaçırmadan okumak için hangi yapı kullanılır?", options: ["Interrupt (attachInterrupt)", "delay(5000)", "Serial.print", "analogRead"], answer: "Interrupt (attachInterrupt)", explain: "Donanım kesmesi ana döngüyü bekletmeden anında tetiklenir." },
    { tag: "Pull-Up", title: "Dalgalanan Pin Önleme", lesson: "Boşta kalan buton pini elektriksel gürültü nedeniyle rastgele 0/1 okuyabilir.", prompt: "Buton pini gürültüden etkilenmesin diye hangi mod seçilir?", options: ["INPUT_PULLUP", "OUTPUT_LOW", "PWM_FAST", "ANALOG_MAX"], answer: "INPUT_PULLUP", explain: "Dahili pull-up direnci pinin kararlı HIGH durumunda kalmasını sağlar." },
    { tag: "PID", title: "Kalıcı Hata Giderme", lesson: "Küçük ama sürekli kalan açı/konum hatasını zamanla biriktirip sıfırlayan PID terimi vardır.", prompt: "Robot hedefe çok yaklaşıp tam oturamadığında kalıcı hatayı sıfırlayan terim?", options: ["I (İntegral)", "Baud Rate", "GND", "VCC"], answer: "I (İntegral)", explain: "İntegral (I) biriken hatayı telafi eder." },
    { tag: "Motor Sürücü", title: "H-Köprüsü (L298N / TB6612)", lesson: "DC motorları hem ileri hem geri döndürmek ve yüksek akım sürmek için sürücü kartı gerekir.", prompt: "Arduino pininden doğrudan DC motor yerine neden H-köprüsü sürücü kullanılır?", options: ["Yüksek akım ve çift yön kontrolü için", "Sadece renk değiştirmek için", "Wi-Fi hızlandırmak için", "Ekran büyütmek için"], answer: "Yüksek akım ve çift yön kontrolü için", explain: "Mikrodenetleyici pinleri ~20–40 mA verebilir; motorlar çok daha yüksek akım çeker." },
    { tag: "UART", title: "Seri Haberleşme Eşleşmesi", lesson: "TX (gönder) hattı karşı cihazın RX (al) hattına bağlanır.", prompt: "ESP32 ile GPS modülü UART ile bağlanırken ESP32 TX pini nereye gider?", options: ["GPS RX pinine", "GPS TX pinine", "5V hattına", "Reset pinine"], answer: "GPS RX pinine", explain: "UART bağlantısı çapraz yapılır: TX ↔ RX." },
    { tag: "Watchdog", title: "Donma Kurtarıcı (WDT)", lesson: "Otonom İHA veya roket yazılımı kilitlenirse sistemin otomatik yeniden başlaması gerekir.", prompt: "Gömülü sistem kilitlendiğinde kartı otomatik resetleyen donanım zamanlayıcısı?", options: ["Watchdog Timer (WDT)", "LDR Sensörü", "Buzzer", "Potansiyometre"], answer: "Watchdog Timer (WDT)", explain: "WDT belirli sürede beslenmezse sistemi güvenli şekilde yeniden başlatır." },
  ];
  const a = adv[(week + seedOffset) % adv.length];
  return { id, week, tier, ...a, options: shuffle(rng, a.options) };
}

// 4. WEB (Expanded unique rotation)
const WEB_POOL: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]> = {
  1: [
    { tag: "HTML", title: "Ana Başlık", lesson: "HTML etiketleri sayfa içindeki metinlerin önem düzeyini ve rolünü tanımlar.", prompt: "En önemli başlık etiketi?", options: ["<h1>", "<p>", "<div>", "<img>"], answer: "<h1>", explain: "SEO ve yapı için tek ana h1 kullanılır." },
    { tag: "CSS", title: "Yazı Rengi", lesson: "CSS özellikleri öğelerin görünümünü (renk, boyut, boşluk) kontrol eder.", prompt: "Metni mavi yapan CSS?", options: ["color: blue;", "font: blue;", "bg: blue;", "margin: blue;"], answer: "color: blue;", explain: "`color` metin, `background` zemin." },
    { tag: "HTML", title: "Bağlantı (Link)", lesson: "Web sayfaları birbirine özel yönlendirme etiketleriyle bağlanır.", prompt: "Tıklanabilir link etiketi?", options: ["<a href='...'>", "<link>", "<p>", "<span>"], answer: "<a href='...'>", explain: "href hedef adresi belirtir." },
    { tag: "HTML", title: "Görsel Ekleme", lesson: "Erişilebilirlik için görsellerin ne anlattığını belirten metinler eklenir.", prompt: "Görselde erişilebilirlik metni hangi özellikte yazılır?", options: ["alt", "href", "col", "type"], answer: "alt", explain: "alt metni yüklenmezse veya ekran okuyucuda görünür." },
    { tag: "HTML", title: "Paragraf Etiketi", lesson: "Metin bloklarını düzenli göstermek için paragraf etiketi kullanılır.", prompt: "HTML'de paragraf oluşturmak için hangi etiket kullanılır?", options: ["<p>", "<br>", "<ul>", "<hr>"], answer: "<p>", explain: "<p> etiketi standart metin paragrafı açar." },
    { tag: "CSS", title: "Arka Plan Rengi", lesson: "Bir kutunun veya sayfanın zemin rengini belirleyen ayrı bir CSS özelliği vardır.", prompt: "Arka plan rengini değiştiren CSS özelliği?", options: ["background-color", "text-color", "border-width", "font-size"], answer: "background-color", explain: "background-color öğenin zeminini boyar." },
    { tag: "CSS", title: "Köşe Yuvarlama", lesson: "Modern buton ve kartlarda köşeleri yumuşatmak için CSS kullanılır.", prompt: "Bir kutunun köşelerini yuvarlatan CSS özelliği?", options: ["border-radius", "padding", "display", "opacity"], answer: "border-radius", explain: "border-radius: 16px köşeleri yuvarlatır." },
    { tag: "HTML", title: "Sırasız Liste", lesson: "Madde işaretli listeler HTML'de özel kapsayıcı etiketle yazılır.", prompt: "Madde işaretli (sırasız) liste etiketi hangisidir?", options: ["<ul>", "<ol>", "<table>", "<form>"], answer: "<ul>", explain: "<ul> sırasız (unordered), <ol> numaralı (ordered) listedir." },
    { tag: "CSS", title: "Dış Boşluk", lesson: "İki kart veya kutu arasındaki dış mesafe ayrı bir özellikle verilir.", prompt: "Öğenin dışındaki boşluğu artıran CSS özelliği?", options: ["margin", "padding", "color", "font-weight"], answer: "margin", explain: "margin dış boşluk, padding iç boşluktur." },
    { tag: "HTML", title: "Buton Etiketi", lesson: "Kullanıcının tıklayıp işlem başlatması için semantik buton etiketi kullanılır.", prompt: "Tıklanabilir buton oluşturmak için en doğru HTML etiketi?", options: ["<button>", "<title>", "<meta>", "<head>"], answer: "<button>", explain: "<button> klavye ve ekran okuyucu uyumludur." },
    { tag: "CSS", title: "Sınıf Seçici", lesson: "CSS'te aynı stili birden fazla öğeye vermek için class kullanılır.", prompt: "CSS dosyasında `kart` sınıfını (class) seçmek için ne yazılır?", options: [".kart", "#kart", "*kart", "@kart"], answer: ".kart", explain: "Nokta (.) class, kare (#) id seçer." },
    { tag: "JS", title: "Konsola Yazdırma", lesson: "JavaScript'te hata ayıklarken tarayıcı konsoluna mesaj yazdırılır.", prompt: "JavaScript'te konsola 'Merhaba' yazdırma komutu?", options: ["console.log('Merhaba')", "print('Merhaba')", "echo 'Merhaba'", "write('Merhaba')"], answer: "console.log('Merhaba')", explain: "console.log geliştirici araçları konsoluna çıktı verir." },
  ],
  2: [
    { tag: "Flexbox", title: "Yatay Ortalama", lesson: "Flex düzeninde ana eksen ve çapraz eksen için ayrı hizalama özellikleri vardır.", prompt: "Flex öğelerini yatayda ortalayan kod?", options: ["justify-content: center;", "float: middle;", "text-wrap: none;", "display: block;"], answer: "justify-content: center;", explain: "Flex ana eksen hizalaması." },
    { tag: "JS", title: "Sabit Değişken", lesson: "Modern JavaScript'te değerin değişip değişmeyeceğine göre farklı tanımlamalar yapılır.", prompt: "Sabit değer için hangi anahtar kelime?", options: ["const", "var", "if", "for"], answer: "const", explain: "Modern JS'te varsayılan olarak const tercih edilir." },
    { tag: "CSS", title: "İç Boşluk", lesson: "Kutu modelinde iç ve dış boşluklar farklı özelliklerle ayarlanır.", prompt: "Kutunun içindeki boşluğu artıran özellik?", options: ["padding", "margin", "border", "z-index"], answer: "padding", explain: "padding iç, margin dış boşluk." },
    { tag: "JS", title: "Dizi Uzunluğu", lesson: "Dizilerle çalışırken eleman sayısını veren hazır bir özellik bulunur.", prompt: "`[10, 20, 30].length` sonucu?", options: ["3", "2", "30", "10"], answer: "3", explain: "Dizide 3 eleman vardır." },
    { tag: "CSS Grid", title: "3 Sütunlu Izgara", lesson: "CSS Grid ile kartları eşit genişlikte sütunlara kolayca bölebiliriz.", prompt: "3 eşit sütun oluşturan CSS Grid tanımı?", options: ["grid-template-columns: repeat(3, 1fr);", "flex-columns: 3;", "table-span: 3;", "margin-grid: 3;"], answer: "grid-template-columns: repeat(3, 1fr);", explain: "1fr kalan alanın eşit payını temsil eder." },
    { tag: "DOM", title: "Eleman Seçme", lesson: "JavaScript ile HTML sayfasındaki öğelere CSS seçicisiyle ulaşılabilir.", prompt: "ID'si `btn` olan öğeyi seçen modern JS metodu?", options: ["document.querySelector('#btn')", "window.findCss('btn')", "html.get('#btn')", "console.select('btn')"], answer: "document.querySelector('#btn')", explain: "querySelector CSS seçicisiyle ilk eşleşen elemanı döner." },
    { tag: "JS", title: "Dizi Dönüştürme", lesson: "Bir dizideki her elemanı işleyip yeni dizi üretmek için yüksek seviye metodlar kullanılır.", prompt: "`[1, 2, 3].map(x => x * 2)` sonucu nedir?", options: ["[2, 4, 6]", "[1, 2, 3]", "6", "[3, 4, 5]"], answer: "[2, 4, 6]", explain: "map() her elemana fonksiyonu uygulayıp yeni dizi döndürür." },
    { tag: "JS", title: "Katı Eşitlik", lesson: "JavaScript'te tip dönüşümü yapmadan hem değer hem tip kontrolü önerilir.", prompt: "`'5' === 5` ifadesinin sonucu nedir?", options: ["false", "true", "5", "undefined"], answer: "false", explain: "=== hem değeri hem türü (string vs number) kontrol eder." },
    { tag: "Responsive", title: "Medya Sorgusu", lesson: "Sayfanın telefon ve bilgisayarda farklı görünmesi için ekran genişliğine göre stil yazılır.", prompt: "CSS'te ekran boyutuna göre kural yazmak için ne kullanılır?", options: ["@media", "@import", "@font", "@loop"], answer: "@media", explain: "@media (max-width: 768px) mobil görünümleri yönetir." },
    { tag: "Storage", title: "Tarayıcı Kaydı", lesson: "Kullanıcı tercihlerini sayfa yenilense de tarayıcıda tutmak mümkündür.", prompt: "Tarayıcıda kalıcı anahtar-değer saklayan Web API hangisidir?", options: ["localStorage", "console.log", "Math.random", "setTimeout"], answer: "localStorage", explain: "localStorage tarayıcı kapansa bile veriyi saklar." },
  ],
  3: [
    { tag: "HTTP", title: "Başarılı Yanıt", lesson: "HTTP durum kodlarında 2xx başarı, 4xx istemci, 5xx sunucu hatasını gösterir.", prompt: "Başarılı REST API GET yanıtı?", options: ["200", "404", "500", "401"], answer: "200", explain: "404 bulunamadı, 500 sunucu hatası." },
    { tag: "Async", title: "fetch() Bekleme", lesson: "Ağ istekleri zaman aldığı için sonuç gelene kadar programın beklemesi gerekir.", prompt: "Asenkron `fetch` içinde beklemek için?", options: ["await", "break", "switch", "typeof"], answer: "await", explain: "async fonksiyon içinde kullanılır." },
    { tag: "HTTP", title: "Yetki Kodu", lesson: "4xx kodları istemci kaynaklı erişim ve istek hatalarını ifade eder.", prompt: "Yetkisiz erişim (Unauthorized) durum kodu?", options: ["401", "200", "302", "201"], answer: "401", explain: "401 kimlik doğrulama gerekir demektir." },
    { tag: "REST API", title: "Yeni Kayıt Oluşturma", lesson: "REST mimarisinde her HTTP metodu belirli bir işlemi temsil eder.", prompt: "Sunucuda yeni bir veri kaydı oluşturmak için hangi HTTP metodu kullanılır?", options: ["POST", "GET", "HEAD", "OPTIONS"], answer: "POST", explain: "GET okur, POST yeni kayıt oluşturur, DELETE siler." },
    { tag: "JSON", title: "Veri Ayrıştırma", lesson: "API'den gelen metin biçimindeki JSON verisi JS nesnesine dönüştürülür.", prompt: "JSON metnini JavaScript nesnesine çeviren metod hangisidir?", options: ["JSON.parse()", "JSON.css()", "Object.text()", "Array.join()"], answer: "JSON.parse()", explain: "JSON.parse() metni nesneye, JSON.stringify() nesneyi metne çevirir." },
    { tag: "React", title: "Durum Yönetimi", lesson: "React bileşenlerinde ekranda değişecek veriler özel hook ile tutulur.", prompt: "React bileşeninde durum (state) tanımlayan hook hangisidir?", options: ["useState", "useCss", "useSql", "useHtml"], answer: "useState", explain: "useState değiştiğinde bileşen otomatik yeniden çizilir." },
    { tag: "CORS", title: "Kaynak Paylaşımı", lesson: "Tarayıcı güvenlik politikası farklı alan adlarına yapılan izinsiz API isteklerini kısıtlar.", prompt: "Farklı alan adından API çağrısı yapıldığında sunucunun izin verdiği mekanizma?", options: ["CORS", "JPEG", "HDMI", "BIOS"], answer: "CORS", explain: "Cross-Origin Resource Sharing başlıkları hangi kaynakların erişebileceğini belirler." },
    { tag: "HTTP", title: "Kaynak Oluşturuldu", lesson: "POST isteği başarıyla yeni kayıt eklediğinde özel bir 2xx kodu döner.", prompt: "Yeni bir kaynak başarıyla oluşturulduğunda (Created) dönen HTTP kodu?", options: ["201", "404", "503", "304"], answer: "201", explain: "201 Created yeni kaydın başarıyla oluşturulduğunu belirtir." },
    { tag: "Performans", title: "Debounce Tekniği", lesson: "Arama kutusunda her harfte API çağırmak yerine kullanıcı duraklayınca istek atılır.", prompt: "Hızlı ardışık olayları bekletip tek istek gönderen teknik nedir?", options: ["Debounce", "Overflow", "Recursion", "Syntax"], answer: "Debounce", explain: "Debounce gereksiz ağ isteklerini ciddi ölçüde azaltır." },
    { tag: "TypeScript", title: "Tip Güvenliği", lesson: "TypeScript derleme aşamasında tür hatalarını yakalayarak çalışma zamanı çökmelerini azaltır.", prompt: "Bir nesnenin şeklini tanımlamak için TypeScript'te ne kullanılır?", options: ["interface / type", "div / span", "margin / padding", "echo / print"], answer: "interface / type", explain: "interface ve type nesne özelliklerini ve türlerini garanti altına alır." },
  ],
};

// 5. GIT (Expanded unique rotation)
const GIT_POOL: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]> = {
  1: [
    { tag: "Git", title: "Kayıt Noktası", lesson: "Sürüm kontrolünde değişiklikler açıklamalı küçük adımlar halinde saklanır.", prompt: "Mesajlı yerel kayıt komutu?", options: ["git commit -m 'not'", "git save", "git copy", "git run"], answer: "git commit -m 'not'", explain: "Proje geçmişine kayıt düşer." },
    { tag: "GitHub", title: "Yükleme", lesson: "Yerel depo ile uzak depo (GitHub) arasında veri gönderip alma komutları vardır.", prompt: "Değişiklikleri uzak depoya gönderen komut?", options: ["git push", "git open", "git ls", "git stop"], answer: "git push", explain: "Push yükler, pull çeker." },
    { tag: "Git", title: "Durum Kontrolü", lesson: "Kayıt almadan önce çalışma klasöründeki değişiklikleri kontrol etmek iyi bir alışkanlıktır.", prompt: "Hangi dosyaların değiştiğini gösteren komut?", options: ["git status", "git tag", "git mv", "git rm"], answer: "git status", explain: "Çalışma dizinini özetler." },
    { tag: "Git", title: "Kopya İndirme", lesson: "Mevcut bir uzak depoyu yerel bilgisayara ilk kez alırken özel bir komut kullanılır.", prompt: "GitHub'daki projeyi ilk kez indirme komutu?", options: ["git clone", "git push", "git merge", "git stash"], answer: "git clone", explain: "Tüm geçmişiyle kopyalar." },
    { tag: "Git", title: "Dosya Hazırlama", lesson: "Commit almadan önce değişen dosyalar staging alanına eklenir.", prompt: "Tüm değişen dosyaları commit'e hazırlayan komut?", options: ["git add .", "git push .", "git run .", "git log ."], answer: "git add .", explain: "git add dosyaları staging alanına alır." },
    { tag: "Git", title: "Yeni Depo Başlatma", lesson: "Sıfırdan bir klasörde Git takibini açmak için özel bir başlatma komutu vardır.", prompt: "Boş bir klasörde yeni Git deposu başlatan komut?", options: ["git init", "git clone", "git pull", "git merge"], answer: "git init", explain: "git init klasörde gizli .git deposunu oluşturur." },
    { tag: "Git", title: "Geçmişi Görüntüleme", lesson: "Projede bugüne kadar kim ne değişiklik yaptı tek komutla listelenir.", prompt: "Önceki commit geçmişini listeleyen komut?", options: ["git log", "git add", "git push", "git init"], answer: "git log", explain: "git log tarih, yazar ve commit mesajlarını gösterir." },
    { tag: "Git", title: "Dal Listesi", lesson: "Projede hangi dalların (branch) bulunduğunu görebilirsin.", prompt: "Mevcut dalları (branch) listeleyen komut?", options: ["git branch", "git status", "git clone", "git push"], answer: "git branch", explain: "Aktif dal başında * işaretiyle listelenir." },
    { tag: "GitHub", title: "README Dosyası", lesson: "Bir açık kaynak projenin kapak sayfası ve kurulum rehberi özel bir markdown dosyasıdır.", prompt: "GitHub deposunun ana sayfasında otomatik görünen tanıtım dosyası?", options: ["README.md", "style.css", "logo.png", "notes.exe"], answer: "README.md", explain: "README.md projenin amacını ve kurulumunu açıklar." },
    { tag: "Git", title: "Dal Birleştirme", lesson: "Özellik dalında biten kodlar ana dala birleştirilir.", prompt: "Başka bir daldaki değişiklikleri aktif dala birleştiren komut?", options: ["git merge", "git clone", "git init", "git status"], answer: "git merge", explain: "git merge iki dalın geçmişini birleştirir." },
    { tag: "Git", title: "Geçici Saklama", lesson: "Yarım kalan değişiklikleri commit atmadan geçici olarak rafa kaldırabilirsin.", prompt: "Yarım kalan kod değişikliklerini geçici saklayan komut?", options: ["git stash", "git push", "git init", "git tag"], answer: "git stash", explain: "git stash değişiklikleri geçici olarak saklar, stash pop geri getirir." },
    { tag: "GitHub", title: "Proje Çatallama (Fork)", lesson: "Başkasının açık kaynak projesine katkı yapmadan önce kendi hesabına kopyası alınır.", prompt: "GitHub'da başka bir kullanıcının deposunu kendi hesabına kopyalama işlemine ne denir?", options: ["Fork", "Delete", "Format", "Compile"], answer: "Fork", explain: "Fork ile proje kendi GitHub hesabına bağımsız kopyalanır." },
  ],
  2: [
    { tag: "Branch", title: "Yeni Dal", lesson: "Takım çalışmasında ana kodu etkilemeden yeni özellik geliştirmek için ayrı dallar kullanılır.", prompt: "Yeni dal açıp ona geçen komut?", options: ["git checkout -b feat", "git init", "git status", "git push"], answer: "git checkout -b feat", explain: "`-b` dal oluşturur ve geçer." },
    { tag: "Ignore", title: "Gizli Dosyalar", lesson: "Hassas anahtarlar ve geçici klasörler sürüm kontrolü dışında bırakılmalıdır.", prompt: "Yok sayılacak dosyalar nereye yazılır?", options: [".gitignore", "README.md", "index.html", "package.json"], answer: ".gitignore", explain: "Şifre ve bağımlılıkları gizler." },
    { tag: "Git", title: "Son Değişiklikleri Çekme", lesson: "Güncel kodla çalışmak için uzak depodaki yenilikler düzenli olarak yerel depoya alınır.", prompt: "Takım arkadaşının yüklediği kodu alma komutu?", options: ["git pull", "git push", "git init", "git clean"], answer: "git pull", explain: "fetch + merge işlemini yapar." },
    { tag: "Git", title: "Uzak Depo Adresi", lesson: "Yerel deponun hangi GitHub adresine bağlı olduğunu kontrol edebiliriz.", prompt: "Bağlı uzak depoları (origin vb.) listeleyen komut?", options: ["git remote -v", "git status -a", "git add -r", "git init -v"], answer: "git remote -v", explain: "remote -v fetch ve push URL'lerini gösterir." },
    { tag: "Git", title: "Dal Değiştirme", lesson: "Modern Git sürümlerinde dallar arası geçiş için okunaklı bir komut bulunur.", prompt: "`main` dalına geçmek için kullanılan modern komut?", options: ["git switch main", "git push main", "git clone main", "git log main"], answer: "git switch main", explain: "git switch dal geçişleri için özel olarak tasarlanmıştır." },
    { tag: "Git", title: "Sürüm Etiketi", lesson: "Yayınlanan kararlı sürümleri (v1.0 gibi) işaretlemek için etiketleme yapılır.", prompt: "Belirli bir commit'e `v1.0` sürüm etiketi ekleyen komut?", options: ["git tag v1.0", "git label v1.0", "git save v1.0", "git branch -d v1.0"], answer: "git tag v1.0", explain: "Tag'ler yayın (release) noktalarını kalıcı işaretler." },
    { tag: "Git", title: "Tek Dosyayı Geri Alma", lesson: "Henüz commit edilmemiş hatalı dosya değişiklikleri temizlenebilir.", prompt: "Çalışma dizinindeki `app.py` değişikliğini geri alan modern komut?", options: ["git restore app.py", "git push app.py", "git clone app.py", "git merge app.py"], answer: "git restore app.py", explain: "git restore dosyayı son commit durumuna döndürür." },
    { tag: "Git", title: "Kısa Geçmiş", lesson: "Çok sayıda commit varken her birini tek satırda görmek okunabilirliği artırır.", prompt: "Commit geçmişini tek satırlık özetler halinde gösteren komut?", options: ["git log --oneline", "git status --short", "git init --one", "git add --line"], answer: "git log --oneline", explain: "--oneline kısa hash ve başlıkla hızlı özet verir." },
  ],
  3: [
    { tag: "PR", title: "Kod İnceleme", lesson: "Kaliteyi korumak için ana dala birleştirme öncesi ekip içi inceleme süreci başlatılır.", prompt: "Bir dalı `main`'e birleştirmeden inceleme isteme?", options: ["Pull Request (PR)", "Hard Reset", "Force Push", "Init"], answer: "Pull Request (PR)", explain: "Kod inceleme ve CI çalıştırır." },
    { tag: "Undo", title: "Güvenli Geri Alma", lesson: "Paylaşılan geçmişi bozmadan hatalı bir değişikliği tersine çevirmenin güvenli yolu vardır.", prompt: "Paylaşılmış bir commit'i güvenle geri alan komut?", options: ["git revert", "git delete --all", "rm -rf .git", "git format"], answer: "git revert", explain: "Takım geçmişini korur." },
    { tag: "Diff", title: "Satır Farkı", lesson: "Değişiklikleri göndermeden önce satır bazlı karşılaştırma yapmak hataları önler.", prompt: "Commit öncesi satır farklarını gösteren komut?", options: ["git diff", "git log", "git branch", "git who"], answer: "git diff", explain: "Eklenen/silinen satırları listeler." },
    { tag: "Çakışma", title: "Merge Conflict", lesson: "İki kişi aynı dosyanın aynı satırlarını değiştirdiğinde Git otomatik birleştiremez.", prompt: "Aynı satırda çakışma (Merge Conflict) oluştuğunda ne yapılmalıdır?", options: ["Çakışan satırları elle çözüp add + commit yapmak", "Tüm projeyi silmek", "Bilgisayarı kapatmak", "Yeni GitHub hesabı açmak"], answer: "Çakışan satırları elle çözüp add + commit yapmak", explain: "<<<<<<< ve >>>>>>> işaretleri temizlenip doğru kod seçilir." },
    { tag: "Cherry-Pick", title: "Tek Commit Taşıma", lesson: "Bütün bir dalı değil, yalnızca kritik bir hata düzeltme commit'ini başka dala alabilirsin.", prompt: "Başka bir daldaki tek bir commit'i aktif dala kopyalayan komut?", options: ["git cherry-pick <hash>", "git clone <hash>", "git init <hash>", "git stash <hash>"], answer: "git cherry-pick <hash>", explain: "cherry-pick hedef commit'i seçip mevcut dala uygular." },
    { tag: "CI/CD", title: "GitHub Actions", lesson: "Her push veya PR sonrası test ve build işlemlerinin otomatik çalışması hataları erken yakalar.", prompt: "GitHub deposunda otomatik test ve derleme çalıştıran yerleşik sistem?", options: ["GitHub Actions", "Git Stash", "Git Ignore", "Git Blame"], answer: "GitHub Actions", explain: ".github/workflows/*.yml dosyalarıyla otomasyon kurulur." },
    { tag: "Hata Avı", title: "git bisect", lesson: "Yüzlerce commit arasında hatanın tam hangisinde başladığını ikili arama ile bulabilirsin.", prompt: "Hatayı başlatan commit'i ikili arama (binary search) ile bulan komut?", options: ["git bisect", "git tag", "git remote", "git init"], answer: "git bisect", explain: "git bisect good/bad işaretleriyle O(log n) adımda hatalı commit'i bulur." },
    { tag: "Geçmiş", title: "git rebase", lesson: "Özellik dalındaki commit'leri güncel `main` ucuna doğrusal şekilde taşımak mümkündür.", prompt: "Özellik dalını güncel `main` üzerine doğrusal geçmişle yeniden tabanlayan komut?", options: ["git rebase main", "git delete main", "git status main", "git tag main"], answer: "git rebase main", explain: "Rebase temiz ve düz bir commit geçmişi oluşturur (paylaşılmamış dallarda önerilir)." },
  ],
};

export function generateLiseWeek(week: number, seedOffset = 0) {
  const rng = createRng(77000 + week * 409 + seedOffset * 1307);
  const { tier } = getLiseTier(week);

  const pickRotating = (bank: Record<LevelTier, Omit<LiseQuestion, "id" | "week" | "tier">[]>, prefix: string): LiseQuestion => {
    const list = bank[tier];
    const q = list[(week - 1 + seedOffset) % list.length];
    return { ...q, options: shuffle(rng, q.options), id: `${prefix}-${week}-${seedOffset}`, week, tier };
  };

  // Real high-school data literacy: Threshold / Median / Range / Biggest Jump / Average (5 variants, seedOffset-aware!)
  const dataId = seedOffset > 0 ? `data-${week}-${seedOffset}` : `data-${week}`;
  const rawVals = [0, 1, 2, 3, 4].map((i) => 10 + randInt(rng, 2, 16 + tier * 8) + ((i * 3 + seedOffset) % 7));
  // Ensure clean integer average when variant === 4
  const dataVariant = (week + seedOffset) % 5;
  const vals = [...rawVals];
  if (dataVariant === 4) {
    const sum = vals.reduce((a, b) => a + b, 0);
    const rem = sum % 5;
    if (rem !== 0) vals[4] += 5 - rem;
  }
  const labels = ["Pzt", "Sal", "Çar", "Per", "Cum"];
  const maxV = Math.max(...vals);
  const minV = Math.min(...vals);
  const rangeV = maxV - minV;
  const sorted = [...vals].sort((a, b) => a - b);
  const median = sorted[2];
  const thresh = Math.round((maxV + minV) / 2);
  const aboveCount = vals.filter((v) => v >= thresh).length;
  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / 5);
  let maxJump = 0;
  for (let i = 1; i < vals.length; i++) {
    const diff = Math.abs(vals[i] - vals[i - 1]);
    if (diff > maxJump) maxJump = diff;
  }

  const countOpts = shuffle(
    rng,
    Array.from(new Set([aboveCount, 1, 2, 3, 4, 5].filter((n) => n >= 0 && n <= 5))).slice(0, 4).map(String)
  );
  if (!countOpts.includes(String(aboveCount))) {
    countOpts[0] = String(aboveCount);
  }

  const dataMission: LiseDataMission =
    dataVariant === 0
      ? {
          id: dataId, week, tier,
          title: `${week}. Hafta • Eşik Aşım Analizi`,
          labels, values: vals,
          prompt: `Sensör alarm eşiği ${thresh} olarak ayarlandı. Grafikte bu eşiğe ULAŞAN veya AŞAN kaç gün var?`,
          options: shuffle(rng, countOpts),
          answer: String(aboveCount),
          explain: `${thresh} ve üzerindeki değerlere sahip toplam ${aboveCount} gün bulunuyor.`,
        }
      : dataVariant === 1
        ? {
            id: dataId, week, tier,
            title: `${week}. Hafta • Medyan (Ortanca) Bulma`,
            labels, values: vals,
            prompt: "Veriler küçükten büyüğe sıralandığında tam ORTADAKİ değer (medyan) kaçtır?",
            options: numOpts(rng, median, 6),
            answer: String(median),
            explain: `Sıralı veri: [${sorted.join(", ")}] → ortanca (medyan) = ${median}.`,
          }
        : dataVariant === 2
          ? {
              id: dataId, week, tier,
              title: `${week}. Hafta • Açıklık / Dalgalanma (Range)`,
              labels, values: vals,
              prompt: "En yüksek ve en düşük ölçüm arasındaki fark (açıklık / range) kaçtır?",
              options: numOpts(rng, rangeV, 6),
              answer: String(rangeV),
              explain: `Max (${maxV}) − Min (${minV}) = ${rangeV}.`,
            }
          : dataVariant === 3
            ? {
                id: dataId, week, tier,
                title: `${week}. Hafta • En Büyük Günlük Değişim`,
                labels, values: vals,
                prompt: "Ardışık iki gün arasındaki en büyük fark (mutlak değişim) kaçtır?",
                options: numOpts(rng, maxJump, 5),
                answer: String(maxJump),
                explain: `Ardışık gün farklarının en büyüğü ${maxJump} birimdir.`,
              }
            : {
                id: dataId, week, tier,
                title: `${week}. Hafta • Aritmetik Ortalama`,
                labels, values: vals,
                prompt: "5 günlük sensör ölçümlerinin aritmetik ortalaması kaçtır?",
                options: numOpts(rng, avg, 5),
                answer: String(avg),
                explain: `Toplam ${vals.reduce((a, b) => a + b, 0)} ÷ 5 = ${avg}.`,
              };

  return {
    algo: genAlgo(rng, week, tier, seedOffset),
    ctf: genCtf(rng, week, tier, seedOffset),
    system: genSystem(rng, week, tier, seedOffset),
    web: pickRotating(WEB_POOL, "lw"),
    git: pickRotating(GIT_POOL, "lg"),
    data: dataMission,
  };
}
