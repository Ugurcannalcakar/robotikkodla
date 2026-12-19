"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Music, Play, RotateCcw, Trash2, Volume2 } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { RobotSprite } from "@/components/GameSprites";
import { IosAudioHint } from "@/components/IosAudioHint";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

type NoteId = "DO" | "RE" | "MI" | "SOL";

const NOTES: {
  id: NoteId;
  label: string;
  freq: number;
  btnClass: string;
  chipClass: string;
}[] = [
  { id: "DO", label: "DO", freq: 261.63, btnClass: "border-sky-700 bg-sky-500 hover:bg-sky-400 text-white", chipClass: "bg-sky-500 text-white" },
  { id: "RE", label: "RE", freq: 293.66, btnClass: "border-emerald-700 bg-emerald-500 hover:bg-emerald-400 text-white", chipClass: "bg-emerald-500 text-white" },
  { id: "MI", label: "MI", freq: 329.63, btnClass: "border-amber-700 bg-amber-500 hover:bg-amber-400 text-white", chipClass: "bg-amber-500 text-white" },
  { id: "SOL", label: "SOL", freq: 392.0, btnClass: "border-rose-700 bg-rose-500 hover:bg-rose-400 text-white", chipClass: "bg-rose-500 text-white" },
];

const LEVELS: { id: number; title: string; target: NoteId[] }[] = [
  { id: 1, title: "1. İlk Ritim", target: ["DO", "RE", "MI"] },
  { id: 2, title: "2. Çift Vuruş", target: ["DO", "DO", "MI"] },
  { id: 3, title: "3. Geri Dönüş", target: ["MI", "RE", "DO"] },
  { id: 4, title: "4. Merdiven", target: ["DO", "MI", "SOL", "MI"] },
  { id: 5, title: "5. Robot Dansı", target: ["SOL", "MI", "RE", "DO"] },
  { id: 6, title: "6. Zıplayan Nota", target: ["DO", "SOL", "DO", "SOL"] },
  { id: 7, title: "7. Yağmur Damlası", target: ["RE", "MI", "RE", "DO"] },
  { id: 8, title: "8. Yıldız Şarkısı", target: ["DO", "DO", "SOL", "SOL", "MI"] },
  { id: 9, title: "9. Neşeli Yürüyüş", target: ["DO", "RE", "MI", "SOL", "MI"] },
  { id: 10, title: "10. Eko Ritim", target: ["SOL", "SOL", "MI", "RE", "DO"] },
  { id: 11, title: "11. Uzay Melodisi", target: ["MI", "SOL", "MI", "RE", "DO"] },
  { id: 12, title: "12. Küçük Bando", target: ["DO", "RE", "DO", "MI", "SOL", "MI"] },
  { id: 13, title: "13. Gökkuşağı", target: ["DO", "RE", "MI", "RE", "MI", "SOL"] },
  { id: 14, title: "14. Süper DJ", target: ["SOL", "MI", "SOL", "RE", "MI", "DO"] },
  { id: 15, title: "15. Final Konseri", target: ["DO", "MI", "SOL", "MI", "RE", "MI", "DO"] },
  { id: 16, title: "16. Sabah Melodisi", target: ["DO", "RE", "MI", "DO", "SOL", "MI"] },
  { id: 17, title: "17. Robot Marşı", target: ["SOL", "SOL", "MI", "SOL", "RE", "DO"] },
  { id: 18, title: "18. Hızlı Adımlar", target: ["DO", "MI", "RE", "SOL", "MI", "DO"] },
  { id: 19, title: "19. İkili Yankı", target: ["RE", "RE", "SOL", "SOL", "MI", "DO"] },
  { id: 20, title: "20. Yıldız Yağmuru", target: ["SOL", "MI", "RE", "MI", "SOL", "DO"] },
  { id: 21, title: "21. Koro Şefi", target: ["DO", "RE", "MI", "SOL", "SOL", "MI", "DO"] },
  { id: 22, title: "22. Dans Pistinde", target: ["MI", "SOL", "MI", "RE", "DO", "RE", "MI"] },
  { id: 23, title: "23. Roket Kalkışı", target: ["DO", "DO", "RE", "MI", "SOL", "SOL", "MI"] },
  { id: 24, title: "24. Usta Besteci", target: ["SOL", "MI", "RE", "DO", "RE", "MI", "SOL"] },
  { id: 25, title: "25. Büyük Senfoni", target: ["DO", "RE", "MI", "SOL", "MI", "RE", "MI", "DO"] },
];

interface RhythmCodingGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function generateArenaMelody(tier: ArenaTier, seed: number): { id: number; title: string; target: NoteId[]; tempoMs?: number } {
  const pool: NoteId[] = ["DO", "RE", "MI", "SOL"];
  const len = tier === "kolay" ? 4 : tier === "orta" ? 5 : tier === "zor" ? 6 : 8;
  const tempoMs = tier === "kolay" ? 440 : tier === "orta" ? 390 : tier === "zor" ? 340 : 280;
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const target: NoteId[] = [];
  for (let i = 0; i < len; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    let next = pool[s % pool.length];
    if (i >= 2 && target[i - 1] === next && target[i - 2] === next) {
      next = pool[(s + 1) % pool.length];
    }
    target.push(next);
  }
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return { id: 10000 + seed, title: `Seviye Arenası • ${tName} (${len} Nota) #${seed}`, target, tempoMs };
}

export function RhythmCodingGame({ solvedIds = [], onSolve }: RhythmCodingGameProps) {
  const arena = useGameArena({
    gameKey: "preschool_rhythm",
    returnPath: "/okul-oncesi?game=rhythm&arena=1",
    allItems: LEVELS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaMelody(tier, seed),
  });
  const [seq, setSeq] = useState<NoteId[]>([]);
  const [playingNote, setPlayingNote] = useState<NoteId | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [earMode, setEarMode] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const level = arena.currentItem;

  useEffect(() => {
    setSeq([]);
    setStatus("idle");
  }, [level.id, arena.mode, arena.tier, arena.infSeed]);

  const playTone = (noteId: NoteId) => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const note = NOTES.find((n) => n.id === noteId)!;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // ignore audio errors
    }
  };

  const playSequence = async (list: NoteId[]) => {
    setBusy(true);
    const delay = ("tempoMs" in level && typeof level.tempoMs === "number") ? level.tempoMs : 420;
    for (const n of list) {
      setPlayingNote(n);
      playTone(n);
      await new Promise((r) => setTimeout(r, delay));
    }
    setPlayingNote(null);
    setBusy(false);
  };

  const handleAddNote = (n: NoteId) => {
    if (busy || seq.length >= level.target.length) return;
    setStatus("idle");
    playTone(n);
    setPlayingNote(n);
    setTimeout(() => setPlayingNote(null), 220);
    setSeq((prev) => [...prev, n]);
  };

  const handleCheck = async () => {
    if (busy || seq.length === 0) return;
    await playSequence(seq);
    const ok =
      seq.length === level.target.length &&
      seq.every((n, i) => n === level.target[i]);
    setStatus(ok ? "right" : "wrong");
    if (ok) arena.handleWin();
  };

  const loadLevel = (nextIdx: number) => {
    if (arena.selectBasicIdx(nextIdx)) {
      setSeq([]);
      setStatus("idle");
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <IosAudioHint />
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {arena.mode === "basic" ? (
          <BasicLevelStrip
            items={arena.basicItems}
            activeIdx={arena.idx}
            maxUnlockedIdx={arena.maxUnlockedIdx}
            solvedIds={solvedIds}
            onSelect={loadLevel}
            getLabel={(l) => l.title}
            accent="sky"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ {level.title}</span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEarMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              earMode
                ? "border-violet-500 bg-violet-50 text-violet-800"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
            title="Notaları gizleyip sadece dinleyerek çöz"
          >
            {earMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {earMode ? "Kulaktan Çal (Zor)" : "Notaları Göster"}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => playSequence(level.target)}
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition"
          >
            <Volume2 className="h-4 w-4" />
            Hedef Melodiyi Dinle
          </button>
        </div>
      </div>

      {/* Dancing Robot Stage */}
      <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-sky-100 bg-gradient-to-b from-sky-50 via-white to-indigo-50/60 p-6 space-y-4">
        <div
          className={`transition-transform duration-200 ${
            playingNote === "DO"
              ? "-translate-y-3 -rotate-6 scale-110"
              : playingNote === "RE"
              ? "-translate-y-3 rotate-6 scale-110"
              : playingNote === "MI"
              ? "-translate-y-4 scale-115"
              : playingNote === "SOL"
              ? "-translate-y-4 rotate-12 scale-115"
              : ""
          }`}
        >
          <RobotSprite
            mood={status === "right" ? "happy" : status === "wrong" ? "dizzy" : "normal"}
            className="h-24 w-24"
          />
        </div>

        {/* Target visual cue */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-extrabold text-slate-500 mr-1">
            <Music className="inline h-3.5 w-3.5 mr-1 text-sky-600" />
            Hedef Ritim ({level.target.length} Nota):
          </span>
          {level.target.map((n, i) => {
            const meta = NOTES.find((x) => x.id === n)!;
            return (
              <span
                key={`${n}-${i}`}
                className={`rounded-xl px-3 py-1 text-xs font-extrabold shadow-xs transition ${
                  earMode && status !== "right"
                    ? "bg-slate-200 text-slate-500"
                    : meta.chipClass
                } ${playingNote === n && !earMode ? "ring-4 ring-slate-900/20 scale-110" : ""}`}
              >
                {earMode && status !== "right" ? "?" : meta.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* 4 Tactile Musical Pads */}
      <div className="grid grid-cols-4 gap-3 max-w-lg mx-auto">
        {NOTES.map((n) => (
          <button
            key={n.id}
            type="button"
            disabled={busy || seq.length >= level.target.length}
            onClick={() => handleAddNote(n.id)}
            className={`flex flex-col items-center justify-center rounded-2xl border-b-4 py-5 text-base font-extrabold shadow-sm active:translate-y-0.5 active:border-b-0 disabled:opacity-40 transition ${n.btnClass}`}
          >
            <Music className="h-5 w-5 mb-1" />
            {n.label}
          </button>
        ))}
      </div>

      {/* User Sequence Bar */}
      <div className="max-w-lg mx-auto space-y-3">
        <div className="flex min-h-[54px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3">
          {seq.length === 0 ? (
            <span className="text-xs font-semibold text-slate-400">
              Yukarıdaki nota bloklarına dokunarak ritmini diz...
            </span>
          ) : (
            seq.map((n, i) => {
              const meta = NOTES.find((x) => x.id === n)!;
              return (
                <button
                  key={`${n}-${i}`}
                  type="button"
                  onClick={() => !busy && setSeq((p) => p.filter((_, k) => k !== i))}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold shadow-xs ${meta.chipClass}`}
                  title="Kaldır"
                >
                  {i + 1}. {meta.label}
                  <Trash2 className="h-3 w-3 opacity-75" />
                </button>
              );
            })
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy || seq.length === 0}
            onClick={handleCheck}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition"
          >
            <Play className="h-4 w-4 fill-white" />
            Çal &amp; Robotu Dans Ettir
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setSeq([]);
              setStatus("idle");
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 border-b-4 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message="Harika ritim! Robotun dansına bayıldı!"
          onNext={() =>
            arena.handleNext(() => {
              setSeq([]);
              setStatus("idle");
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && (
        <FeedbackBanner
          status="wrong"
          message="Notalar biraz farklı oldu. Hedef Melodiyi Dinle butonuna basıp tekrar dene!"
        />
      )}
      </>
      )}
    </div>
  );
}
