import { Part, Wire } from "./parts";
import { DEFAULT_BLOCKS } from "@/components/studio/blocks";

export interface CircuitPreset {
  id: string;
  name: string;
  description: string;
  parts: Part[];
  wires: Wire[];
  blocks?: unknown;
  cpp?: string;
}

const num = (n: number) => ({ shadow: { type: "math_number", fields: { NUM: n } } });

export const PRESETS: CircuitPreset[] = [
  {
    id: "blink",
    name: "LED Yak-Söndür (Blink)",
    description: "D13 pininden 220 Ω dirençle korunan LED 1 saniye aralıklarla yanıp söner.",
    parts: [
      { id: "ard", type: "arduino", name: "Arduino 1", x: 100, y: 180, rot: 0, props: {} },
      { id: "r1", type: "resistor", name: "R1", x: 260, y: 110, rot: 0, props: { ohms: 220 } },
      { id: "l1", type: "led", name: "LED 1", x: 350, y: 70, rot: 0, props: { color: "red" } },
    ],
    wires: [
      { id: "w1", a: { c: "ard", p: "D13" }, b: { c: "r1", p: "T1" }, pts: [], color: "#22c55e" },
      { id: "w2", a: { c: "r1", p: "T2" }, b: { c: "l1", p: "A" }, pts: [], color: "#22c55e" },
      { id: "w3", a: { c: "ard", p: "GND" }, b: { c: "l1", p: "K" }, pts: [], color: "#1e293b" },
    ],
    blocks: DEFAULT_BLOCKS,
  },
  {
    id: "traffic",
    name: "Trafik Lambası",
    description: "Kırmızı (13), Sarı (12) ve Yeşil (11) LED'ler 220 Ω dirençlerle sırayla yanar.",
    parts: [
      { id: "ard", type: "arduino", name: "Arduino 1", x: 90, y: 200, rot: 0, props: {} },
      { id: "r1", type: "resistor", name: "R1", x: 220, y: 130, rot: 0, props: { ohms: 220 } },
      { id: "l1", type: "led", name: "Kırmızı", x: 300, y: 90, rot: 0, props: { color: "red" } },
      { id: "r2", type: "resistor", name: "R2", x: 220, y: 100, rot: 0, props: { ohms: 220 } },
      { id: "l2", type: "led", name: "Sarı", x: 360, y: 90, rot: 0, props: { color: "yellow" } },
      { id: "r3", type: "resistor", name: "R3", x: 220, y: 70, rot: 0, props: { ohms: 220 } },
      { id: "l3", type: "led", name: "Yeşil", x: 420, y: 90, rot: 0, props: { color: "green" } },
    ],
    wires: [
      { id: "w1", a: { c: "ard", p: "D13" }, b: { c: "r1", p: "T1" }, pts: [], color: "#ef4444" },
      { id: "w2", a: { c: "r1", p: "T2" }, b: { c: "l1", p: "A" }, pts: [], color: "#ef4444" },
      { id: "w3", a: { c: "ard", p: "GND" }, b: { c: "l1", p: "K" }, pts: [], color: "#1e293b" },
      { id: "w4", a: { c: "ard", p: "D12" }, b: { c: "r2", p: "T1" }, pts: [], color: "#eab308" },
      { id: "w5", a: { c: "r2", p: "T2" }, b: { c: "l2", p: "A" }, pts: [], color: "#eab308" },
      { id: "w6", a: { c: "l1", p: "K" }, b: { c: "l2", p: "K" }, pts: [], color: "#1e293b" },
      { id: "w7", a: { c: "ard", p: "D11" }, b: { c: "r3", p: "T1" }, pts: [], color: "#22c55e" },
      { id: "w8", a: { c: "r3", p: "T2" }, b: { c: "l3", p: "A" }, pts: [], color: "#22c55e" },
      { id: "w9", a: { c: "l2", p: "K" }, b: { c: "l3", p: "K" }, pts: [], color: "#1e293b" },
    ],
    blocks: {
      blocks: {
        languageVersion: 0,
        blocks: [
          { type: "rk_on_start", x: 30, y: 20 },
          {
            type: "rk_forever",
            x: 30,
            y: 110,
            inputs: {
              DO: {
                block: {
                  type: "rk_digital_write",
                  fields: { PIN: "13", STATE: "HIGH" },
                  next: {
                    block: {
                      type: "rk_wait",
                      fields: { UNIT: "S" },
                      inputs: { SECS: num(2) },
                      next: {
                        block: {
                          type: "rk_digital_write",
                          fields: { PIN: "13", STATE: "LOW" },
                          next: {
                            block: {
                              type: "rk_digital_write",
                              fields: { PIN: "12", STATE: "HIGH" },
                              next: {
                                block: {
                                  type: "rk_wait",
                                  fields: { UNIT: "S" },
                                  inputs: { SECS: num(1) },
                                  next: {
                                    block: {
                                      type: "rk_digital_write",
                                      fields: { PIN: "12", STATE: "LOW" },
                                      next: {
                                        block: {
                                          type: "rk_digital_write",
                                          fields: { PIN: "11", STATE: "HIGH" },
                                          next: {
                                            block: {
                                              type: "rk_wait",
                                              fields: { UNIT: "S" },
                                              inputs: { SECS: num(2) },
                                              next: {
                                                block: {
                                                  type: "rk_digital_write",
                                                  fields: { PIN: "11", STATE: "LOW" },
                                                },
                                              },
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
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
    },
  },
  {
    id: "parking",
    name: "Ultrasonik Park Sensörü",
    description: "HC-SR04 ile mesafe ölçer, 50 cm altında buzzer ve servo ile uyarır.",
    parts: [
      { id: "ard", type: "arduino", name: "Arduino 1", x: 90, y: 200, rot: 0, props: {} },
      { id: "us1", type: "ultrasonic", name: "HC-SR04", x: 250, y: 60, rot: 0, props: { cm: 40 } },
      { id: "bz1", type: "buzzer", name: "Piezo", x: 460, y: 120, rot: 0, props: {} },
      { id: "sv1", type: "servo", name: "Servo", x: 450, y: 270, rot: 0, props: {} },
    ],
    wires: [
      { id: "w1", a: { c: "ard", p: "5V" }, b: { c: "us1", p: "VCC" }, pts: [], color: "#ef4444" },
      { id: "w2", a: { c: "ard", p: "D7" }, b: { c: "us1", p: "TRIG" }, pts: [], color: "#eab308" },
      { id: "w3", a: { c: "ard", p: "D6" }, b: { c: "us1", p: "ECHO" }, pts: [], color: "#22c55e" },
      { id: "w4", a: { c: "ard", p: "GND_2" }, b: { c: "us1", p: "GND" }, pts: [], color: "#1e293b" },
      { id: "w5", a: { c: "ard", p: "D8" }, b: { c: "bz1", p: "POS" }, pts: [], color: "#f97316" },
      { id: "w6", a: { c: "ard", p: "GND" }, b: { c: "bz1", p: "NEG" }, pts: [], color: "#1e293b" },
      { id: "w7", a: { c: "ard", p: "D9" }, b: { c: "sv1", p: "SIG" }, pts: [], color: "#3b82f6" },
      { id: "w8", a: { c: "ard", p: "5V" }, b: { c: "sv1", p: "VCC" }, pts: [], color: "#ef4444" },
      { id: "w9", a: { c: "ard", p: "GND_3" }, b: { c: "sv1", p: "GND" }, pts: [], color: "#1e293b" },
    ],
    cpp: `// Ultrasonik Park Sensörü & Servo
#include <Servo.h>

Servo servo_9;

long readUltrasonicDistance(int triggerPin, int echoPin) {
  pinMode(triggerPin, OUTPUT);
  digitalWrite(triggerPin, LOW);
  delayMicroseconds(2);
  digitalWrite(triggerPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(triggerPin, LOW);
  pinMode(echoPin, INPUT);
  return pulseIn(echoPin, HIGH);
}

void setup() {
  Serial.begin(9600);
  servo_9.attach(9, 500, 2500);
  pinMode(8, OUTPUT);
}

void loop() {
  float cm = 0.01723 * readUltrasonicDistance(7, 6);
  Serial.print("Mesafe: ");
  Serial.print(cm);
  Serial.println(" cm");

  if (cm < 50) {
    tone(8, 523, 200);
    servo_9.write(90);
  } else {
    noTone(8);
    servo_9.write(0);
  }
  delay(400);
}
`,
  },
  {
    id: "pot_servo",
    name: "Potansiyometre → Servo",
    description: "Potansiyometreyi çevirdikçe servo açısı 0–180° arasında döner.",
    parts: [
      { id: "ard", type: "arduino", name: "Arduino 1", x: 90, y: 180, rot: 0, props: {} },
      { id: "pot1", type: "potentiometer", name: "POT 1", x: 260, y: 420, rot: 0, props: { kohm: 10, pos: 0.5 } },
      { id: "sv1", type: "servo", name: "Servo", x: 460, y: 160, rot: 0, props: {} },
    ],
    wires: [
      { id: "w1", a: { c: "ard", p: "GND_2" }, b: { c: "pot1", p: "T1" }, pts: [], color: "#1e293b" },
      { id: "w2", a: { c: "ard", p: "A0" }, b: { c: "pot1", p: "W" }, pts: [], color: "#3b82f6" },
      { id: "w3", a: { c: "ard", p: "5V" }, b: { c: "pot1", p: "T2" }, pts: [], color: "#ef4444" },
      { id: "w4", a: { c: "ard", p: "GND" }, b: { c: "sv1", p: "GND" }, pts: [], color: "#1e293b" },
      { id: "w5", a: { c: "ard", p: "5V" }, b: { c: "sv1", p: "VCC" }, pts: [], color: "#ef4444" },
      { id: "w6", a: { c: "ard", p: "D9" }, b: { c: "sv1", p: "SIG" }, pts: [], color: "#f97316" },
    ],
    cpp: `// Potansiyometre ile Servo Kontrolü
#include <Servo.h>

Servo servo_9;

void setup() {
  Serial.begin(9600);
  servo_9.attach(9, 500, 2500);
}

void loop() {
  int val = analogRead(A0);
  int aci = map(val, 0, 1023, 0, 180);
  servo_9.write(aci);
  Serial.print("A0: ");
  Serial.print(val);
  Serial.print(" -> Aci: ");
  Serial.println(aci);
  delay(100);
}
`,
  },
  {
    id: "lcd_hello",
    name: "LCD 16x2 (I2C) Merhaba",
    description: "I2C ekran üzerinde canlı metin ve sayaç gösterir.",
    parts: [
      { id: "ard", type: "arduino", name: "Arduino 1", x: 90, y: 180, rot: 0, props: {} },
      { id: "lcd1", type: "lcd_i2c", name: "LCD 1", x: 460, y: 180, rot: 0, props: {} },
    ],
    wires: [
      { id: "w1", a: { c: "ard", p: "GND_2" }, b: { c: "lcd1", p: "GND" }, pts: [], color: "#1e293b" },
      { id: "w2", a: { c: "ard", p: "5V" }, b: { c: "lcd1", p: "VCC" }, pts: [], color: "#ef4444" },
      { id: "w3", a: { c: "ard", p: "A4" }, b: { c: "lcd1", p: "SDA" }, pts: [], color: "#22c55e" },
      { id: "w4", a: { c: "ard", p: "A5" }, b: { c: "lcd1", p: "SCL" }, pts: [], color: "#3b82f6" },
    ],
    cpp: `// LCD 16x2 I2C Örneği
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
int sayac = 0;

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("robotikkodla.com");
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print("Sayac: ");
  lcd.print(sayac++);
  delay(1000);
}
`,
  },
];
