"use client";

import { useEffect, useRef } from "react";
import { TOOLBOX, generateArduino, loadBlockly } from "./blocks";

interface BlocklyEditorProps {
  initialState: unknown;
  onChange: (state: unknown, code: string) => void;
  reloadKey: number;
}

export function BlocklyEditor({ initialState, onChange, reloadKey }: BlocklyEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<import("blockly").WorkspaceSvg | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let disposed = false;

    loadBlockly().then((Blockly) => {
      if (disposed || !hostRef.current) return;

      if (wsRef.current) {
        wsRef.current.dispose();
        wsRef.current = null;
      }

      const ws = Blockly.inject(hostRef.current, {
        toolbox: TOOLBOX,
        trashcan: true,
        grid: { spacing: 20, length: 2, colour: "#e2e8f0", snap: true },
        zoom: { controls: true, wheel: true, startScale: 0.85, maxScale: 1.6, minScale: 0.5 },
        move: { scrollbars: true, drag: true, wheel: true },
        renderer: "zelos",
      });
      wsRef.current = ws;

      if (initialState) {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          Blockly.serialization.workspaces.load(initialState as any, ws);
        } catch {
          // ignore invalid saved state
        }
      }

      const emit = () => {
        if (!wsRef.current) return;
        const st = Blockly.serialization.workspaces.save(wsRef.current);
        const code = generateArduino(wsRef.current);
        onChangeRef.current(st, code);
      };

      emit();
      ws.addChangeListener((ev) => {
        if (ev.isUiEvent) return;
        emit();
      });

      const ro = new ResizeObserver(() => {
        if (wsRef.current) Blockly.svgResize(wsRef.current);
      });
      ro.observe(hostRef.current);

      return () => ro.disconnect();
    });

    return () => {
      disposed = true;
      if (wsRef.current) {
        wsRef.current.dispose();
        wsRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  return <div ref={hostRef} className="w-full h-full min-h-[300px]" />;
}
