// Mobile-safe (iOS Safari / Android Chrome) audio & Turkish TTS helper

let sharedCtx: AudioContext | null = null;
let unlocked = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) sharedCtx = new AudioCtx();
  return sharedCtx;
}

/** Call on first user tap/click to unlock Web Audio & speechSynthesis on iOS Safari */
export function unlockMobileAudio() {
  if (typeof window === "undefined") return;
  try {
    const ctx = getCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (!unlocked && ctx) {
      // Play a silent 1-sample buffer to fully unlock iOS audio hardware
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      unlocked = true;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    }
  } catch {
    // ignore
  }
}

export function playTone(freq: number, durationMs = 260, volume = 0.08) {
  try {
    unlockMobileAudio();
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      try {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    }, durationMs);
  } catch {
    // ignore
  }
}

export function speakTr(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    unlockMobileAudio();
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) synth.cancel();
    if (synth.paused) synth.resume();

    const u = new SpeechSynthesisUtterance(text);
    u.lang = "tr-TR";
    u.rate = 0.95;
    u.volume = 1;

    const voices = synth.getVoices();
    const trVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("tr")) ||
      voices.find((v) => v.lang.toLowerCase().includes("tr"));
    if (trVoice) u.voice = trVoice;

    // Slight delay helps iOS Safari reliably speak after cancel()
    setTimeout(() => {
      try {
        synth.speak(u);
      } catch {
        // ignore
      }
    }, 30);
  } catch {
    // ignore
  }
}
