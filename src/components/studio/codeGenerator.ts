import { CodeBlock } from "./types";

export function generateArduinoCpp(blocks: CodeBlock[]): string {
  const outputPins = new Set<number>();
  const inputPins = new Set<number>();
  const servoPins = new Set<number>();
  const vars = new Set<string>();
  let usesSerial = false;

  blocks.forEach((b) => {
    if (b.type === "builtin_led") outputPins.add(13);
    if ((b.type === "digital_write" || b.type === "analog_write") && b.pin !== undefined)
      outputPins.add(b.pin);
    if ((b.type === "buzzer_tone" || b.type === "buzzer_off") && b.pin !== undefined)
      outputPins.add(b.pin);
    if (b.type === "rgb_write") {
      outputPins.add(11);
      outputPins.add(10);
      outputPins.add(9);
    }
    if (b.type === "read_digital" && b.pin !== undefined) inputPins.add(b.pin);
    if (b.type === "servo_write" && b.pin !== undefined) servoPins.add(b.pin);
    if (b.type === "serial_print" || b.type === "read_analog" || b.type === "read_ultrasonic" || b.type === "read_temp")
      usesSerial = true;
    if ((b.type === "var_set" || b.type === "var_change") && b.varName)
      vars.add(b.varName);
  });

  const lines: string[] = ["// C++ kodu (robotikkodla.com)", "//"];

  vars.forEach((v) => lines.push(`int ${v} = 0;`));
  if (servoPins.size > 0) {
    lines.push("#include <Servo.h>");
    Array.from(servoPins)
      .sort((a, b) => a - b)
      .forEach((p) => lines.push(`Servo servo_${p};`));
  }

  lines.push("", "void setup()", "{");
  if (usesSerial) lines.push("  Serial.begin(9600);");
  Array.from(outputPins)
    .sort((a, b) => a - b)
    .forEach((p) =>
      p === 13 ? lines.push("  pinMode(LED_BUILTIN, OUTPUT);") : lines.push(`  pinMode(${p}, OUTPUT);`)
    );
  Array.from(inputPins)
    .sort((a, b) => a - b)
    .forEach((p) => lines.push(`  pinMode(${p}, INPUT);`));
  Array.from(servoPins)
    .sort((a, b) => a - b)
    .forEach((p) => lines.push(`  servo_${p}.attach(${p}, 500, 2500);`));
  lines.push("}");

  lines.push("", "void loop()", "{");
  if (blocks.length === 0) {
    lines.push("  // Soldaki veya sağdaki blokları buraya sürükleyip bırakın");
  } else {
    blocks.forEach((b) => {
      switch (b.type) {
        case "builtin_led":
          lines.push(`  digitalWrite(LED_BUILTIN, ${b.state ?? "HIGH"});`);
          break;
        case "digital_write":
          lines.push(`  digitalWrite(${b.pin ?? 13}, ${b.state ?? "HIGH"});`);
          break;
        case "analog_write":
          lines.push(`  analogWrite(${b.pin ?? 11}, ${b.pwm ?? 128});`);
          break;
        case "servo_write":
          lines.push(`  servo_${b.pin ?? 9}.write(${b.angle ?? 90});`);
          break;
        case "buzzer_tone":
          lines.push(`  tone(${b.pin ?? 8}, ${b.toneHz ?? 523}, 500);`);
          break;
        case "buzzer_off":
          lines.push(`  noTone(${b.pin ?? 8});`);
          break;
        case "rgb_write":
          lines.push(`  analogWrite(11, ${b.r ?? 255}); analogWrite(10, ${b.g ?? 0}); analogWrite(9, ${b.b ?? 128});`);
          break;
        case "serial_print":
          lines.push(`  Serial.println("${(b.text ?? "Merhaba!").replace(/"/g, '\\"')}");`);
          break;
        case "read_digital":
          lines.push(`  int val_${b.pin ?? 2} = digitalRead(${b.pin ?? 2});`);
          break;
        case "read_analog":
          lines.push(`  Serial.println(analogRead(${b.analogPin ?? "A0"}));`);
          break;
        case "read_ultrasonic":
          lines.push(`  // Ultrasonik Mesafe (cm) -> Serial`);
          lines.push(`  Serial.println(pulseIn(7, HIGH) * 0.01723);`);
          break;
        case "read_temp":
          lines.push(`  // Sıcaklık TMP36 (°C) -> Serial`);
          lines.push(`  Serial.println(((analogRead(A1) * 5.0 / 1024.0) - 0.5) * 100.0);`);
          break;
        case "delay":
          lines.push(`  delay(${Math.round((b.seconds ?? 1) * 1000)});`);
          break;
        case "repeat":
          lines.push(`  for (int i = 0; i < ${b.count ?? 5}; i++) { /* tekrar */ }`);
          break;
        case "if_else":
          lines.push(`  if (digitalRead(2) == HIGH) { /* doğruysa */ } else { /* değilse */ }`);
          break;
        case "math_op":
          lines.push(`  int sonuc = 10 ${b.op ?? "+"} 5;`);
          break;
        case "math_random":
          lines.push(`  int rastgele = random(1, 100);`);
          break;
        case "comment":
          lines.push(`  // ${b.text ?? "Açıklama"}`);
          break;
        case "var_set":
          lines.push(`  ${b.varName ?? "sayac"} = ${b.varVal ?? 0};`);
          break;
        case "var_change":
          lines.push(`  ${b.varName ?? "sayac"} += ${b.varVal ?? 1};`);
          break;
      }
    });
  }
  lines.push("}");

  return lines.join("\n");
}
