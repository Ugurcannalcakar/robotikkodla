export type CompType =
  | "led"
  | "rgb_led"
  | "resistor"
  | "potentiometer"
  | "button"
  | "buzzer"
  | "servo"
  | "ultrasonic"
  | "temp_sensor"
  | "ldr"
  | "breadboard"
  | "lcd16x2"
  | "dc_motor"
  | "battery_9v";

export interface PinDef {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface CanvasComponent {
  id: string;
  type: CompType;
  name: string;
  x: number;
  y: number;
  rotation: number;
  color?: string;
  resistance?: number; // Ohms for resistor (e.g. 220, 1000, 10000)
  value?: number; // Potentiometer (0-1023), Temp (-40..125), Ultrasonic (2..400)
}

export interface Wire {
  id: string;
  fromComp: string;
  fromPin: string;
  toComp: string;
  toPin: string;
  color: string;
}

export type BlockCategory =
  | "output"
  | "input"
  | "control"
  | "math"
  | "notation"
  | "variables";

export type BlockType =
  | "builtin_led"
  | "digital_write"
  | "analog_write"
  | "servo_write"
  | "buzzer_tone"
  | "buzzer_off"
  | "rgb_write"
  | "serial_print"
  | "read_digital"
  | "read_analog"
  | "read_ultrasonic"
  | "read_temp"
  | "delay"
  | "repeat"
  | "if_else"
  | "math_op"
  | "math_random"
  | "comment"
  | "var_set"
  | "var_change";

export interface CodeBlock {
  id: string;
  category: BlockCategory;
  type: BlockType;
  pin?: number;
  analogPin?: string;
  state?: "HIGH" | "LOW";
  pwm?: number;
  seconds?: number;
  count?: number;
  toneHz?: number;
  angle?: number;
  r?: number;
  g?: number;
  b?: number;
  text?: string;
  varName?: string;
  varVal?: number;
  op?: "+" | "-" | "*" | "/";
}

export const ARDUINO_PINS: PinDef[] = [
  { id: "GND", label: "GND", x: 118, y: 12 },
  { id: "D13", label: "13", x: 136, y: 12 },
  { id: "D12", label: "12", x: 154, y: 12 },
  { id: "D11", label: "11", x: 172, y: 12 },
  { id: "D10", label: "10", x: 190, y: 12 },
  { id: "D9", label: "9", x: 208, y: 12 },
  { id: "D8", label: "8", x: 226, y: 12 },
  { id: "D7", label: "7", x: 250, y: 12 },
  { id: "D6", label: "6", x: 268, y: 12 },
  { id: "D5", label: "5", x: 286, y: 12 },
  { id: "5V", label: "5V", x: 148, y: 188 },
  { id: "GND2", label: "GND", x: 168, y: 188 },
  { id: "A0", label: "A0", x: 214, y: 188 },
  { id: "A1", label: "A1", x: 232, y: 188 },
  { id: "A2", label: "A2", x: 250, y: 188 },
];

export const COMP_PINS: Record<CompType, PinDef[]> = {
  led: [
    { id: "K", label: "Katot (-)", x: 20, y: 68 },
    { id: "A", label: "Anot (+)", x: 40, y: 68 },
  ],
  rgb_led: [
    { id: "R", label: "Kırmızı", x: 14, y: 68 },
    { id: "GND", label: "Katot", x: 28, y: 68 },
    { id: "G", label: "Yeşil", x: 42, y: 68 },
    { id: "B", label: "Mavi", x: 56, y: 68 },
  ],
  resistor: [
    { id: "T1", label: "Uç 1", x: 8, y: 24 },
    { id: "T2", label: "Uç 2", x: 72, y: 24 },
  ],
  potentiometer: [
    { id: "T1", label: "GND", x: 16, y: 58 },
    { id: "WIPER", label: "Sinyal (A0)", x: 34, y: 58 },
    { id: "T2", label: "5V", x: 52, y: 58 },
  ],
  button: [
    { id: "P1", label: "1a", x: 16, y: 54 },
    { id: "P2", label: "2a", x: 48, y: 54 },
  ],
  buzzer: [
    { id: "NEG", label: "Negatif (-)", x: 20, y: 66 },
    { id: "POS", label: "Pozitif (+)", x: 48, y: 66 },
  ],
  servo: [
    { id: "GND", label: "GND", x: 16, y: 76 },
    { id: "VCC", label: "5V", x: 36, y: 76 },
    { id: "SIG", label: "Sinyal", x: 56, y: 76 },
  ],
  ultrasonic: [
    { id: "VCC", label: "VCC", x: 16, y: 58 },
    { id: "TRIG", label: "TRIG", x: 36, y: 58 },
    { id: "ECHO", label: "ECHO", x: 56, y: 58 },
    { id: "GND", label: "GND", x: 76, y: 58 },
  ],
  temp_sensor: [
    { id: "VCC", label: "5V", x: 16, y: 58 },
    { id: "VOUT", label: "Vout (A1)", x: 34, y: 58 },
    { id: "GND", label: "GND", x: 52, y: 58 },
  ],
  ldr: [
    { id: "T1", label: "Uç 1", x: 16, y: 54 },
    { id: "T2", label: "Uç 2", x: 48, y: 54 },
  ],
  breadboard: [
    { id: "VCC_TOP", label: "+ (5V)", x: 20, y: 12 },
    { id: "GND_TOP", label: "- (GND)", x: 20, y: 24 },
    { id: "ROW_A", label: "A1", x: 60, y: 46 },
    { id: "ROW_B", label: "B1", x: 90, y: 46 },
  ],
  lcd16x2: [
    { id: "GND", label: "GND", x: 16, y: 66 },
    { id: "VCC", label: "5V", x: 34, y: 66 },
    { id: "SDA", label: "SDA", x: 52, y: 66 },
    { id: "SCL", label: "SCL", x: 70, y: 66 },
  ],
  dc_motor: [
    { id: "T1", label: "Terminal 1", x: 16, y: 58 },
    { id: "T2", label: "Terminal 2", x: 52, y: 58 },
  ],
  battery_9v: [
    { id: "POS", label: "+ (9V)", x: 20, y: 10 },
    { id: "NEG", label: "- (GND)", x: 40, y: 10 },
  ],
};
