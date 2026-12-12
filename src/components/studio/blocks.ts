// Tinkercad tarzı blok kategorileri ve Arduino C++ üreteci (Blockly 13).
/* eslint-disable @typescript-eslint/no-explicit-any */

type BlocklyNS = typeof import("blockly");

export const CAT = {
  output: "#4C97FF",
  input: "#9966FF",
  notation: "#8B8B8B",
  control: "#FFAB19",
  math: "#59C059",
  variables: "#FF8C1A",
};

const DIGITAL = Array.from({ length: 14 }, (_, i) => [String(i), String(i)]);
const PWM = ["3", "5", "6", "9", "10", "11"].map((p) => [p, p]);
const ANALOG = ["A0", "A1", "A2", "A3", "A4", "A5"].map((p) => [p, p]);
const HL = [
  ["YÜKSEK", "HIGH"],
  ["ALÇAK", "LOW"],
];

const O = { ATOMIC: 0, UNARY: 2, MULT: 3, ADD: 4, REL: 6, EQ: 7, AND: 11, OR: 12, NONE: 99 };

const num = (n: number) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const txt = (t: string) => ({ shadow: { type: "text", fields: { TEXT: t } } });

export const TOOLBOX = {
  kind: "categoryToolbox",
  contents: [
    {
      kind: "category",
      name: "Çıkış",
      colour: CAT.output,
      contents: [
        { kind: "block", type: "rk_builtin_led" },
        { kind: "block", type: "rk_digital_write" },
        { kind: "block", type: "rk_analog_write", inputs: { VALUE: num(0) } },
        { kind: "block", type: "rk_servo", inputs: { ANGLE: num(0) } },
        { kind: "block", type: "rk_tone", inputs: { NOTE: num(60), SECS: num(1) } },
        { kind: "block", type: "rk_no_tone" },
        { kind: "block", type: "rk_serial_print", inputs: { TEXT: txt("hello world") } },
        { kind: "block", type: "rk_rgb", inputs: { R: num(255), G: num(0), B: num(0) } },
        { kind: "label", text: "LCD 16x2 (I2C)" },
        { kind: "block", type: "rk_lcd_init" },
        { kind: "block", type: "rk_lcd_print", inputs: { TEXT: txt("Merhaba!") } },
        { kind: "block", type: "rk_lcd_cursor", inputs: { COL: num(0), ROW: num(0) } },
        { kind: "block", type: "rk_lcd_clear" },
      ],
    },
    {
      kind: "category",
      name: "Giriş",
      colour: CAT.input,
      contents: [
        { kind: "block", type: "rk_digital_read" },
        { kind: "block", type: "rk_analog_read" },
        { kind: "block", type: "rk_ultrasonic" },
        { kind: "block", type: "rk_temp" },
        { kind: "block", type: "rk_serial_available" },
        { kind: "block", type: "rk_serial_read" },
        { kind: "block", type: "rk_millis" },
      ],
    },
    {
      kind: "category",
      name: "Gösterim",
      colour: CAT.notation,
      contents: [{ kind: "block", type: "rk_comment" }],
    },
    {
      kind: "category",
      name: "Kontrol",
      colour: CAT.control,
      contents: [
        { kind: "block", type: "rk_on_start" },
        { kind: "block", type: "rk_forever" },
        { kind: "block", type: "rk_wait", inputs: { SECS: num(1) } },
        { kind: "block", type: "controls_repeat_ext", inputs: { TIMES: num(10) } },
        { kind: "block", type: "controls_whileUntil" },
        { kind: "block", type: "controls_for", inputs: { FROM: num(1), TO: num(10), BY: num(1) } },
        { kind: "block", type: "controls_if" },
        { kind: "block", type: "controls_if", extraState: { hasElse: true } },
      ],
    },
    {
      kind: "category",
      name: "Matematik",
      colour: CAT.math,
      contents: [
        { kind: "block", type: "math_number", fields: { NUM: 0 } },
        { kind: "block", type: "math_arithmetic", inputs: { A: num(1), B: num(1) } },
        { kind: "block", type: "math_modulo", inputs: { DIVIDEND: num(10), DIVISOR: num(3) } },
        { kind: "block", type: "logic_compare", inputs: { B: num(0) } },
        { kind: "block", type: "logic_operation" },
        { kind: "block", type: "logic_negate" },
        { kind: "block", type: "logic_boolean" },
        { kind: "block", type: "rk_high_low" },
        { kind: "block", type: "math_random_int", inputs: { FROM: num(1), TO: num(10) } },
        { kind: "block", type: "rk_map", inputs: { FROM_LOW: num(0), FROM_HIGH: num(1023), TO_LOW: num(0), TO_HIGH: num(180) } },
        { kind: "block", type: "rk_constrain", inputs: { LOW: num(0), HIGH: num(100) } },
        { kind: "block", type: "text", fields: { TEXT: "" } },
      ],
    },
    { kind: "category", name: "Değişkenler", colour: CAT.variables, custom: "VARIABLE" },
  ],
};

export const DEFAULT_BLOCKS = {
  blocks: {
    languageVersion: 0,
    blocks: [
      { type: "rk_on_start", x: 30, y: 30 },
      {
        type: "rk_forever",
        x: 30,
        y: 130,
        inputs: {
          DO: {
            block: {
              type: "rk_builtin_led",
              fields: { STATE: "HIGH" },
              next: {
                block: {
                  type: "rk_wait",
                  fields: { UNIT: "S" },
                  inputs: { SECS: num(1) },
                  next: {
                    block: {
                      type: "rk_builtin_led",
                      fields: { STATE: "LOW" },
                      next: { block: { type: "rk_wait", fields: { UNIT: "S" }, inputs: { SECS: num(1) } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ],
  },
};

let registered = false;
let generator: any = null;

export function sanitizeVar(name: string) {
  const map: Record<string, string> = { ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I", ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U" };
  let s = name.replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => map[c]).replace(/[^A-Za-z0-9_]/g, "_");
  if (/^\d/.test(s)) s = `_${s}`;
  return s || "degisken";
}

function register(Blockly: BlocklyNS) {
  if (registered) return;
  registered = true;

  const stmt = { previousStatement: null, nextStatement: null };
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: "rk_on_start",
      message0: "başlangıçta %1 %2",
      args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }],
      colour: CAT.control,
      hat: "cap",
      tooltip: "İçindeki bloklar Arduino açıldığında yalnızca bir kez çalışır (setup).",
    },
    {
      type: "rk_forever",
      message0: "süresiz %1 %2",
      args0: [{ type: "input_dummy" }, { type: "input_statement", name: "DO" }],
      colour: CAT.control,
      hat: "cap",
      tooltip: "İçindeki bloklar sürekli tekrar eder (loop).",
    },
    {
      type: "rk_builtin_led",
      message0: "yerleşik LED'i %1 olarak ayarla",
      args0: [{ type: "field_dropdown", name: "STATE", options: HL }],
      ...stmt,
      colour: CAT.output,
      tooltip: "Kart üzerindeki 'L' LED'ini (pin 13) yakar veya söndürür.",
    },
    {
      type: "rk_digital_write",
      message0: "%1 pinini %2 değerine ayarla",
      args0: [
        { type: "field_dropdown", name: "PIN", options: DIGITAL },
        { type: "field_dropdown", name: "STATE", options: HL },
      ],
      ...stmt,
      colour: CAT.output,
      tooltip: "Dijital pini YÜKSEK (5V) veya ALÇAK (0V) yapar.",
    },
    {
      type: "rk_analog_write",
      message0: "%1 pinini %2 değerine ayarla",
      args0: [
        { type: "field_dropdown", name: "PIN", options: PWM },
        { type: "input_value", name: "VALUE", check: "Number" },
      ],
      inputsInline: true,
      ...stmt,
      colour: CAT.output,
      tooltip: "PWM pinine 0–255 arası değer yazar (LED parlaklığı, motor hızı).",
    },
    {
      type: "rk_servo",
      message0: "%1 pinindeki servoyu %2 derece döndür",
      args0: [
        { type: "field_dropdown", name: "PIN", options: DIGITAL, value: "9" },
        { type: "input_value", name: "ANGLE", check: "Number" },
      ],
      inputsInline: true,
      ...stmt,
      colour: CAT.output,
      tooltip: "Servo motoru 0–180 derece arasında verilen açıya döndürür.",
    },
    {
      type: "rk_tone",
      message0: "%1 pinindeki hoparlörü %2 tonunda %3 saniye çal",
      args0: [
        { type: "field_dropdown", name: "PIN", options: DIGITAL },
        { type: "input_value", name: "NOTE", check: "Number" },
        { type: "input_value", name: "SECS", check: "Number" },
      ],
      inputsInline: true,
      ...stmt,
      colour: CAT.output,
      tooltip: "Piezo hoparlörde nota çalar. Ton MIDI nota numarasıdır (60 = Do, 262 Hz).",
    },
    {
      type: "rk_no_tone",
      message0: "%1 pinindeki hoparlörü kapat",
      args0: [{ type: "field_dropdown", name: "PIN", options: DIGITAL }],
      ...stmt,
      colour: CAT.output,
    },
    {
      type: "rk_serial_print",
      message0: "%1 seri monitöre %2 yazdır",
      args0: [
        { type: "input_value", name: "TEXT" },
        {
          type: "field_dropdown",
          name: "NL",
          options: [
            ["yeni satırla", "NL"],
            ["yeni satır olmadan", "NONL"],
          ],
        },
      ],
      inputsInline: true,
      ...stmt,
      colour: CAT.output,
      tooltip: "Seri monitöre metin veya sayı yazar (9600 baud).",
    },
    {
      type: "rk_rgb",
      message0: "RGB LED'i ayarla: kırmızı pin %1 yeşil pin %2 mavi pin %3 renk R %4 G %5 B %6",
      args0: [
        { type: "field_dropdown", name: "PR", options: PWM, value: "11" },
        { type: "field_dropdown", name: "PG", options: PWM, value: "10" },
        { type: "field_dropdown", name: "PB", options: PWM, value: "9" },
        { type: "input_value", name: "R", check: "Number" },
        { type: "input_value", name: "G", check: "Number" },
        { type: "input_value", name: "B", check: "Number" },
      ],
      inputsInline: true,
      ...stmt,
      colour: CAT.output,
    },
    { type: "rk_lcd_init", message0: "LCD'yi başlat (I2C 0x27, 16x2)", ...stmt, colour: CAT.output },
    {
      type: "rk_lcd_print",
      message0: "LCD'ye yazdır %1",
      args0: [{ type: "input_value", name: "TEXT" }],
      ...stmt,
      colour: CAT.output,
    },
    {
      type: "rk_lcd_cursor",
      message0: "LCD imlecini sütun %1 satır %2 konumuna getir",
      args0: [
        { type: "input_value", name: "COL", check: "Number" },
        { type: "input_value", name: "ROW", check: "Number" },
      ],
      inputsInline: true,
      ...stmt,
      colour: CAT.output,
    },
    { type: "rk_lcd_clear", message0: "LCD'yi temizle", ...stmt, colour: CAT.output },
    {
      type: "rk_digital_read",
      message0: "%1 dijital pinini oku",
      args0: [{ type: "field_dropdown", name: "PIN", options: DIGITAL, value: "2" }],
      output: "Number",
      colour: CAT.input,
      tooltip: "Pindeki dijital değeri okur: 1 (YÜKSEK) veya 0 (ALÇAK).",
    },
    {
      type: "rk_analog_read",
      message0: "%1 analog pinini oku",
      args0: [{ type: "field_dropdown", name: "PIN", options: ANALOG }],
      output: "Number",
      colour: CAT.input,
      tooltip: "0–5V gerilimi 0–1023 arası sayı olarak okur.",
    },
    {
      type: "rk_ultrasonic",
      message0: "ultrasonik mesafe sensörünü oku: tetikleme pini %1 yankı pini %2 birim %3",
      args0: [
        { type: "field_dropdown", name: "TRIG", options: DIGITAL, value: "7" },
        { type: "field_dropdown", name: "ECHO", options: DIGITAL, value: "6" },
        {
          type: "field_dropdown",
          name: "UNIT",
          options: [
            ["cm", "CM"],
            ["inç", "INCH"],
          ],
        },
      ],
      output: "Number",
      colour: CAT.input,
    },
    {
      type: "rk_temp",
      message0: "%1 pinindeki sıcaklık sensörünü °C olarak oku",
      args0: [{ type: "field_dropdown", name: "PIN", options: ANALOG }],
      output: "Number",
      colour: CAT.input,
    },
    { type: "rk_serial_available", message0: "seri monitörden okunabilecek bayt sayısı", output: "Number", colour: CAT.input },
    { type: "rk_serial_read", message0: "seri monitörden oku", output: "Number", colour: CAT.input },
    { type: "rk_millis", message0: "geçen süre (milisaniye)", output: "Number", colour: CAT.input },
    {
      type: "rk_comment",
      message0: "açıklama %1",
      args0: [{ type: "field_input", name: "TEXT", text: "Açıklamanızı buraya yazın" }],
      ...stmt,
      colour: CAT.notation,
    },
    {
      type: "rk_wait",
      message0: "bekle %1 %2",
      args0: [
        { type: "input_value", name: "SECS", check: "Number" },
        {
          type: "field_dropdown",
          name: "UNIT",
          options: [
            ["saniye", "S"],
            ["milisaniye", "MS"],
          ],
        },
      ],
      inputsInline: true,
      ...stmt,
      colour: CAT.control,
    },
    {
      type: "rk_high_low",
      message0: "%1",
      args0: [{ type: "field_dropdown", name: "STATE", options: HL }],
      output: "Number",
      colour: CAT.math,
    },
    {
      type: "rk_map",
      message0: "%1 değerini %2 – %3 aralığından %4 – %5 aralığına eşle",
      args0: [
        { type: "input_value", name: "VALUE", check: "Number" },
        { type: "input_value", name: "FROM_LOW", check: "Number" },
        { type: "input_value", name: "FROM_HIGH", check: "Number" },
        { type: "input_value", name: "TO_LOW", check: "Number" },
        { type: "input_value", name: "TO_HIGH", check: "Number" },
      ],
      inputsInline: true,
      output: "Number",
      colour: CAT.math,
    },
    {
      type: "rk_constrain",
      message0: "%1 değerini %2 ile %3 arasında sınırla",
      args0: [
        { type: "input_value", name: "VALUE", check: "Number" },
        { type: "input_value", name: "LOW", check: "Number" },
        { type: "input_value", name: "HIGH", check: "Number" },
      ],
      inputsInline: true,
      output: "Number",
      colour: CAT.math,
    },
  ]);

  // Yerleşik blokları Tinkercad renklerine boya
  const recolor = (type: string, colour: string) => {
    const def = (Blockly.Blocks as any)[type];
    if (!def) return;
    const orig = def.init;
    def.init = function (this: any) {
      orig.call(this);
      this.setColour(colour);
    };
  };
  ["controls_if", "controls_repeat_ext", "controls_whileUntil", "controls_for"].forEach((t) => recolor(t, CAT.control));
  ["math_number", "math_arithmetic", "math_modulo", "logic_compare", "logic_operation", "logic_negate", "logic_boolean", "math_random_int", "text"].forEach(
    (t) => recolor(t, CAT.math),
  );
  ["variables_get", "variables_set", "math_change"].forEach((t) => recolor(t, CAT.variables));

  // ---------- Arduino C++ üreteci ----------
  const g: any = new Blockly.CodeGenerator("Arduino");
  g.INDENT = "  ";
  g.init = function () {
    this.definitions_ = Object.create(null);
    this.setups_ = Object.create(null);
    this.functions_ = Object.create(null);
    this.loopIdx_ = 0;
    this.isInitialized = true;
  };
  g.scrub_ = function (block: any, code: string, thisOnly?: boolean) {
    const next = block.nextConnection && block.nextConnection.targetBlock();
    return code + (thisOnly || !next ? "" : this.blockToCode(next));
  };
  const val = (b: any, name: string, order: number, def = "0") => g.valueToCode(b, name, order) || def;
  const pinOut = (pin: string) => (g.setups_[`pin_${pin}`] = `pinMode(${pin}, OUTPUT);`);
  const varName = (b: any) => sanitizeVar(b.getField("VAR").getText());

  const F = g.forBlock as Record<string, (b: any) => any>;
  F.rk_on_start = () => "";
  F.rk_forever = () => "";
  F.rk_builtin_led = (b) => {
    g.setups_.pin_builtin = "pinMode(LED_BUILTIN, OUTPUT);";
    return `digitalWrite(LED_BUILTIN, ${b.getFieldValue("STATE")});\n`;
  };
  F.rk_digital_write = (b) => {
    const pin = b.getFieldValue("PIN");
    pinOut(pin);
    return `digitalWrite(${pin}, ${b.getFieldValue("STATE")});\n`;
  };
  F.rk_analog_write = (b) => {
    const pin = b.getFieldValue("PIN");
    pinOut(pin);
    return `analogWrite(${pin}, ${val(b, "VALUE", O.NONE)});\n`;
  };
  F.rk_servo = (b) => {
    const pin = b.getFieldValue("PIN");
    g.definitions_.inc_servo = "#include <Servo.h>";
    g.definitions_[`servo_${pin}`] = `Servo servo_${pin};`;
    g.setups_[`servo_${pin}`] = `servo_${pin}.attach(${pin}, 500, 2500);`;
    return `servo_${pin}.write(${val(b, "ANGLE", O.NONE)});\n`;
  };
  F.rk_tone = (b) => {
    const pin = b.getFieldValue("PIN");
    const note = val(b, "NOTE", O.NONE, "60");
    const secs = val(b, "SECS", O.MULT, "1");
    const n = Number(note);
    const freq = Number.isFinite(n) ? String(Math.round(440 * Math.pow(2, (n - 69) / 12))) : `440 * pow(2.0, (${note} - 69) / 12.0)`;
    const s = Number(secs);
    const ms = Number.isFinite(s) ? String(Math.round(s * 1000)) : `${secs} * 1000`;
    return `tone(${pin}, ${freq}, ${ms}); // ${note} tonunu ${secs} sn çal\n`;
  };
  F.rk_no_tone = (b) => `noTone(${b.getFieldValue("PIN")});\n`;
  F.rk_serial_print = (b) => {
    g.setups_.serial = "Serial.begin(9600);";
    const t = val(b, "TEXT", O.NONE, '""');
    return b.getFieldValue("NL") === "NL" ? `Serial.println(${t});\n` : `Serial.print(${t});\n`;
  };
  F.rk_rgb = (b) => {
    const pins = ["PR", "PG", "PB"].map((p) => b.getFieldValue(p));
    pins.forEach(pinOut);
    return `analogWrite(${pins[0]}, ${val(b, "R", O.NONE)});\nanalogWrite(${pins[1]}, ${val(b, "G", O.NONE)});\nanalogWrite(${pins[2]}, ${val(b, "B", O.NONE)});\n`;
  };
  const lcdDefs = () => {
    g.definitions_.inc_lcd = "#include <LiquidCrystal_I2C.h>";
    g.definitions_.lcd = "LiquidCrystal_I2C lcd(0x27, 16, 2);";
  };
  F.rk_lcd_init = () => {
    lcdDefs();
    return "lcd.init();\nlcd.backlight();\n";
  };
  F.rk_lcd_print = (b) => {
    lcdDefs();
    return `lcd.print(${val(b, "TEXT", O.NONE, '""')});\n`;
  };
  F.rk_lcd_cursor = (b) => {
    lcdDefs();
    return `lcd.setCursor(${val(b, "COL", O.NONE)}, ${val(b, "ROW", O.NONE)});\n`;
  };
  F.rk_lcd_clear = () => {
    lcdDefs();
    return "lcd.clear();\n";
  };
  F.rk_digital_read = (b) => {
    const pin = b.getFieldValue("PIN");
    g.setups_[`pin_${pin}`] = g.setups_[`pin_${pin}`] ?? `pinMode(${pin}, INPUT);`;
    return [`digitalRead(${pin})`, O.ATOMIC];
  };
  F.rk_analog_read = (b) => {
    const pin = b.getFieldValue("PIN");
    g.setups_[`pin_${pin}`] = `pinMode(${pin}, INPUT);`;
    return [`analogRead(${pin})`, O.ATOMIC];
  };
  F.rk_ultrasonic = (b) => {
    g.functions_.ultra = [
      "long readUltrasonicDistance(int triggerPin, int echoPin)",
      "{",
      "  pinMode(triggerPin, OUTPUT);  // Tetik pinini temizle",
      "  digitalWrite(triggerPin, LOW);",
      "  delayMicroseconds(2);",
      "  // Tetik pinini 10 mikrosaniye YÜKSEK yap",
      "  digitalWrite(triggerPin, HIGH);",
      "  delayMicroseconds(10);",
      "  digitalWrite(triggerPin, LOW);",
      "  pinMode(echoPin, INPUT);",
      "  // Yankı pinini oku, ses dalgasının yolculuk süresini mikrosaniye olarak döndür",
      "  return pulseIn(echoPin, HIGH);",
      "}",
    ].join("\n");
    const k = b.getFieldValue("UNIT") === "CM" ? "0.01723" : "0.006783";
    return [`${k} * readUltrasonicDistance(${b.getFieldValue("TRIG")}, ${b.getFieldValue("ECHO")})`, O.MULT];
  };
  F.rk_temp = (b) => [`-40 + 0.488155 * (analogRead(${b.getFieldValue("PIN")}) - 20)`, O.ADD];
  F.rk_serial_available = () => {
    g.setups_.serial = "Serial.begin(9600);";
    return ["Serial.available()", O.ATOMIC];
  };
  F.rk_serial_read = () => {
    g.setups_.serial = "Serial.begin(9600);";
    return ["Serial.read()", O.ATOMIC];
  };
  F.rk_millis = () => ["millis()", O.ATOMIC];
  F.rk_comment = (b) => `// ${String(b.getFieldValue("TEXT")).replace(/\n/g, " ")}\n`;
  F.rk_wait = (b) => {
    const v = val(b, "SECS", O.MULT, "1");
    const n = Number(v);
    if (b.getFieldValue("UNIT") === "MS") return `delay(${v}); // ${v} milisaniye bekle\n`;
    const ms = Number.isFinite(n) ? String(Math.round(n * 1000)) : `${v} * 1000`;
    return `delay(${ms}); // ${ms} milisaniye bekle\n`;
  };
  F.rk_high_low = (b) => [b.getFieldValue("STATE"), O.ATOMIC];
  F.rk_map = (b) => [
    `map(${val(b, "VALUE", O.NONE)}, ${val(b, "FROM_LOW", O.NONE)}, ${val(b, "FROM_HIGH", O.NONE)}, ${val(b, "TO_LOW", O.NONE)}, ${val(b, "TO_HIGH", O.NONE)})`,
    O.ATOMIC,
  ];
  F.rk_constrain = (b) => [`constrain(${val(b, "VALUE", O.NONE)}, ${val(b, "LOW", O.NONE)}, ${val(b, "HIGH", O.NONE)})`, O.ATOMIC];

  // Yerleşik bloklar
  F.math_number = (b) => {
    const n = Number(b.getFieldValue("NUM"));
    return [String(n), n < 0 ? O.UNARY : O.ATOMIC];
  };
  F.math_arithmetic = (b) => {
    const op = b.getFieldValue("OP");
    const ord: Record<string, [string, number]> = {
      ADD: [" + ", O.ADD],
      MINUS: [" - ", O.ADD],
      MULTIPLY: [" * ", O.MULT],
      DIVIDE: [" / ", O.MULT],
    };
    if (op === "POWER") return [`pow(${val(b, "A", O.NONE)}, ${val(b, "B", O.NONE)})`, O.ATOMIC];
    const [sym, o] = ord[op];
    return [`${val(b, "A", o)}${sym}${val(b, "B", o)}`, o];
  };
  F.math_modulo = (b) => [`${val(b, "DIVIDEND", O.MULT)} % ${val(b, "DIVISOR", O.MULT)}`, O.MULT];
  F.math_random_int = (b) => [`random(${val(b, "FROM", O.NONE)}, ${val(b, "TO", O.ADD)} + 1)`, O.ATOMIC];
  F.logic_compare = (b) => {
    const ops: Record<string, string> = { EQ: "==", NEQ: "!=", LT: "<", LTE: "<=", GT: ">", GTE: ">=" };
    const op = b.getFieldValue("OP");
    const o = op === "EQ" || op === "NEQ" ? O.EQ : O.REL;
    return [`${val(b, "A", o)} ${ops[op]} ${val(b, "B", o)}`, o];
  };
  F.logic_operation = (b) => {
    const and = b.getFieldValue("OP") === "AND";
    const o = and ? O.AND : O.OR;
    return [`${val(b, "A", o, "false")} ${and ? "&&" : "||"} ${val(b, "B", o, "false")}`, o];
  };
  F.logic_negate = (b) => [`!${val(b, "BOOL", O.UNARY, "true")}`, O.UNARY];
  F.logic_boolean = (b) => [b.getFieldValue("BOOL") === "TRUE" ? "true" : "false", O.ATOMIC];
  F.text = (b) => [JSON.stringify(String(b.getFieldValue("TEXT"))), O.ATOMIC];
  F.controls_if = (b) => {
    let n = 0;
    let code = "";
    do {
      const cond = val(b, `IF${n}`, O.NONE, "false");
      code += `${n > 0 ? " else " : ""}if (${cond}) {\n${g.statementToCode(b, `DO${n}`)}}`;
      n++;
    } while (b.getInput(`IF${n}`));
    if (b.getInput("ELSE")) code += ` else {\n${g.statementToCode(b, "ELSE")}}`;
    return `${code}\n`;
  };
  F.controls_repeat_ext = (b) => {
    const c = `counter${g.loopIdx_++ || ""}`;
    return `for (int ${c} = 0; ${c} < ${val(b, "TIMES", O.REL)}; ++${c}) {\n${g.statementToCode(b, "DO")}}\n`;
  };
  F.controls_whileUntil = (b) => {
    const until = b.getFieldValue("MODE") === "UNTIL";
    const cond = val(b, "BOOL", until ? O.UNARY : O.NONE, "false");
    return `while (${until ? `!(${cond})` : cond}) {\n${g.statementToCode(b, "DO")}}\n`;
  };
  F.controls_for = (b) => {
    const v = varName(b);
    return `for (${v} = ${val(b, "FROM", O.NONE)}; ${v} <= ${val(b, "TO", O.REL)}; ${v} += ${val(b, "BY", O.NONE, "1")}) {\n${g.statementToCode(b, "DO")}}\n`;
  };
  F.variables_get = (b) => [varName(b), O.ATOMIC];
  F.variables_set = (b) => `${varName(b)} = ${val(b, "VALUE", O.NONE)};\n`;
  F.math_change = (b) => `${varName(b)} += ${val(b, "DELTA", O.NONE, "1")};\n`;

  generator = g;
}

export function generateArduino(ws: any): string {
  const g = generator;
  g.init(ws);
  const tops: any[] = ws.getTopBlocks(true);
  const setupBody = tops.filter((b) => b.type === "rk_on_start").map((b) => g.statementToCode(b, "DO")).join("");
  const loopBody = tops.filter((b) => b.type === "rk_forever").map((b) => g.statementToCode(b, "DO")).join("");

  const vars: string[] = ws
    .getVariableMap()
    .getAllVariables()
    .map((v: any) => `int ${sanitizeVar(v.getName())} = 0;`);
  const defs: string[] = Object.values(g.definitions_);
  const includes = defs.filter((d) => d.startsWith("#"));
  const globals = defs.filter((d) => !d.startsWith("#"));
  const funcs: string[] = Object.values(g.functions_);
  const setups: string[] = Object.values(g.setups_);

  const parts: string[] = ["// C++ kodu (robotikkodla.com)", "//"];
  if (includes.length) parts.push(includes.join("\n"));
  if (vars.length || globals.length) parts.push([...vars, ...globals].join("\n"));
  if (funcs.length) parts.push(funcs.join("\n\n"));
  parts.push(`void setup()\n{\n${setups.map((s) => `  ${s}\n`).join("")}${setups.length && setupBody ? "\n" : ""}${setupBody}}`);
  parts.push(`void loop()\n{\n${loopBody}}`);
  return parts.join("\n\n") + "\n";
}

export async function loadBlockly(): Promise<BlocklyNS> {
  const Blockly = await import("blockly");
  await import("blockly/blocks");
  const tr = await import("blockly/msg/tr");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Blockly.setLocale(((tr as any).default ?? tr) as any);
  register(Blockly);
  return Blockly;
}

export async function codeFromBlocks(state: unknown): Promise<string> {
  const Blockly = await loadBlockly();
  const ws = new Blockly.Workspace();
  try {
    Blockly.serialization.workspaces.load(state as any, ws);
    return generateArduino(ws);
  } finally {
    ws.dispose();
  }
}
