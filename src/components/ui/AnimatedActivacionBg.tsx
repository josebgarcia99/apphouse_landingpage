"use client";

import { useEffect, useRef } from "react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { cn } from "@/lib/utils";

type VertexSpec = {
  x: number;
  y: number;
  /** Amplitud máxima en X (0 para vértices pegados al borde derecho x=2880) */
  ax: number;
  /** Amplitud máxima en Y (0 para vértices pegados al borde inferior y=922) */
  ay: number;
  /** Velocidad angular en X (rad/s) */
  wx: number;
  /** Velocidad angular en Y (rad/s) */
  wy: number;
  /** Fase inicial en X */
  px: number;
  /** Fase inicial en Y */
  py: number;
};

/**
 * Malla triangular conectada fiel a `back_activacion.png` (viewBox 2880 x 922):
 * - Esquina inferior derecha (R3) fija.
 * - Vértices sobre el borde derecho (R0..R2 en x=2880) solo se deslizan en Y.
 * - Vértices sobre el borde inferior (B0..B5 en y=922) solo se deslizan en X.
 * - Vértices de la cresta superior (C0..C8) e interiores (M1..M4) ondulan suavemente en X y Y
 *   como una sola malla continua sin huecos ni separaciones.
 */
const VERTICES: Record<string, VertexSpec> = {
  // Borde inferior (y = 922 fijo, deslizamiento suave en X)
  B0: { x: 589, y: 922, ax: 26, ay: 0, wx: 0.48, wy: 0, px: 0.3, py: 0 },
  B1: { x: 873, y: 922, ax: 28, ay: 0, wx: 0.52, wy: 0, px: 1.4, py: 0 },
  B2: { x: 1269, y: 922, ax: 30, ay: 0, wx: 0.46, wy: 0, px: 2.5, py: 0 },
  B3: { x: 1732, y: 922, ax: 28, ay: 0, wx: 0.54, wy: 0, px: 3.6, py: 0 },
  B4: { x: 2217, y: 922, ax: 28, ay: 0, wx: 0.49, wy: 0, px: 1.9, py: 0 },
  B5: { x: 2681, y: 922, ax: 24, ay: 0, wx: 0.45, wy: 0, px: 4.1, py: 0 },

  // Borde derecho (x = 2880 fijo, deslizamiento suave en Y; R3 fijo en esquina)
  R0: { x: 2880, y: 216, ax: 0, ay: 22, wx: 0, wy: 0.51, px: 0, py: 0.8 },
  R1: { x: 2880, y: 472, ax: 0, ay: 24, wx: 0, wy: 0.46, px: 0, py: 2.1 },
  R2: { x: 2880, y: 674, ax: 0, ay: 22, wx: 0, wy: 0.53, px: 0, py: 3.4 },
  R3: { x: 2880, y: 922, ax: 0, ay: 0, wx: 0, wy: 0, px: 0, py: 0 },

  // Cresta superior (ondulación orgánica en X y Y)
  C0: { x: 535, y: 821, ax: 24, ay: 20, wx: 0.53, wy: 0.58, px: 0.6, py: 1.2 },
  C1: { x: 810, y: 720, ax: 26, ay: 22, wx: 0.49, wy: 0.54, px: 1.7, py: 2.4 },
  C2: { x: 1075, y: 670, ax: 28, ay: 24, wx: 0.45, wy: 0.51, px: 2.8, py: 0.7 },
  C3: { x: 1312, y: 582, ax: 30, ay: 26, wx: 0.52, wy: 0.47, px: 0.9, py: 3.1 },
  C4: { x: 1485, y: 647, ax: 28, ay: 24, wx: 0.47, wy: 0.56, px: 3.5, py: 1.6 },
  C5: { x: 1975, y: 830, ax: 26, ay: 20, wx: 0.51, wy: 0.49, px: 2.2, py: 4.0 },
  C6: { x: 2104, y: 781, ax: 26, ay: 22, wx: 0.46, wy: 0.55, px: 4.3, py: 0.9 },
  C7: { x: 2338, y: 489, ax: 30, ay: 26, wx: 0.54, wy: 0.48, px: 1.1, py: 2.7 },
  C8: { x: 2638, y: 381, ax: 26, ay: 24, wx: 0.48, wy: 0.52, px: 3.0, py: 1.5 },

  // Vértices interiores de la malla
  M1: { x: 1376, y: 787, ax: 28, ay: 24, wx: 0.5, wy: 0.57, px: 1.5, py: 2.9 },
  M2: { x: 2638, y: 582, ax: 26, ay: 24, wx: 0.55, wy: 0.45, px: 2.6, py: 0.5 },
  M3: { x: 2462, y: 647, ax: 28, ay: 24, wx: 0.44, wy: 0.53, px: 3.8, py: 2.2 },
  M4: { x: 2574, y: 787, ax: 26, ay: 22, wx: 0.51, wy: 0.47, px: 0.7, py: 3.7 },
};

type FaceSpec = {
  id: string;
  verts: (keyof typeof VERTICES)[];
  gradId: string;
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  c1: string;
  c2: string;
  c3?: string;
};

const FACES: FaceSpec[] = [
  // 1. Cuadrilátero extremo izquierdo (menta turquesa -> azul cobalto)
  {
    id: "af1",
    verts: ["C0", "C1", "B1", "B0"],
    gradId: "act-poly-g1",
    x1: "5%",
    y1: "60%",
    x2: "95%",
    y2: "40%",
    c1: "#42ddbb",
    c2: "#46b0ce",
    c3: "#4c74e7",
  },
  // 2. Triángulo invertido izquierdo (cobalto -> azul marino profundo)
  {
    id: "af2",
    verts: ["C1", "C2", "B1"],
    gradId: "act-poly-g2",
    x1: "0%",
    y1: "25%",
    x2: "95%",
    y2: "65%",
    c1: "#4b69e9",
    c2: "#163d7c",
  },
  // 3. Triángulo inferior izquierdo (teal océano -> azul petróleo)
  {
    id: "af3",
    verts: ["B1", "C2", "B2"],
    gradId: "act-poly-g3",
    x1: "5%",
    y1: "100%",
    x2: "85%",
    y2: "25%",
    c1: "#3295a7",
    c2: "#1d5486",
  },
  // 4. Cuadrilátero cresta central-izquierda (teal -> azul profundo)
  {
    id: "af4",
    verts: ["C2", "C3", "C4", "M1"],
    gradId: "act-poly-g4",
    x1: "0%",
    y1: "40%",
    x2: "95%",
    y2: "75%",
    c1: "#3397a8",
    c2: "#246a91",
    c3: "#194880",
  },
  // 5. Triángulo central-izquierdo (azul rey -> azul marino)
  {
    id: "af5",
    verts: ["C2", "M1", "B2"],
    gradId: "act-poly-g5",
    x1: "5%",
    y1: "0%",
    x2: "85%",
    y2: "95%",
    c1: "#4d6aeb",
    c2: "#153c7a",
  },
  // 6. Triángulo base central-izquierdo (azul pizarra -> teal medio)
  {
    id: "af6",
    verts: ["B2", "M1", "B3"],
    gradId: "act-poly-g6",
    x1: "10%",
    y1: "60%",
    x2: "95%",
    y2: "100%",
    c1: "#2b5d9f",
    c2: "#37a0af",
  },
  // 7. Gran cuadrilátero central luminoso (menta brillante -> cielo -> cobalto)
  {
    id: "af7",
    verts: ["M1", "C4", "C5", "B3"],
    gradId: "act-poly-g7",
    x1: "10%",
    y1: "25%",
    x2: "95%",
    y2: "75%",
    c1: "#42dabc",
    c2: "#47aecf",
    c3: "#4d70e9",
  },
  // 8. Triángulo inferior central (azul marino en vértice -> cobalto en base)
  {
    id: "af8",
    verts: ["B3", "C5", "B4"],
    gradId: "act-poly-g8",
    x1: "50%",
    y1: "0%",
    x2: "50%",
    y2: "100%",
    c1: "#1b4186",
    c2: "#4866e1",
  },
  // 9. Triángulo ascendente derecho (azul marino en base -> azul rey en cima)
  {
    id: "af9",
    verts: ["C6", "C7", "M3"],
    gradId: "act-poly-g9",
    x1: "5%",
    y1: "95%",
    x2: "85%",
    y2: "25%",
    c1: "#183e7f",
    c2: "#4d6aeb",
  },
  // 10. Franja diagonal derecha (cobalto -> turquesa -> menta brillante)
  {
    id: "af10",
    verts: ["C5", "C6", "M3", "M4", "B4"],
    gradId: "act-poly-g10",
    x1: "5%",
    y1: "75%",
    x2: "95%",
    y2: "25%",
    c1: "#4c75e7",
    c2: "#46b0ce",
    c3: "#42ddbb",
  },
  // 11. Triángulo inferior derecho-medio (teal -> azul pizarra)
  {
    id: "af11",
    verts: ["B4", "M4", "B5"],
    gradId: "act-poly-g11",
    x1: "5%",
    y1: "100%",
    x2: "90%",
    y2: "45%",
    c1: "#369fad",
    c2: "#2d60a3",
  },
  // 12. Cuadrilátero superior derecho (azul noche -> azul rey luminoso)
  {
    id: "af12",
    verts: ["C7", "C8", "M2", "M3"],
    gradId: "act-poly-g12",
    x1: "5%",
    y1: "55%",
    x2: "95%",
    y2: "35%",
    c1: "#153c7a",
    c2: "#4d6aeb",
  },
  // 13. Triángulo cima derecha sobre borde (teal luminoso -> azul pizarra)
  {
    id: "af13",
    verts: ["C8", "R0", "R1"],
    gradId: "act-poly-g13",
    x1: "85%",
    y1: "5%",
    x2: "45%",
    y2: "95%",
    c1: "#36a0ad",
    c2: "#2d60a3",
  },
  // 14. Faceta derecha luminosa (azul cobalto -> menta turquesa)
  {
    id: "af14",
    verts: ["C8", "R1", "R2", "M2"],
    gradId: "act-poly-g14",
    x1: "0%",
    y1: "45%",
    x2: "100%",
    y2: "55%",
    c1: "#4d6dea",
    c2: "#46b0ce",
    c3: "#43d9bd",
  },
  // 15. Cuadrilátero medio-derecho (azul petróleo -> teal)
  {
    id: "af15",
    verts: ["M3", "M2", "R2", "M4"],
    gradId: "act-poly-g15",
    x1: "10%",
    y1: "50%",
    x2: "95%",
    y2: "50%",
    c1: "#1a4c82",
    c2: "#3191a6",
  },
  // 16. Triángulo inferior derecho (azul marino -> cobalto en vértice derecho)
  {
    id: "af16",
    verts: ["M4", "R2", "B5"],
    gradId: "act-poly-g16",
    x1: "20%",
    y1: "75%",
    x2: "98%",
    y2: "5%",
    c1: "#153c7a",
    c2: "#4d6aeb",
  },
  // 17. Triángulo esquina inferior derecha (azul petróleo -> teal)
  {
    id: "af17",
    verts: ["B5", "R2", "R3"],
    gradId: "act-poly-g17",
    x1: "25%",
    y1: "35%",
    x2: "95%",
    y2: "95%",
    c1: "#1d5386",
    c2: "#3295a7",
  },
];

function buildPoints(verts: (keyof typeof VERTICES)[], t: number): string {
  return verts
    .map((key) => {
      const v = VERTICES[key];
      const dx = v.ax === 0 ? 0 : Math.sin(t * v.wx + v.px) * v.ax;
      const dy = v.ay === 0 ? 0 : Math.cos(t * v.wy + v.py) * v.ay;
      return `${(v.x + dx).toFixed(1)},${(v.y + dy).toFixed(1)}`;
    })
    .join(" ");
}

export function AnimatedActivacionBg({ className }: { className?: string }) {
  const { reduced } = useMotionPref();
  const polyRefs = useRef<(SVGPolygonElement | null)[]>([]);

  useEffect(() => {
    if (reduced) return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) * 0.001;
      for (let i = 0; i < FACES.length; i++) {
        const el = polyRefs.current[i];
        if (el) {
          el.setAttribute("points", buildPoints(FACES[i].verts, t));
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduced]);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden bg-[linear-gradient(115deg,#f8fafc_0%,#eef2f6_52%,#e4e9f0_100%)]",
        className,
      )}
    >
      <svg
        viewBox="0 0 2880 922"
        preserveAspectRatio="xMaxYMax slice"
        className="h-full w-full"
        shapeRendering="geometricPrecision"
      >
        <defs>
          {FACES.map((face) => (
            <linearGradient
              key={face.gradId}
              id={face.gradId}
              x1={face.x1}
              y1={face.y1}
              x2={face.x2}
              y2={face.y2}
            >
              <stop offset="0%" stopColor={face.c1} />
              {face.c3 ? (
                <>
                  <stop offset="52%" stopColor={face.c2} />
                  <stop offset="100%" stopColor={face.c3} />
                </>
              ) : (
                <stop offset="100%" stopColor={face.c2} />
              )}
            </linearGradient>
          ))}
        </defs>

        {FACES.map((face, idx) => (
          <polygon
            key={face.id}
            ref={(el) => {
              polyRefs.current[idx] = el;
            }}
            points={buildPoints(face.verts, 0)}
            fill={`url(#${face.gradId})`}
            stroke={`url(#${face.gradId})`}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    </div>
  );
}
