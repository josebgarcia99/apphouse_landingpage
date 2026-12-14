"use client";

import { memo, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { cn } from "@/lib/utils";

type TurnaroundData = {
  stageW: number;
  stageH: number;
  css: string;
  frames: string[];
};

let cachedData: TurnaroundData | null = null;
let inflightPromise: Promise<TurnaroundData> | null = null;

function loadTurnaroundData(): Promise<TurnaroundData> {
  if (cachedData) return Promise.resolve(cachedData);
  if (!inflightPromise) {
    inflightPromise = fetch("/media/brand/luchador-360-data.json")
      .then((res) => {
        if (!res.ok) throw new Error("No se pudo cargar luchador-360-data.json");
        return res.json() as Promise<TurnaroundData>;
      })
      .then((json) => {
        cachedData = json;
        return json;
      });
  }
  return inflightPromise;
}

const StaticFramesLayer = memo(function StaticFramesLayer({
  frames,
}: {
  frames: string[];
}) {
  return (
    <>
      {frames.map((frameMarkup, idx) => (
        <g
          key={idx}
          data-spin-frame={idx}
          style={{ display: idx === 0 ? "block" : "none" }}
          dangerouslySetInnerHTML={{ __html: frameMarkup }}
        />
      ))}
    </>
  );
});

type LuchadorSpin360Props = {
  /** Duración en ms por cada cuadro (24 cuadros = vuelta completa de 360°). */
  frameDurationMs?: number;
  className?: string;
};

/**
 * Animación vectorial 360° cuadro por cuadro (24 ángulos centrados cada 15°)
 * del isotipo oficial de Ponte al Pedo.
 * - Renderiza en vectores puros sin pérdida de nitidez en pantallas Retina.
 * - Cambia cuadros directo en el DOM sin provocar re-renders de React.
 * - Permite arrastrar horizontalmente con el mouse o el dedo para girarlo a mano.
 */
export function LuchadorSpin360({
  frameDurationMs = 95,
  className,
}: LuchadorSpin360Props) {
  const { reduced } = useMotionPref();
  const [data, setData] = useState<TurnaroundData | null>(() => cachedData);
  const [inView, setInView] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const framesGroupRef = useRef<SVGGElement | null>(null);
  const currentFrameRef = useRef(0);
  const dragRef = useRef<{ active: boolean; startX: number; startFrame: number }>({
    active: false,
    startX: 0,
    startFrame: 0,
  });

  useEffect(() => {
    let active = true;
    loadTurnaroundData()
      .then((loaded) => {
        if (active) setData(loaded);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showFrame = (nextIdx: number, total: number) => {
    const group = framesGroupRef.current;
    if (!group || total === 0) return;
    const normalized = ((nextIdx % total) + total) % total;
    const prev = currentFrameRef.current;
    if (prev === normalized) return;
    const prevNode = group.children[prev] as SVGGElement | undefined;
    const nextNode = group.children[normalized] as SVGGElement | undefined;
    if (prevNode) prevNode.style.display = "none";
    if (nextNode) nextNode.style.display = "block";
    currentFrameRef.current = normalized;
  };

  useEffect(() => {
    if (!data || !inView || reduced) return;
    const total = data.frames.length;
    let rafId = 0;
    let lastTick = performance.now();

    const loop = (now: number) => {
      if (!dragRef.current.active && now - lastTick >= frameDurationMs) {
        const steps = Math.max(1, Math.floor((now - lastTick) / frameDurationMs));
        lastTick = now;
        showFrame(currentFrameRef.current + steps, total);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [data, inView, reduced, frameDurationMs]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!data) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startFrame: currentFrameRef.current,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !data) return;
    const deltaX = e.clientX - dragRef.current.startX;
    // Cada ~9px de arrastre gira 15° (1 cuadro)
    const frameOffset = Math.round(deltaX / 9);
    showFrame(dragRef.current.startFrame + frameOffset, data.frames.length);
  };

  const stopDrag = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      title="Arrastra para girar en 360°"
      className={cn(
        "relative aspect-[256/204] select-none touch-pan-y",
        data ? "cursor-grab active:cursor-grabbing" : "",
        className,
      )}
    >
      {data ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${data.stageW} ${data.stageH}`}
          aria-label="Luchador repartidor de Ponte al Pedo girando en 360 grados"
          role="img"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <style>{data.css}</style>
          </defs>
          <g ref={framesGroupRef}>
            <StaticFramesLayer frames={data.frames} />
          </g>
        </svg>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/media/brand/luchador-360-poster.svg"
          alt="Luchador repartidor de Ponte al Pedo"
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}
