// Arduino C++ alt kümesini, tarayıcıda çalışan async JavaScript'e çevirir.
// Desteklenenler: global/yerel değişkenler, diziler, fonksiyonlar, for/while/do,
// if/else, switch, #define, Servo ve LiquidCrystal_I2C nesneleri, Arduino API'si.

const TYPE =
  "(?:unsigned\\s+long\\s+long|unsigned\\s+long|unsigned\\s+int|unsigned\\s+char|unsigned\\s+short|long\\s+long|long|int|float|double|bool|boolean|byte|char|String|void|word|short|size_t|uint8_t|uint16_t|uint32_t|int8_t|int16_t|int32_t|unsigned)";

function findMatching(s: string, open: number, o: string, c: string): number {
  let depth = 0;
  let inStr: string | null = null;
  for (let i = open; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (ch === "\\") i++;
      else if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'") inStr = ch;
    else if (ch === o) depth++;
    else if (ch === c) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Yorumları ve string içeriklerini koruyarak dönüşüm yapabilmek için maskeler */
function maskLiterals(src: string) {
  const store: string[] = [];
  const masked = src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (m) => {
    if (m.startsWith("//") || m.startsWith("/*")) return m.replace(/[^\n]/g, " ");
    store.push(m);
    return `__LIT${store.length - 1}__`;
  });
  return { masked, restore: (s: string) => s.replace(/__LIT(\d+)__/g, (_, i) => store[Number(i)]) };
}

export function transpileArduino(src: string): { js: string } | { error: string } {
  const { masked, restore } = maskLiterals(src);
  let s = masked;

  if (!/\bvoid\s+loop\s*\(/.test(s)) return { error: "void loop() fonksiyonu bulunamadı." };
  if (!/\bvoid\s+setup\s*\(/.test(s)) return { error: "void setup() fonksiyonu bulunamadı." };

  s = s.replace(/^[ \t]*#include[^\n]*$/gm, "");
  s = s.replace(/^[ \t]*#define[ \t]+(\w+)[ \t]+([^\n]+)$/gm, "const $1 = $2;");
  s = s.replace(/^[ \t]*#[^\n]*$/gm, "");

  // Sayı sonekleri
  s = s.replace(/\b(\d+)(?:UL|ul|LL|ll|L|l|U|u)\b/g, "$1");
  s = s.replace(/\b(\d+\.\d*|\.\d+)[fF]\b/g, "$1");

  // Nesne tanımları
  s = s.replace(
    /\b(Servo|LiquidCrystal_I2C|Adafruit_LiquidCrystal)\s+([A-Za-z_]\w*)\s*(?:\(([^)]*)\))?\s*;/g,
    (_m, cls: string, name: string, args?: string) =>
      `let ${name} = new ${cls === "Adafruit_LiquidCrystal" ? "LiquidCrystal_I2C" : cls}(${args ?? ""});`,
  );

  // Fonksiyon prototipleri (gövdesiz)
  s = s.replace(new RegExp(`^[ \\t]*${TYPE}\\s*[*&]?\\s*[A-Za-z_]\\w*\\s*\\([^)]*\\)\\s*;`, "gm"), "");

  // Fonksiyon tanımları
  const funcNames: string[] = [];
  s = s.replace(
    new RegExp(`(^|[\\n;}])([ \\t]*)(?:static\\s+|inline\\s+)*(?:const\\s+)?${TYPE}\\s*[*&]?\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*\\{`, "g"),
    (_m, pre: string, ws: string, name: string, params: string) => {
      funcNames.push(name);
      const t = params.trim();
      const ps =
        t === "" || t === "void"
          ? ""
          : t
              .split(",")
              .map((p) => {
                const clean = p.replace(/[&*]/g, " ").replace(/\[\s*\]/g, "").trim();
                const mm = clean.match(/([A-Za-z_]\w*)\s*(=.*)?$/);
                return mm ? mm[1] + (mm[2] ? ` ${mm[2]}` : "") : clean;
              })
              .join(", ");
      return `${pre}${ws}async function ${name}(${ps}) {`;
    },
  );

  // Diziler
  const arrInit = new RegExp(`\\b(?:static\\s+|const\\s+)*${TYPE}\\s+([A-Za-z_]\\w*)\\s*(?:\\[[^\\]]*\\])+\\s*=\\s*\\{`, "g");
  let m: RegExpExecArray | null;
  while ((m = arrInit.exec(s))) {
    const braceAt = m.index + m[0].length - 1;
    const close = findMatching(s, braceAt, "{", "}");
    if (close < 0) break;
    const inner = s.slice(braceAt + 1, close).replace(/\{/g, "[").replace(/\}/g, "]");
    s = `${s.slice(0, m.index)}let ${m[1]} = [${inner}]${s.slice(close + 1)}`;
    arrInit.lastIndex = m.index;
  }
  s = s.replace(
    new RegExp(`\\b(?:static\\s+|const\\s+)*${TYPE}\\s+([A-Za-z_]\\w*)\\s*\\[[^\\]]*\\]\\s*=\\s*(__LIT\\d+__)`, "g"),
    "let $1 = $2",
  );
  s = s.replace(
    new RegExp(`\\b(?:static\\s+|volatile\\s+)*${TYPE}\\s+([A-Za-z_]\\w*)\\s*\\[\\s*([^\\]]+)\\s*\\]\\s*;`, "g"),
    "let $1 = new Array($2).fill(0);",
  );

  // Tür dönüşümleri
  s = s.replace(new RegExp(`\\(\\s*${TYPE}\\s*\\)`, "g"), "");
  s = s.replace(/\b(?:int|long|byte|word|short)\s*\(/g, "Math.trunc(");
  s = s.replace(/\b(?:float|double)\s*\(/g, "Number(");

  // Değişken tanımları -> let
  s = s.replace(
    new RegExp(`\\b(?:static\\s+|volatile\\s+|const\\s+)*${TYPE}\\s+(?=[A-Za-z_]\\w*\\s*(?:=|;|,|\\)|:))`, "g"),
    "let ",
  );

  // C++'a özgü küçük farklar
  s = s.replace(/\.length\(\)/g, ".length");
  s = s.replace(/\bNULL\b/g, "null");

  // Bekleyen (async) çağrılara await ekle
  const asyncNames = ["delay", "delayMicroseconds", "pulseIn", ...funcNames];
  for (const name of Array.from(new Set(asyncNames))) {
    s = s.replace(new RegExp(`(?<!function\\s+)(?<![\\w.])${name}\\s*\\(`, "g"), (mm) => `await ${mm}`);
  }

  // Sonsuz döngülerin tarayıcıyı kilitlememesi için döngülere bekleme noktası ekle
  const loopRe = /\b(for|while)\s*\(/g;
  let out = "";
  let last = 0;
  while ((m = loopRe.exec(s))) {
    const open = m.index + m[0].length - 1;
    const close = findMatching(s, open, "(", ")");
    if (close < 0) break;
    let j = close + 1;
    while (j < s.length && /\s/.test(s[j])) j++;
    if (s[j] === "{") {
      out += s.slice(last, j + 1) + " await __tick();";
      last = j + 1;
      loopRe.lastIndex = j + 1;
    } else {
      loopRe.lastIndex = close + 1;
    }
  }
  s = out + s.slice(last);
  s = s.replace(/\bdo\s*\{/g, "do { await __tick();");

  const js = `${restore(s)}\nreturn { setup: typeof setup === "function" ? setup : null, loop: typeof loop === "function" ? loop : null };`;
  return { js };
}
