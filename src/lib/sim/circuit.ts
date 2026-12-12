// Devre çözücü: bağlantılardan düğümleri (net) çıkarır ve düğüm gerilimi analizi
// (nodal analysis) ile tüm gerilim/akımları hesaplar. LED'ler parça parça doğrusal
// diyot modeliyle, TMP36 gibi beslemeye bağlı kaynaklar iteratif olarak çözülür.

import {
  LED_COLORS,
  Part,
  PART_DEFS,
  Wire,
  arduinoPinId,
  breadboardGroups,
  pinWorld,
} from "./parts";

export interface PinState {
  mode: 0 | 1 | 2; // 0 INPUT, 1 OUTPUT, 2 INPUT_PULLUP
  level: 0 | 1;
  pwm: number | null; // 0..1
  tone: number | null; // Hz
  servo: number | null; // derece
  pullup: boolean;
}

export const key = (partId: string, pinId: string) => `${partId}:${pinId}`;

export class Netlist {
  private parent = new Map<string, string>();
  readonly ground: string | null;
  readonly arduino: Part | null;

  constructor(readonly parts: Part[], wires: Wire[]) {
    const byId = new Map(parts.map((p) => [p.id, p]));
    this.arduino = parts.find((p) => p.type === "arduino") ?? null;

    // 1) Bacakların soketlere (breadboard delikleri / Arduino başlıkları) takılması
    const sockets = new Map<string, string>();
    for (const p of parts) {
      if (!PART_DEFS[p.type].socket) continue;
      for (const pin of PART_DEFS[p.type].pins) {
        const w = pinWorld(p, pin.id);
        if (w) sockets.set(`${Math.round(w.x)},${Math.round(w.y)}`, key(p.id, pin.id));
      }
    }
    for (const p of parts) {
      if (PART_DEFS[p.type].socket) continue;
      for (const pin of PART_DEFS[p.type].pins) {
        const w = pinWorld(p, pin.id);
        if (!w) continue;
        const s = sockets.get(`${Math.round(w.x)},${Math.round(w.y)}`);
        if (s) this.union(key(p.id, pin.id), s);
      }
    }

    // 2) Kablolar
    for (const w of wires) {
      if (byId.has(w.a.c) && byId.has(w.b.c)) this.union(key(w.a.c, w.a.p), key(w.b.c, w.b.p));
    }

    // 3) Parça içi bağlantılar
    for (const p of parts) {
      const k = (pin: string) => key(p.id, pin);
      if (p.type === "breadboard") {
        for (const g of breadboardGroups()) for (let i = 1; i < g.length; i++) this.union(k(g[0]), k(g[i]));
      } else if (p.type === "arduino") {
        this.union(k("GND"), k("GND_2"));
        this.union(k("GND"), k("GND_3"));
      } else if (p.type === "button") {
        this.union(k("1a"), k("1b"));
        this.union(k("2a"), k("2b"));
        if (p.props.pressed) this.union(k("1a"), k("2a"));
      } else if (p.type === "slide_switch") {
        this.union(k("COM"), k(Number(p.props.pos) === 1 ? "T2" : "T1"));
      }
    }

    this.ground = this.arduino ? this.find(key(this.arduino.id, "GND")) : null;
  }

  find(k: string): string {
    let r = k;
    while (this.parent.has(r) && this.parent.get(r) !== r) r = this.parent.get(r)!;
    // yol sıkıştırma
    let c = k;
    while (this.parent.has(c) && this.parent.get(c) !== r) {
      const n = this.parent.get(c)!;
      this.parent.set(c, r);
      c = n;
    }
    return r;
  }

  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return;
    if (!this.parent.has(ra)) this.parent.set(ra, ra);
    this.parent.set(rb, ra);
    if (!this.parent.has(rb)) this.parent.set(rb, ra);
  }

  same(a: string, b: string) {
    return this.find(a) === this.find(b);
  }
}

type El =
  | { k: "R"; a: number; b: number; r: number }
  | { k: "V"; p: number; n: number; v: number; r: number }
  | { k: "D"; a: number; b: number; vf: number; ron: number; id: string }
  | { k: "SV"; p: number; n: number; v: number; r: number; sp: number; sn: number; th: number; id: string };

export interface Solution {
  v(k: string): number | null;
  diff(k1: string, k2: string): number | null;
  current: Map<string, number>; // diyot akımları (A), id -> akım
  powered: Map<string, boolean>;
}

const GMIN = 1e-9;

function solveLinear(A: Float64Array[], b: Float64Array): Float64Array<ArrayBufferLike> {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let piv = c;
    let best = Math.abs(A[c][c]);
    for (let r = c + 1; r < n; r++) {
      const v = Math.abs(A[r][c]);
      if (v > best) {
        best = v;
        piv = r;
      }
    }
    if (best < 1e-18) continue;
    if (piv !== c) {
      [A[c], A[piv]] = [A[piv], A[c]];
      const t = b[c];
      b[c] = b[piv];
      b[piv] = t;
    }
    const d = A[c][c];
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / d;
      if (f === 0) continue;
      const Ar = A[r];
      const Ac = A[c];
      for (let j = c; j < n; j++) Ar[j] -= f * Ac[j];
      b[r] -= f * b[c];
    }
  }
  const x = new Float64Array(n);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let j = r + 1; j < n; j++) s -= A[r][j] * x[j];
    x[r] = Math.abs(A[r][r]) < 1e-18 ? 0 : s / A[r][r];
  }
  return x;
}

export function ldrResistance(light: number) {
  // aydınlık (1) ≈ 500 Ω, karanlık (0) ≈ 200 kΩ
  return 500 * Math.pow(400, 1 - Math.min(1, Math.max(0, light)));
}

export function solveCircuit(net: Netlist, pins: PinState[] | null, burned: Set<string>): Solution {
  const idx = new Map<string, number>();
  const node = (k: string): number => {
    const r = net.find(k);
    if (r === net.ground) return -1;
    let i = idx.get(r);
    if (i === undefined) {
      i = idx.size;
      idx.set(r, i);
    }
    return i;
  };
  const els: El[] = [];
  const V = (p: number, n: number, v: number, r: number) => els.push({ k: "V", p, n, v, r });
  const R = (a: number, b: number, r: number) => els.push({ k: "R", a, b, r: Math.max(1e-3, r) });

  const ard = net.arduino;
  if (ard && pins) {
    const K = (pid: string) => key(ard.id, pid);
    V(node(K("5V")), -1, 5, 0.05);
    V(node(K("3V3")), -1, 3.3, 0.05);
    V(node(K("VIN")), -1, 5, 0.1);
    for (let n = 0; n < 20; n++) {
      const st = pins[n];
      const pid = arduinoPinId(n);
      if (st.mode === 1) {
        const lvl = st.tone != null ? 5 : st.pwm != null ? 5 * st.pwm : st.level * 5;
        V(node(K(pid)), -1, lvl, 25);
      } else if (st.mode === 2 || st.pullup) {
        V(node(K(pid)), -1, 5, 35000);
      }
    }
  }

  for (const p of net.parts) {
    const k = (pin: string) => key(p.id, pin);
    switch (p.type) {
      case "resistor":
        R(node(k("T1")), node(k("T2")), Number(p.props.ohms) || 0.01);
        break;
      case "potentiometer": {
        const total = (Number(p.props.kohm) || 10) * 1000;
        const pos = Math.min(1, Math.max(0, Number(p.props.pos)));
        R(node(k("T1")), node(k("W")), Math.max(1, total * pos));
        R(node(k("W")), node(k("T2")), Math.max(1, total * (1 - pos)));
        break;
      }
      case "ldr":
        R(node(k("T1")), node(k("T2")), ldrResistance(Number(p.props.light)));
        break;
      case "led": {
        if (burned.has(p.id)) break;
        const vf = LED_COLORS[String(p.props.color)]?.vf ?? 1.8;
        els.push({ k: "D", a: node(k("A")), b: node(k("K")), vf, ron: 10, id: p.id });
        break;
      }
      case "rgb_led": {
        const kk = node(k("K"));
        if (!burned.has(`${p.id}:r`)) els.push({ k: "D", a: node(k("R")), b: kk, vf: 2.0, ron: 10, id: `${p.id}:r` });
        if (!burned.has(`${p.id}:g`)) els.push({ k: "D", a: node(k("G")), b: kk, vf: 3.0, ron: 10, id: `${p.id}:g` });
        if (!burned.has(`${p.id}:b`)) els.push({ k: "D", a: node(k("B")), b: kk, vf: 3.0, ron: 10, id: `${p.id}:b` });
        break;
      }
      case "buzzer":
        R(node(k("POS")), node(k("NEG")), 1000);
        break;
      case "dc_motor":
        R(node(k("T1")), node(k("T2")), 25);
        break;
      case "servo":
        R(node(k("VCC")), node(k("GND")), 2000);
        break;
      case "ultrasonic":
      case "lcd_i2c":
        R(node(k("VCC")), node(k("GND")), 5000);
        break;
      case "temp_sensor": {
        const vcc = node(k("VCC"));
        const gnd = node(k("GND"));
        R(vcc, gnd, 50000);
        const t = Number(p.props.temp);
        els.push({ k: "SV", p: node(k("VOUT")), n: gnd, v: (t + 50) / 100, r: 100, sp: vcc, sn: gnd, th: 2.7, id: p.id });
        break;
      }
      case "battery_9v":
        V(node(k("POS")), node(k("NEG")), 9, 0.5);
        break;
      case "multimeter":
        R(node(k("POS")), node(k("COM")), p.props.mode === "A" ? 0.01 : 1e7);
        break;
    }
  }

  const n = idx.size;
  let x: Float64Array<ArrayBufferLike> = new Float64Array(n);
  const state = new Map<string, boolean>();
  const at = (i: number) => (i < 0 ? 0 : x[i]);

  for (let iter = 0; iter < 30 && n > 0; iter++) {
    const A = Array.from({ length: n }, () => new Float64Array(n));
    const b = new Float64Array(n);
    const G = (a: number, c: number, g: number) => {
      if (a >= 0) A[a][a] += g;
      if (c >= 0) A[c][c] += g;
      if (a >= 0 && c >= 0) {
        A[a][c] -= g;
        A[c][a] -= g;
      }
    };
    const I = (a: number, i: number) => {
      if (a >= 0) b[a] += i;
    };
    const norton = (p: number, q: number, v: number, r: number) => {
      G(p, q, 1 / r);
      I(p, v / r);
      I(q, -v / r);
    };
    for (let i = 0; i < n; i++) A[i][i] += GMIN;
    for (const e of els) {
      if (e.k === "R") G(e.a, e.b, 1 / e.r);
      else if (e.k === "V") norton(e.p, e.n, e.v, e.r);
      else if (e.k === "D") {
        if (state.get(e.id)) norton(e.a, e.b, e.vf, e.ron);
        else G(e.a, e.b, GMIN);
      } else if (e.k === "SV") {
        if (state.get(e.id)) norton(e.p, e.n, e.v, e.r);
      }
    }
    x = solveLinear(A, b);

    let changed = false;
    for (const e of els) {
      if (e.k === "D") {
        const vd = at(e.a) - at(e.b);
        const on = state.get(e.id) ?? false;
        if (!on && vd > e.vf + 1e-6) {
          state.set(e.id, true);
          changed = true;
        } else if (on && (vd - e.vf) / e.ron < -1e-9) {
          state.set(e.id, false);
          changed = true;
        }
      } else if (e.k === "SV") {
        const want = at(e.sp) - at(e.sn) > e.th;
        if (want !== (state.get(e.id) ?? false)) {
          state.set(e.id, want);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  const current = new Map<string, number>();
  const powered = new Map<string, boolean>();
  for (const e of els) {
    if (e.k === "D") current.set(e.id, state.get(e.id) ? Math.max(0, (at(e.a) - at(e.b) - e.vf) / e.ron) : 0);
    if (e.k === "SV") powered.set(e.id, state.get(e.id) ?? false);
  }

  const v = (k: string): number | null => {
    const r = net.find(k);
    if (r === net.ground) return 0;
    const i = idx.get(r);
    return i === undefined ? null : x[i];
  };
  return {
    v,
    diff: (k1, k2) => {
      const a = v(k1);
      const c = v(k2);
      return a == null || c == null ? null : a - c;
    },
    current,
    powered,
  };
}

// ---------- Görsel durum çıkarımı ----------
export interface PartVisual {
  b?: number; // LED parlaklığı 0..1
  mA?: number;
  burned?: boolean;
  rgb?: [number, number, number];
  angle?: number;
  speed?: number;
  freq?: number;
  lcd?: string[] | null;
  lcdOn?: boolean;
  meter?: string;
  on?: boolean;
  l13?: boolean;
}

export interface LcdState {
  cols: number;
  rows: number;
  buf: string[][];
  col: number;
  row: number;
  backlight: boolean;
  on: boolean;
}

export const LED_MAX_A = 0.03;

export function computeVisuals(
  net: Netlist,
  sol: Solution,
  pins: PinState[] | null,
  burned: Set<string>,
  lcd: LcdState | null,
): Record<string, PartVisual> {
  const out: Record<string, PartVisual> = {};
  const ard = net.arduino;
  const ardKey = (n: number) => (ard ? key(ard.id, arduinoPinId(n)) : "");
  const pinOnNet = (k: string, pred: (s: PinState) => boolean): PinState | null => {
    if (!ard || !pins) return null;
    for (let n = 0; n < 20; n++) if (pred(pins[n]) && net.same(k, ardKey(n))) return pins[n];
    return null;
  };

  for (const p of net.parts) {
    const k = (pin: string) => key(p.id, pin);
    switch (p.type) {
      case "arduino":
        out[p.id] = { on: !!pins, l13: !!pins && pins[13].mode === 1 && (pins[13].level === 1 || (pins[13].pwm ?? 0) > 0.05) };
        break;
      case "led": {
        const i = sol.current.get(p.id) ?? 0;
        out[p.id] = { b: Math.min(1, i / 0.015), mA: i * 1000, burned: burned.has(p.id) };
        break;
      }
      case "rgb_led": {
        const c = (s: string) => Math.min(1, (sol.current.get(`${p.id}:${s}`) ?? 0) / 0.015);
        out[p.id] = {
          rgb: [c("r"), c("g"), c("b")],
          burned: burned.has(`${p.id}:r`) || burned.has(`${p.id}:g`) || burned.has(`${p.id}:b`),
        };
        break;
      }
      case "buzzer": {
        const dv = sol.diff(k("POS"), k("NEG"));
        const toner = pinOnNet(k("POS"), (s) => s.mode === 1 && s.tone != null) ?? pinOnNet(k("NEG"), (s) => s.mode === 1 && s.tone != null);
        out[p.id] = { freq: dv != null && Math.abs(dv) > 1.5 && toner ? toner.tone! : 0 };
        break;
      }
      case "servo": {
        const dv = sol.diff(k("VCC"), k("GND"));
        const sig = pinOnNet(k("SIG"), (s) => s.servo != null);
        out[p.id] = { angle: dv != null && dv > 4 && sig ? sig.servo! : undefined, on: dv != null && dv > 4 };
        break;
      }
      case "dc_motor": {
        const dv = sol.diff(k("T1"), k("T2")) ?? 0;
        out[p.id] = { speed: Math.abs(dv) < 0.3 ? 0 : Math.max(-1, Math.min(1, dv / 5)) };
        break;
      }
      case "lcd_i2c": {
        const dv = sol.diff(k("VCC"), k("GND"));
        const ok = ard ? net.same(k("SDA"), key(ard.id, "A4")) && net.same(k("SCL"), key(ard.id, "A5")) : false;
        const powered = dv != null && dv > 4;
        out[p.id] = {
          on: powered,
          lcdOn: powered && !!lcd?.backlight,
          lcd: powered && ok && lcd?.on ? lcd.buf.map((r) => r.join("")) : null,
        };
        break;
      }
      case "multimeter": {
        const dv = sol.diff(k("POS"), k("COM"));
        if (p.props.mode === "A") {
          const ia = dv == null ? 0 : dv / 0.01;
          out[p.id] = { meter: Math.abs(ia) < 1 ? `${(ia * 1000).toFixed(1)} mA` : `${ia.toFixed(2)} A` };
        } else {
          out[p.id] = { meter: `${(dv ?? 0).toFixed(2)} V` };
        }
        break;
      }
      case "ultrasonic":
      case "temp_sensor": {
        const dv = sol.diff(k("VCC"), k("GND"));
        out[p.id] = { on: dv != null && dv > 4 };
        break;
      }
    }
  }
  return out;
}

/** pulseIn(echoPin) için: ECHO pini bu Arduino pinine bağlı, beslenen ve tetiklenmiş bir HC-SR04 arar */
export function ultrasonicEchoMicros(
  net: Netlist,
  sol: Solution,
  echoPin: number,
  lastHigh: number[],
): number {
  const ard = net.arduino;
  if (!ard) return 0;
  const echoKey = key(ard.id, arduinoPinId(echoPin));
  const now = performance.now();
  for (const p of net.parts) {
    if (p.type !== "ultrasonic") continue;
    if (!net.same(key(p.id, "ECHO"), echoKey)) continue;
    const dv = sol.diff(key(p.id, "VCC"), key(p.id, "GND"));
    if (dv == null || dv < 4) continue;
    let triggered = false;
    for (let n = 0; n < 20; n++) {
      if (now - lastHigh[n] < 200 && net.same(key(p.id, "TRIG"), key(ard.id, arduinoPinId(n)))) triggered = true;
    }
    if (!triggered) continue;
    const cm = Math.min(336, Math.max(2, Number(p.props.cm)));
    return cm / 0.01723;
  }
  return 0;
}
