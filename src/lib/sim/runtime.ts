// Tarayıcıda çalışan Arduino Uno çalışma zamanı. Pin durumlarını tutar, gerçek zamanlı
// delay/millis sağlar ve okuma işlemlerinde devre çözücüsüne danışır.

import type { LcdState, PinState, Solution } from "./circuit";
import { transpileArduino } from "./transpile";

export const STOP = Symbol("stop");

export interface RuntimeHooks {
  solve: () => Solution | null;
  pinKey: (n: number) => string;
  pulseIn: (pin: number, lastHigh: number[]) => number;
  onSerial: (text: string) => void;
  onDirty: () => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFn = (...args: any[]) => any;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
  ...args: string[]
) => AnyFn;

export class ArduinoRuntime {
  pins: PinState[] = Array.from({ length: 20 }, () => ({
    mode: 0 as const,
    level: 0 as const,
    pwm: null,
    tone: null,
    servo: null,
    pullup: false,
  }));
  lastHigh: number[] = new Array(20).fill(-1e9);
  lcd: LcdState | null = null;
  serialIn = "";
  stopped = false;
  private start = performance.now();
  private lastYield = performance.now();
  private waits = new Set<{ t: ReturnType<typeof setTimeout>; rej: (e: unknown) => void }>();

  constructor(private hooks: RuntimeHooks) {}

  stop() {
    this.stopped = true;
    for (const w of this.waits) {
      clearTimeout(w.t);
      w.rej(STOP);
    }
    this.waits.clear();
  }

  private check() {
    if (this.stopped) throw STOP;
  }

  private dirty() {
    this.hooks.onDirty();
  }

  private sleep(ms: number) {
    this.check();
    return new Promise<void>((res, rej) => {
      const w = {
        t: setTimeout(() => {
          this.waits.delete(w);
          if (this.stopped) rej(STOP);
          else res();
        }, Math.max(0, ms)),
        rej,
      };
      this.waits.add(w);
    });
  }

  async tick() {
    this.check();
    const now = performance.now();
    if (now - this.lastYield > 12) {
      this.lastYield = now;
      await this.sleep(0);
    }
  }

  private pin(p: unknown): number {
    const n = Math.trunc(Number(p));
    if (!(n >= 0 && n < 20)) throw new Error(`Geçersiz pin numarası: ${String(p)}`);
    return n;
  }

  private fmt(x: unknown, f?: number): string {
    if (typeof x === "number") {
      if (Number.isInteger(x)) {
        if (f === 16) return x.toString(16).toUpperCase();
        if (f === 2) return x.toString(2);
        if (f === 8) return x.toString(8);
        return String(x);
      }
      return x.toFixed(f !== undefined && f >= 0 && f <= 7 ? f : 2);
    }
    if (typeof x === "boolean") return x ? "1" : "0";
    if (x === undefined) return "";
    return String(x);
  }

  api(): Record<string, unknown> {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const rt = this;

    class Servo {
      private p = -1;
      private a = 90;
      attach(pin: number) {
        rt.check();
        this.p = rt.pin(pin);
        rt.pins[this.p].mode = 1;
        rt.pins[this.p].servo = this.a;
        rt.dirty();
        return 1;
      }
      write(angle: number) {
        rt.check();
        let a = Number(angle);
        if (a > 544) a = ((a - 500) / 2000) * 180; // mikrosaniye olarak verilmiş
        this.a = Math.max(0, Math.min(180, Math.round(a)));
        if (this.p >= 0) {
          rt.pins[this.p].servo = this.a;
          rt.dirty();
        }
      }
      writeMicroseconds(us: number) {
        this.write(((Number(us) - 500) / 2000) * 180);
      }
      read() {
        return this.a;
      }
      attached() {
        return this.p >= 0;
      }
      detach() {
        if (this.p >= 0) rt.pins[this.p].servo = null;
        this.p = -1;
        rt.dirty();
      }
    }

    class LiquidCrystal_I2C {
      private st: LcdState;
      constructor(_addr?: number, cols = 16, rows = 2) {
        this.st = {
          cols: Number(cols) || 16,
          rows: Number(rows) || 2,
          buf: Array.from({ length: Number(rows) || 2 }, () => new Array(Number(cols) || 16).fill(" ")),
          col: 0,
          row: 0,
          backlight: false,
          on: false,
        };
        rt.lcd = this.st;
      }
      init() {
        this.st.on = true;
        rt.dirty();
      }
      begin() {
        this.st.on = true;
        rt.dirty();
      }
      backlight() {
        this.st.backlight = true;
        rt.dirty();
      }
      noBacklight() {
        this.st.backlight = false;
        rt.dirty();
      }
      setBacklight(v: number) {
        this.st.backlight = !!v;
        rt.dirty();
      }
      display() {
        this.st.on = true;
        rt.dirty();
      }
      noDisplay() {
        this.st.on = false;
        rt.dirty();
      }
      clear() {
        this.st.buf.forEach((r) => r.fill(" "));
        this.st.col = 0;
        this.st.row = 0;
        rt.dirty();
      }
      home() {
        this.st.col = 0;
        this.st.row = 0;
      }
      setCursor(c: number, r: number) {
        this.st.col = Math.max(0, Math.trunc(c));
        this.st.row = Math.max(0, Math.min(this.st.rows - 1, Math.trunc(r)));
      }
      print(x: unknown, f?: number) {
        rt.check();
        const s = rt.fmt(x, f);
        for (const ch of s) {
          if (this.st.col < this.st.cols) this.st.buf[this.st.row][this.st.col] = ch;
          this.st.col++;
        }
        rt.dirty();
        return s.length;
      }
    }

    const Serial = {
      begin() {},
      end() {},
      flush() {},
      print(x?: unknown, f?: number) {
        rt.check();
        rt.hooks.onSerial(rt.fmt(x, f));
      },
      println(x?: unknown, f?: number) {
        rt.check();
        rt.hooks.onSerial(rt.fmt(x, f) + "\n");
      },
      write(x: unknown) {
        rt.check();
        rt.hooks.onSerial(typeof x === "number" ? String.fromCharCode(x) : String(x));
      },
      available() {
        return rt.serialIn.length;
      },
      read() {
        if (!rt.serialIn) return -1;
        const c = rt.serialIn.charCodeAt(0);
        rt.serialIn = rt.serialIn.slice(1);
        return c;
      },
      peek() {
        return rt.serialIn ? rt.serialIn.charCodeAt(0) : -1;
      },
      readString() {
        const s = rt.serialIn;
        rt.serialIn = "";
        return s;
      },
      parseInt() {
        const mm = rt.serialIn.match(/-?\d+/);
        if (!mm) return 0;
        rt.serialIn = rt.serialIn.slice((mm.index ?? 0) + mm[0].length);
        return Number(mm[0]);
      },
      parseFloat() {
        const mm = rt.serialIn.match(/-?\d+(\.\d+)?/);
        if (!mm) return 0;
        rt.serialIn = rt.serialIn.slice((mm.index ?? 0) + mm[0].length);
        return Number(mm[0]);
      },
    };

    return {
      HIGH: 1,
      LOW: 0,
      INPUT: 0,
      OUTPUT: 1,
      INPUT_PULLUP: 2,
      LED_BUILTIN: 13,
      A0: 14,
      A1: 15,
      A2: 16,
      A3: 17,
      A4: 18,
      A5: 19,
      DEC: 10,
      HEX: 16,
      BIN: 2,
      OCT: 8,
      PI: Math.PI,
      HALF_PI: Math.PI / 2,
      TWO_PI: Math.PI * 2,
      DEG_TO_RAD: Math.PI / 180,
      RAD_TO_DEG: 180 / Math.PI,
      Serial,
      Servo,
      LiquidCrystal_I2C,
      __tick: () => rt.tick(),
      pinMode(p: number, mode: number) {
        rt.check();
        const s = rt.pins[rt.pin(p)];
        s.mode = mode === 1 ? 1 : mode === 2 ? 2 : 0;
        if (s.mode !== 1) {
          s.tone = null;
          s.pwm = null;
        }
        rt.dirty();
      },
      digitalWrite(p: number, v: number) {
        rt.check();
        const n = rt.pin(p);
        const s = rt.pins[n];
        const lvl = v ? 1 : 0;
        if (s.mode === 1) {
          s.level = lvl;
          s.pwm = null;
        } else {
          s.pullup = !!lvl;
        }
        if (lvl) rt.lastHigh[n] = performance.now();
        rt.dirty();
      },
      digitalRead(p: number) {
        rt.check();
        const n = rt.pin(p);
        const s = rt.pins[n];
        if (s.mode === 1) return s.level;
        const v = rt.hooks.solve()?.v(rt.hooks.pinKey(n));
        if (v == null) return s.mode === 2 || s.pullup ? 1 : 0;
        return v > 2.5 ? 1 : 0;
      },
      analogWrite(p: number, v: number) {
        rt.check();
        const s = rt.pins[rt.pin(p)];
        const val = Math.max(0, Math.min(255, Math.round(Number(v))));
        s.mode = 1;
        s.tone = null;
        if (val === 0 || val === 255) {
          s.pwm = null;
          s.level = val === 255 ? 1 : 0;
        } else {
          s.pwm = val / 255;
          s.level = val >= 128 ? 1 : 0;
        }
        rt.dirty();
      },
      analogRead(p: number) {
        rt.check();
        let n = Math.trunc(Number(p));
        if (n < 14) n += 14;
        n = rt.pin(n);
        const v = rt.hooks.solve()?.v(rt.hooks.pinKey(n));
        if (v == null) return 0;
        return Math.round((Math.max(0, Math.min(5, v)) / 5) * 1023);
      },
      tone(p: number, freq: number, dur?: number) {
        rt.check();
        const s = rt.pins[rt.pin(p)];
        s.mode = 1;
        s.tone = Math.max(31, Number(freq));
        const f = s.tone;
        rt.dirty();
        if (dur && dur > 0) {
          setTimeout(() => {
            if (!rt.stopped && s.tone === f) {
              s.tone = null;
              rt.dirty();
            }
          }, dur);
        }
      },
      noTone(p: number) {
        rt.check();
        rt.pins[rt.pin(p)].tone = null;
        rt.dirty();
      },
      async pulseIn(p: number) {
        rt.check();
        const n = rt.pin(p);
        await rt.tick();
        return rt.hooks.pulseIn(n, rt.lastHigh);
      },
      delay: (ms: number) => rt.sleep(Number(ms)),
      async delayMicroseconds(us: number) {
        if (us >= 1000) await rt.sleep(us / 1000);
        else await rt.tick();
      },
      millis: () => Math.floor(performance.now() - rt.start),
      micros: () => Math.floor((performance.now() - rt.start) * 1000),
      random(a: number, b?: number) {
        if (b === undefined) return Math.floor(Math.random() * a);
        return Math.floor(a + Math.random() * (b - a));
      },
      randomSeed() {},
      map: (x: number, a: number, b: number, c: number, d: number) => Math.trunc(((x - a) * (d - c)) / (b - a) + c),
      constrain: (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)),
      min: Math.min,
      max: Math.max,
      abs: Math.abs,
      sqrt: Math.sqrt,
      pow: Math.pow,
      sq: (x: number) => x * x,
      sin: Math.sin,
      cos: Math.cos,
      tan: Math.tan,
      round: Math.round,
      floor: Math.floor,
      ceil: Math.ceil,
      bitRead: (x: number, b: number) => (x >> b) & 1,
      isDigit: (c: number) => c >= 48 && c <= 57,
    };
  }

  static compile(code: string): { error: string } | { js: string; names: string[] } {
    const t = transpileArduino(code);
    if ("error" in t) return t;
    const dummy = new ArduinoRuntime({
      solve: () => null,
      pinKey: () => "",
      pulseIn: () => 0,
      onSerial: () => {},
      onDirty: () => {},
    });
    const names = Object.keys(dummy.api());
    try {
      new AsyncFunction(...names, t.js);
    } catch (e) {
      return { error: `Kod derlenemedi: ${(e as Error).message}` };
    }
    return { js: t.js, names };
  }

  async run(js: string) {
    const api = this.api();
    const names = Object.keys(api);
    const fn = new AsyncFunction(...names, js);
    try {
      const prog = (await fn(...names.map((n) => api[n]))) as { setup: AnyFn | null; loop: AnyFn | null };
      if (prog.setup) await prog.setup();
      while (!this.stopped) {
        if (prog.loop) await prog.loop();
        await this.tick();
      }
    } catch (e) {
      if (e === STOP) return;
      throw e;
    }
  }
}
