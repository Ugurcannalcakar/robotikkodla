"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Code2,
  Cpu,
  Play,
  Plus,
  RotateCw,
  Search,
  Send,
  Square,
  Terminal,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  GRID,
  LED_COLORS,
  PART_DEFS,
  PART_ORDER,
  Part,
  PartType,
  PinRef,
  PropValue,
  Wire,
  arduinoPinId,
  pinWorld,
} from "@/lib/sim/parts";
import {
  LED_MAX_A,
  Netlist,
  PartVisual,
  computeVisuals,
  solveCircuit,
  ultrasonicEchoMicros,
} from "@/lib/sim/circuit";
import { ArduinoRuntime } from "@/lib/sim/runtime";
import { PRESETS } from "@/lib/sim/presets";
import { DEFAULT_BLOCKS } from "@/components/studio/blocks";
import { PartSvg } from "@/components/studio/PartSvg";

const BlocklyEditor = dynamic(
  () => import("@/components/studio/BlocklyEditor").then((m) => m.BlocklyEditor),
  { ssr: false, loading: () => <div className="p-4 text-xs text-slate-400">Blok editörü yükleniyor...</div> }
);

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <div className="p-4 text-xs text-slate-400">C++ editörü yükleniyor...</div>,
});

const WIRE_COLORS = [
  { name: "Yeşil", hex: "#22c55e" },
  { name: "Kırmızı", hex: "#ef4444" },
  { name: "Siyah", hex: "#1e293b" },
  { name: "Sarı", hex: "#eab308" },
  { name: "Mavi", hex: "#3b82f6" },
  { name: "Turuncu", hex: "#f97316" },
];

const snap = (v: number) => Math.round(v / GRID) * GRID;

export default function StudyoPage() {
  const initial = PRESETS[0];
  const [parts, setParts] = useState<Part[]>(() => initial.parts.map((p) => ({ ...p, props: { ...p.props } })));
  const [wires, setWires] = useState<Wire[]>(() => initial.wires.map((w) => ({ ...w, a: { ...w.a }, b: { ...w.b }, pts: [...w.pts] })));

  // Code state
  const [rightTab, setRightTab] = useState<"components" | "code">("code");
  const [codeMode, setCodeMode] = useState<"blocks" | "blocks+text" | "text">("blocks+text");
  const [blockState, setBlockState] = useState<unknown>(DEFAULT_BLOCKS);
  const [blockReloadKey, setBlockReloadKey] = useState(0);
  const [generatedCpp, setGeneratedCpp] = useState("");
  const [manualCpp, setManualCpp] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Canvas & interaction state
  const [wireColor, setWireColor] = useState("#22c55e");
  const [pendingPin, setPendingPin] = useState<PinRef | null>(null);
  const [mouseWorld, setMouseWorld] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<{ id: string; ox: number; oy: number } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  // Simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [visuals, setVisuals] = useState<Record<string, PartVisual>>({});
  const [showSerial, setShowSerial] = useState(false);
  const [serialText, setSerialText] = useState("");
  const [serialInput, setSerialInput] = useState("");

  const svgRef = useRef<SVGSVGElement>(null);
  const partsRef = useRef(parts);
  const wiresRef = useRef(wires);
  const rtRef = useRef<ArduinoRuntime | null>(null);
  const burnedRef = useRef<Set<string>>(new Set());
  const audioRef = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode } | null>(null);
  const solveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    partsRef.current = parts;
  }, [parts]);
  useEffect(() => {
    wiresRef.current = wires;
  }, [wires]);

  const partMap = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts]);
  const selectedPart = selectedId ? partMap.get(selectedId) ?? null : null;
  const selectedWire = selectedId ? wires.find((w) => w.id === selectedId) ?? null : null;

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.osc.stop();
        audioRef.current.ctx.close();
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
  }, []);

  const updateAudio = useCallback((vis: Record<string, PartVisual>) => {
    const freq = Object.values(vis).find((v) => (v.freq ?? 0) > 0)?.freq ?? 0;
    if (!freq) {
      stopAudio();
      return;
    }
    try {
      if (!audioRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.value = freq;
        gain.gain.value = 0.04;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        audioRef.current = { ctx, osc, gain };
      } else {
        audioRef.current.osc.frequency.setValueAtTime(freq, audioRef.current.ctx.currentTime);
      }
    } catch {
      // ignore blocked audio
    }
  }, [stopAudio]);

  const refreshSolve = useCallback(() => {
    const rt = rtRef.current;
    const net = new Netlist(partsRef.current, wiresRef.current);
    const sol = solveCircuit(net, rt ? rt.pins : null, burnedRef.current);

    // Check LED overcurrent (> 30 mA burns LED, just like Tinkercad!)
    if (rt) {
      for (const [id, cur] of sol.current.entries()) {
        if (cur > LED_MAX_A) {
          burnedRef.current.add(id);
        }
      }
    }

    const vis = computeVisuals(net, sol, rt ? rt.pins : null, burnedRef.current, rt ? rt.lcd : null);
    setVisuals(vis);
    if (rt) updateAudio(vis);
  }, [updateAudio]);

  // Re-solve whenever circuit changes while simulating (e.g. sensor slider dragged!)
  useEffect(() => {
    if (isSimulating) refreshSolve();
  }, [parts, wires, isSimulating, refreshSolve]);

  const stopSimulation = useCallback(() => {
    if (rtRef.current) {
      rtRef.current.stop();
      rtRef.current = null;
    }
    if (solveTimerRef.current) {
      clearInterval(solveTimerRef.current);
      solveTimerRef.current = null;
    }
    stopAudio();
    burnedRef.current.clear();
    setIsSimulating(false);
    setVisuals({});
  }, [stopAudio]);

  const startSimulation = async () => {
    setSimError(null);
    burnedRef.current.clear();
    setSerialText("");

    const activeCode = codeMode === "text" ? manualCpp : generatedCpp;
    const compiled = ArduinoRuntime.compile(activeCode);
    if ("error" in compiled) {
      setSimError(compiled.error);
      return;
    }

    const rt: ArduinoRuntime = new ArduinoRuntime({
      solve: () => {
        const net = new Netlist(partsRef.current, wiresRef.current);
        return solveCircuit(net, rt.pins, burnedRef.current);
      },
      pinKey: (n) => {
        const ard = partsRef.current.find((p) => p.type === "arduino");
        return ard ? `${ard.id}:${arduinoPinId(n)}` : "";
      },
      pulseIn: (echoPin, lastHigh) => {
        const net = new Netlist(partsRef.current, wiresRef.current);
        const sol = solveCircuit(net, rt.pins, burnedRef.current);
        return ultrasonicEchoMicros(net, sol, echoPin, lastHigh);
      },
      onSerial: (txt) => {
        setShowSerial(true);
        setSerialText((prev) => (prev + txt).slice(-4000));
      },
      onDirty: refreshSolve,
    });

    rtRef.current = rt;
    setIsSimulating(true);
    refreshSolve();

    solveTimerRef.current = setInterval(refreshSolve, 100);

    try {
      await rt.run(compiled.js);
    } catch (e) {
      setSimError(`Çalışma hatası: ${(e as Error).message}`);
      stopSimulation();
    }
  };

  useEffect(() => {
    return () => {
      stopSimulation();
    };
  }, [stopSimulation]);

  // Coordinate helper
  const clientToWorld = (clientX: number, clientY: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: (clientX - rect.left) / zoom, y: (clientY - rect.top) / zoom };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const w = clientToWorld(e.clientX, e.clientY);
    setMouseWorld(w);
    if (dragging) {
      setParts((prev) =>
        prev.map((p) =>
          p.id === dragging.id ? { ...p, x: snap(w.x - dragging.ox), y: snap(w.y - dragging.oy) } : p
        )
      );
    }
  };

  const handlePinClick = (c: string, p: string) => {
    if (!pendingPin) {
      setPendingPin({ c, p });
    } else {
      if (pendingPin.c !== c || pendingPin.p !== p) {
        setWires((prev) => [
          ...prev,
          { id: `w-${Date.now()}`, a: pendingPin, b: { c, p }, pts: [], color: wireColor },
        ]);
      }
      setPendingPin(null);
    }
  };

  const addPart = (type: PartType) => {
    const def = PART_DEFS[type];
    const id = `${type}-${Date.now().toString().slice(-4)}`;
    const count = parts.filter((p) => p.type === type).length + 1;
    setParts((prev) => [
      ...prev,
      {
        id,
        type,
        name: `${def.title.split(" ")[0]} ${count}`,
        x: snap(240 + (prev.length % 5) * 60),
        y: snap(380),
        rot: 0,
        props: { ...def.defaults },
      },
    ]);
    setSelectedId(id);
  };

  const updatePartProp = (id: string, key: string, value: PropValue) => {
    setParts((prev) => prev.map((p) => (p.id === id ? { ...p, props: { ...p.props, [key]: value } } : p)));
  };

  const rotateSelected = () => {
    if (!selectedPart) return;
    setParts((prev) =>
      prev.map((p) => (p.id === selectedPart.id ? { ...p, rot: ((p.rot + 90) % 360) as 0 | 90 | 180 | 270 } : p))
    );
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setParts((prev) => prev.filter((p) => p.id !== selectedId));
    setWires((prev) => prev.filter((w) => w.id !== selectedId && w.a.c !== selectedId && w.b.c !== selectedId));
    setSelectedId(null);
  };

  const loadPreset = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    stopSimulation();
    setSimError(null);
    setParts(preset.parts.map((p) => ({ ...p, props: { ...p.props } })));
    setWires(preset.wires.map((w) => ({ ...w, a: { ...w.a }, b: { ...w.b }, pts: [...w.pts] })));
    setSelectedId(null);
    if (preset.blocks) {
      setBlockState(preset.blocks);
      setBlockReloadKey((k) => k + 1);
      setCodeMode("blocks+text");
    } else if (preset.cpp) {
      setManualCpp(preset.cpp);
      setCodeMode("text");
    }
  };

  const getPinXY = (ref: PinRef) => {
    const part = partMap.get(ref.c);
    return part ? pinWorld(part, ref.p) : null;
  };

  const pendingXY = pendingPin ? getPinXY(pendingPin) : null;

  return (
    <div className="flex flex-col h-[calc(100vh-68px)] bg-[#f1f5f9] overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-white px-3 py-2 z-20">
        <div className="flex items-center gap-2">
          <button
            onClick={rotateSelected}
            disabled={!selectedPart}
            title="Döndür (90°)"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
          >
            <RotateCw className="h-4 w-4" />
          </button>
          <button
            onClick={deleteSelected}
            disabled={!selectedId}
            title="Sil"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <div className="h-5 w-px bg-slate-200 mx-0.5" />

          <div className="flex items-center gap-1">
            {WIRE_COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => setWireColor(c.hex)}
                title={`Kablo Rengi: ${c.name}`}
                className={`h-5 w-5 rounded border-2 transition ${wireColor === c.hex ? "border-slate-900 scale-110" : "border-transparent"}`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <div className="h-5 w-px bg-slate-200 mx-0.5" />

          <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg">
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-mono text-slate-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.1).toFixed(1)))} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg">
            <ZoomIn className="h-4 w-4" />
          </button>

          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) loadPreset(e.target.value);
              e.target.value = "";
            }}
            className="ml-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
          >
            <option value="">Hazır Devreler...</option>
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {pendingPin && (
            <button
              onClick={() => setPendingPin(null)}
              className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800"
            >
              Hedef pine tıkla (İptal)
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRightTab("components")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              rightTab === "components" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" /> Bileşenler
          </button>
          <button
            onClick={() => setRightTab("code")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
              rightTab === "code" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" /> Kod
          </button>
          <button
            onClick={isSimulating ? stopSimulation : startSimulation}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-white shadow-sm ${
              isSimulating ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {isSimulating ? <Square className="h-3.5 w-3.5 fill-white" /> : <Play className="h-3.5 w-3.5 fill-white" />}
            {isSimulating ? "Simülasyonu Durdur" : "Simülasyonu Başlat"}
          </button>
        </div>
      </div>

      {simError && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 flex justify-between">
          <span>⚠️ {simError}</span>
          <button onClick={() => setSimError(null)} className="underline">Kapat</button>
        </div>
      )}

      {/* Small-screen hint for mobile visitors */}
      <div className="md:hidden bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs font-semibold text-amber-900">
        📱 Devre Stüdyosu en iyi deneyimi <strong>bilgisayar veya yatay tablet</strong> ekranında sunar.
      </div>

      {/* Split Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* SVG Circuit Canvas */}
        <div className="relative flex-1 overflow-hidden bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]">
          {/* Wire Inspector */}
          {selectedWire && (
            <div
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute right-4 top-4 z-30 w-56 rounded-xl bg-white shadow-xl border border-slate-200 overflow-hidden"
            >
              <div className="bg-slate-800 px-3 py-2 text-xs font-bold text-white flex justify-between items-center">
                <span>Kablo Ayarları</span>
                <button onClick={deleteSelected} className="text-rose-300 hover:text-white"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
              <div className="p-3 space-y-2.5 text-xs">
                <p className="font-mono text-[11px] text-slate-600">
                  {partMap.get(selectedWire.a.c)?.name ?? selectedWire.a.c} ({selectedWire.a.p}) →{" "}
                  {partMap.get(selectedWire.b.c)?.name ?? selectedWire.b.c} ({selectedWire.b.p})
                </p>
                <div className="flex gap-1.5">
                  {WIRE_COLORS.map((wc) => (
                    <button
                      key={wc.hex}
                      onClick={() => setWires((prev) => prev.map((w) => (w.id === selectedWire.id ? { ...w, color: wc.hex } : w)))}
                      className={`h-5 w-5 rounded border-2 ${selectedWire.color === wc.hex ? "border-slate-900 scale-110" : "border-transparent"}`}
                      style={{ backgroundColor: wc.hex }}
                    />
                  ))}
                </div>
                <button onClick={deleteSelected} className="w-full rounded-lg bg-rose-50 border border-rose-200 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100">
                  Kabloyu Sil
                </button>
              </div>
            </div>
          )}

          {/* Component Inspector */}
          {selectedPart && (
            <div
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="absolute right-4 top-4 z-30 w-60 rounded-xl bg-white shadow-xl border border-slate-200 overflow-hidden"
            >
              <div className="bg-blue-600 px-3 py-2 text-xs font-bold text-white flex justify-between items-center">
                <span>{PART_DEFS[selectedPart.type].title}</span>
                <button onClick={rotateSelected} title="Döndür"><RotateCw className="h-3.5 w-3.5" /></button>
              </div>
              <div className="p-3 space-y-2.5 text-xs">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500">Ad</label>
                  <input
                    value={selectedPart.name}
                    onChange={(e) => setParts((prev) => prev.map((p) => (p.id === selectedPart.id ? { ...p, name: e.target.value } : p)))}
                    className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs"
                  />
                </div>

                {selectedPart.type === "led" && (
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(LED_COLORS).map(([k, info]) => (
                      <button
                        key={k}
                        onClick={() => updatePartProp(selectedPart.id, "color", k)}
                        title={info.label}
                        className={`h-5 w-5 rounded-full border-2 ${selectedPart.props.color === k ? "border-slate-900 scale-110" : "border-slate-300"}`}
                        style={{ backgroundColor: info.hex }}
                      />
                    ))}
                  </div>
                )}

                {selectedPart.type === "resistor" && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Direnç (Ω)</label>
                    <input
                      type="number"
                      min={1}
                      value={Number(selectedPart.props.ohms ?? 220)}
                      onChange={(e) => updatePartProp(selectedPart.id, "ohms", e.target.value === "" ? 1 : Number(e.target.value))}
                      className="w-full rounded border border-slate-300 px-2 py-1 font-mono text-xs"
                    />
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {[100, 220, 330, 1000, 10000].map((o) => (
                        <button
                          key={o}
                          onClick={() => updatePartProp(selectedPart.id, "ohms", o)}
                          className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          {o >= 1000 ? `${o / 1000}kΩ` : `${o}Ω`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedPart.type === "ultrasonic" && (
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-semibold text-slate-500">Mesafe (cm)</span>
                      <input
                        type="number"
                        min={2}
                        max={400}
                        value={Number(selectedPart.props.cm ?? 100)}
                        onChange={(e) => updatePartProp(selectedPart.id, "cm", e.target.value === "" ? 2 : Number(e.target.value))}
                        className="w-16 rounded border border-slate-300 px-1.5 py-0.5 text-right font-mono text-xs"
                      />
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={400}
                      value={Number(selectedPart.props.cm ?? 100)}
                      onChange={(e) => updatePartProp(selectedPart.id, "cm", Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </div>
                )}

                {selectedPart.type === "temp_sensor" && (
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-semibold text-slate-500">Sıcaklık (°C)</span>
                      <span className="font-mono font-bold">{selectedPart.props.temp ?? 25} °C</span>
                    </div>
                    <input
                      type="range"
                      min={-40}
                      max={125}
                      value={Number(selectedPart.props.temp ?? 25)}
                      onChange={(e) => updatePartProp(selectedPart.id, "temp", Number(e.target.value))}
                      className="w-full accent-rose-500"
                    />
                  </div>
                )}

                {selectedPart.type === "potentiometer" && (
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-semibold text-slate-500">Konum</span>
                      <span className="font-mono font-bold">{Math.round(Number(selectedPart.props.pos ?? 0.5) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(Number(selectedPart.props.pos ?? 0.5) * 100)}
                      onChange={(e) => updatePartProp(selectedPart.id, "pos", Number(e.target.value) / 100)}
                      className="w-full accent-blue-600"
                    />
                  </div>
                )}

                {selectedPart.type === "ldr" && (
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-semibold text-slate-500">Işık</span>
                      <span className="font-mono font-bold">{Math.round(Number(selectedPart.props.light ?? 0.5) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(Number(selectedPart.props.light ?? 0.5) * 100)}
                      onChange={(e) => updatePartProp(selectedPart.id, "light", Number(e.target.value) / 100)}
                      className="w-full accent-amber-500"
                    />
                  </div>
                )}

                {selectedPart.type === "button" && (
                  <button
                    onClick={() => updatePartProp(selectedPart.id, "pressed", !selectedPart.props.pressed)}
                    className={`w-full rounded-lg py-1.5 text-xs font-bold ${
                      selectedPart.props.pressed ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    {selectedPart.props.pressed ? "BASILI" : "SERBEST"}
                  </button>
                )}

                {selectedPart.type === "slide_switch" && (
                  <button
                    onClick={() => updatePartProp(selectedPart.id, "pos", Number(selectedPart.props.pos) === 1 ? 0 : 1)}
                    className="w-full rounded-lg bg-slate-200 py-1.5 text-xs font-bold text-slate-800"
                  >
                    Konum: {Number(selectedPart.props.pos) === 1 ? "Sağ (T2)" : "Sol (T1)"}
                  </button>
                )}

                {selectedPart.type === "multimeter" && (
                  <div className="flex gap-1.5">
                    {(["V", "A"] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => updatePartProp(selectedPart.id, "mode", m)}
                        className={`flex-1 rounded-lg py-1 text-xs font-bold ${
                          selectedPart.props.mode === m ? "bg-amber-500 text-slate-950" : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {m === "V" ? "Voltaj (V)" : "Akım (A)"}
                      </button>
                    ))}
                  </div>
                )}

                <div className="border-t border-slate-100 pt-2 text-[11px] leading-snug text-slate-600 space-y-1">
                  <p><strong className="text-slate-800">Ne işe yarar:</strong> {PART_DEFS[selectedPart.type].info}</p>
                  <p><strong className="text-slate-800">Bağlantı:</strong> {PART_DEFS[selectedPart.type].wiring}</p>
                </div>
              </div>
            </div>
          )}

          {/* Main SVG Scene */}
          <svg
            ref={svgRef}
            className="h-full w-full"
            onMouseMove={handleMouseMove}
            onMouseUp={() => setDragging(null)}
            onClick={() => setSelectedId(null)}
          >
            <g transform={`scale(${zoom})`}>
              {/* Parts layer */}
              {parts.map((part) => {
                const def = PART_DEFS[part.type];
                const isSelected = selectedId === part.id;
                const vis = visuals[part.id];
                return (
                  <g
                    key={part.id}
                    transform={`translate(${part.x}, ${part.y}) rotate(${part.rot}, ${def.pivot.x}, ${def.pivot.y})`}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      const w = clientToWorld(e.clientX, e.clientY);
                      setDragging({ id: part.id, ox: w.x - part.x, oy: w.y - part.y });
                      setSelectedId(part.id);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    style={{ cursor: "grab" }}
                  >
                    {isSelected && (
                      <rect
                        x={def.box.x - 3}
                        y={def.box.y - 3}
                        width={def.box.w + 6}
                        height={def.box.h + 6}
                        rx={4}
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth={1.5}
                        strokeDasharray="4 2"
                      />
                    )}
                    <PartSvg
                      part={part}
                      visual={vis}
                      isSimulating={isSimulating}
                      onButtonPress={(pr) => updatePartProp(part.id, "pressed", pr)}
                      onToggleSwitch={() => updatePartProp(part.id, "pos", Number(part.props.pos) === 1 ? 0 : 1)}
                    />
                  </g>
                );
              })}

              {/* Wires layer (on top of boards so connections are always clear!) */}
              {wires.map((w) => {
                const p1 = getPinXY(w.a);
                const p2 = getPinXY(w.b);
                if (!p1 || !p2) return null;
                const midX = (p1.x + p2.x) / 2;
                const d =
                  Math.abs(p1.y - p2.y) < 18
                    ? `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`
                    : `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`;
                return (
                  <g key={w.id}>
                    <path
                      d={d}
                      stroke="transparent"
                      strokeWidth={12}
                      fill="none"
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(w.id);
                      }}
                    />
                    <path
                      d={d}
                      stroke={w.color}
                      strokeWidth={selectedId === w.id ? 4.5 : 2.6}
                      fill="none"
                      strokeLinecap="round"
                      className="pointer-events-none"
                    />
                    <circle cx={p1.x} cy={p1.y} r={2.8} fill={w.color} stroke="#ffffff" strokeWidth={1} className="pointer-events-none" />
                    <circle cx={p2.x} cy={p2.y} r={2.8} fill={w.color} stroke="#ffffff" strokeWidth={1} className="pointer-events-none" />
                  </g>
                );
              })}

              {/* Live wire preview */}
              {pendingXY && (
                <line
                  x1={pendingXY.x}
                  y1={pendingXY.y}
                  x2={mouseWorld.x}
                  y2={mouseWorld.y}
                  stroke={wireColor}
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  className="pointer-events-none"
                />
              )}

              {/* Pin hit targets (always clickable on top, hidden clutter on breadboard unless hovered) */}
              {parts.map((part) => {
                const def = PART_DEFS[part.type];
                const isBB = part.type === "breadboard";
                return def.pins.map((pin) => {
                  const pt = pinWorld(part, pin.id);
                  if (!pt) return null;
                  const isPending = pendingPin?.c === part.id && pendingPin?.p === pin.id;
                  return (
                    <circle
                      key={`${part.id}:${pin.id}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={isBB ? 3.5 : 4.5}
                      fill={isPending ? "#facc15" : isBB ? "transparent" : "rgba(255,255,255,0.01)"}
                      stroke={isPending ? "#0f172a" : isBB ? "transparent" : "rgba(15,23,42,0.28)"}
                      strokeWidth={isPending ? 1.5 : 0.8}
                      className="cursor-crosshair hover:fill-amber-400 hover:stroke-slate-900"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePinClick(part.id, pin.id);
                      }}
                    >
                      <title>{`${part.name} — ${pin.label}`}</title>
                    </circle>
                  );
                });
              })}
            </g>
          </svg>
        </div>

        {/* Right Drawer: Components OR Blockly + Monaco */}
        <div className="w-[440px] lg:w-[540px] border-l border-slate-300 bg-white flex flex-col overflow-hidden">
          {rightTab === "components" ? (
            <div className="p-4 space-y-3 overflow-y-auto flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Bileşen ara (Breadboard, LCD, Servo...)"
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {PART_ORDER.map((t) => PART_DEFS[t])
                  .filter((d) => d.title.toLowerCase().includes(searchQuery.toLowerCase()) || d.short.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((def) => (
                    <button
                      key={def.type}
                      onClick={() => addPart(def.type)}
                      className="flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-blue-400 hover:bg-blue-50 transition text-left"
                    >
                      <div>
                        <span className="text-[10px] font-semibold text-blue-600">{def.group}</span>
                        <span className="text-xs font-bold text-slate-900 block">{def.title}</span>
                        <p className="text-[10px] text-slate-600 mt-1 leading-snug line-clamp-2">{def.short}</p>
                      </div>
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-blue-600 border border-blue-100">
                        <Plus className="h-3 w-3" /> Ekle
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
                <select
                  value={codeMode}
                  onChange={(e) => {
                    const next = e.target.value as "blocks" | "blocks+text" | "text";
                    if (next === "text" && !manualCpp) setManualCpp(generatedCpp);
                    setCodeMode(next);
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700"
                >
                  <option value="blocks">Bloklar</option>
                  <option value="blocks+text">Bloklar + Metin</option>
                  <option value="text">Metin (Arduino C++)</option>
                </select>
                <button
                  onClick={() => setShowSerial(!showSerial)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                    showSerial ? "bg-slate-800 text-white" : "bg-slate-200 text-slate-700"
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" /> Seri Monitör
                </button>
              </div>

              {codeMode !== "text" && (
                <div className={codeMode === "blocks+text" ? "h-[58%] min-h-[240px] border-b border-slate-200" : "flex-1"}>
                  <BlocklyEditor
                    initialState={blockState}
                    reloadKey={blockReloadKey}
                    onChange={(st, code) => {
                      setBlockState(st);
                      setGeneratedCpp(code);
                    }}
                  />
                </div>
              )}

              {codeMode !== "blocks" && (
                <div className="flex-1 min-h-[180px] overflow-hidden">
                  <MonacoEditor
                    height="100%"
                    defaultLanguage="cpp"
                    theme="vs-dark"
                    value={codeMode === "text" ? manualCpp : generatedCpp}
                    onChange={(v) => {
                      if (codeMode === "text") setManualCpp(v ?? "");
                    }}
                    options={{
                      readOnly: codeMode !== "text",
                      minimap: { enabled: false },
                      fontSize: 12,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                    }}
                  />
                </div>
              )}

              {showSerial && (
                <div className="h-36 border-t border-slate-700 bg-slate-950 flex flex-col">
                  <div className="flex items-center justify-between px-3 py-1 bg-slate-900 text-[10px] text-slate-400">
                    <span>SERİ MONİTÖR (9600 baud)</span>
                    <button onClick={() => setSerialText("")} className="hover:text-white">Temizle</button>
                  </div>
                  <pre className="flex-1 overflow-y-auto px-3 py-2 font-mono text-[11px] text-emerald-400 whitespace-pre-wrap">
                    {serialText || "Çıktı bekleniyor..."}
                  </pre>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (rtRef.current && serialInput) {
                        rtRef.current.serialIn += serialInput;
                        setSerialInput("");
                      }
                    }}
                    className="flex border-t border-slate-800"
                  >
                    <input
                      value={serialInput}
                      onChange={(e) => setSerialInput(e.target.value)}
                      placeholder="Seri porta veri gönder..."
                      className="flex-1 bg-slate-900 px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                    <button type="submit" className="bg-slate-800 px-3 text-slate-200 hover:bg-slate-700">
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
