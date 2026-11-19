"use client";

import { useEffect, useRef } from "react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { cn } from "@/lib/utils";

type VertexSpec = {
  x: number;
  y: number;
  /** Amplitud máxima de movimiento en X (0 para vértices pegados a los bordes izquierdo/derecho) */
  ax: number;
  /** Amplitud máxima de movimiento en Y (0 para vértices pegados al borde inferior) */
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
 * Malla triangular conectada fiel al diseño `vertical_prueba_02` (viewBox 1000 x 1339):
 * - Los vértices de esquina (L4, R4) están fijos.
 * - Los vértices de los bordes laterales (L1..L3 en x=0, R1..R3 en x=1000) solo se deslizan
 *   suavemente sobre su propio borde vertical.
 * - Los vértices del borde inferior (B1, B2 en y=1339) solo se deslizan sobre el borde inferior.
 * - Los vértices interiores y de la cresta superior ondulan suavemente en X y Y como una sola malla.
 */
const VERTICES: Record<string, VertexSpec> = {
  // Borde izquierdo (x = 0 fijo, se deslizan sobre el borde Y)
  L1: { x: 0, y: 318, ax: 0, ay: 22, wx: 0, wy: 0.55, px: 0, py: 0.4 },
  L2: { x: 0, y: 646, ax: 0, ay: 28, wx: 0, wy: 0.48, px: 0, py: 1.7 },
  L3: { x: 0, y: 1138, ax: 0, ay: 24, wx: 0, wy: 0.52, px: 0, py: 3.1 },
  L4: { x: 0, y: 1339, ax: 0, ay: 0, wx: 0, wy: 0, px: 0, py: 0 },

  // Borde inferior (y = 1339 fijo, se deslizan sobre el borde X)
  B1: { x: 267, y: 1339, ax: 28, ay: 0, wx: 0.46, wy: 0, px: 0.9, py: 0 },
  B2: { x: 748, y: 1339, ax: 30, ay: 0, wx: 0.5, wy: 0, px: 2.4, py: 0 },

  // Borde derecho (x = 1000 fijo, se deslizan sobre el borde Y)
  R1: { x: 1000, y: 513, ax: 0, ay: 24, wx: 0, wy: 0.5, px: 0, py: 1.2 },
  R2: { x: 1000, y: 795, ax: 0, ay: 26, wx: 0, wy: 0.44, px: 0, py: 2.6 },
  R3: { x: 1000, y: 1054, ax: 0, ay: 24, wx: 0, wy: 0.53, px: 0, py: 4.0 },
  R4: { x: 1000, y: 1339, ax: 0, ay: 0, wx: 0, wy: 0, px: 0, py: 0 },

  // Cresta superior e interiores (ondulación orgánica en X y Y)
  T1: { x: 96, y: 369, ax: 18, ay: 22, wx: 0.52, wy: 0.61, px: 0.8, py: 1.1 },
  T2: { x: 265, y: 525, ax: 22, ay: 20, wx: 0.48, wy: 0.56, px: 1.5, py: 2.0 },
  T4: { x: 690, y: 706, ax: 24, ay: 22, wx: 0.45, wy: 0.53, px: 2.8, py: 0.6 },
  T5: { x: 761, y: 688, ax: 22, ay: 24, wx: 0.5, wy: 0.47, px: 3.4, py: 1.9 },

  M1: { x: 144, y: 1018, ax: 26, ay: 26, wx: 0.49, wy: 0.57, px: 1.3, py: 2.7 },
  M2: { x: 294, y: 898, ax: 28, ay: 26, wx: 0.55, wy: 0.46, px: 2.1, py: 0.9 },
  M3: { x: 463, y: 772, ax: 30, ay: 28, wx: 0.47, wy: 0.54, px: 0.5, py: 3.3 },
  M5: { x: 526, y: 1024, ax: 28, ay: 26, wx: 0.53, wy: 0.49, px: 3.9, py: 1.5 },
  M6: { x: 364, y: 1084, ax: 26, ay: 24, wx: 0.44, wy: 0.58, px: 2.5, py: 4.2 },
  M7: { x: 644, y: 1196, ax: 26, ay: 24, wx: 0.51, wy: 0.45, px: 1.7, py: 2.9 },
  M8: { x: 748, y: 932, ax: 28, ay: 26, wx: 0.46, wy: 0.52, px: 4.5, py: 0.8 },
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
  // 1. Triángulo superior izquierdo (azul cobalto -> azul marino)
  {
    id: "f1",
    verts: ["L1", "T1", "L2"],
    gradId: "poly-g1",
    x1: "0%",
    y1: "0%",
    x2: "90%",
    y2: "100%",
    c1: "#4f6ef2",
    c2: "#213f8e",
  },
  // 2. Cuadrilátero largo izquierdo (azul cielo -> turquesa brillante)
  {
    id: "f2",
    verts: ["L2", "T1", "M2", "M1"],
    gradId: "poly-g2",
    x1: "25%",
    y1: "0%",
    x2: "65%",
    y2: "100%",
    c1: "#507eed",
    c2: "#3ea8cf",
    c3: "#42e3c6",
  },
  // 3. Triángulo borde medio-izquierdo (teal -> azul profundo)
  {
    id: "f3",
    verts: ["L2", "M1", "L3"],
    gradId: "poly-g3",
    x1: "15%",
    y1: "0%",
    x2: "85%",
    y2: "100%",
    c1: "#3b97ad",
    c2: "#1e427d",
  },
  // 4. Cuña superior de sombra oscura a azul rey
  {
    id: "f4",
    verts: ["T1", "T2", "M3", "M2"],
    gradId: "poly-g4",
    x1: "15%",
    y1: "10%",
    x2: "90%",
    y2: "90%",
    c1: "#162f68",
    c2: "#496be9",
  },
  // 5. Cresta superior central (azul cobalto -> azul marino)
  {
    id: "f5",
    verts: ["T2", "T4", "M3"],
    gradId: "poly-g5",
    x1: "20%",
    y1: "0%",
    x2: "80%",
    y2: "100%",
    c1: "#4d6ef0",
    c2: "#1d387c",
  },
  // 6. Cuadrilátero central-izquierdo (azul noche -> azul cobalto)
  {
    id: "f6",
    verts: ["M2", "M3", "M5", "M6"],
    gradId: "poly-g6",
    x1: "80%",
    y1: "0%",
    x2: "20%",
    y2: "100%",
    c1: "#17326e",
    c2: "#4366e3",
  },
  // 7. Cuadrilátero central-derecho (azul profundo -> cobalto luminoso)
  {
    id: "f7",
    verts: ["M3", "T4", "T5", "M8", "M5"],
    gradId: "poly-g7",
    x1: "0%",
    y1: "50%",
    x2: "100%",
    y2: "30%",
    c1: "#18316d",
    c2: "#2b4ca2",
    c3: "#4f70f0",
  },
  // 8. Triángulo superior derecho (teal -> azul pizarra)
  {
    id: "f8",
    verts: ["T5", "R1", "R2"],
    gradId: "poly-g8",
    x1: "80%",
    y1: "0%",
    x2: "20%",
    y2: "100%",
    c1: "#2d98a0",
    c2: "#24598c",
  },
  // 9. Faceta derecha (cobalto -> verde agua / turquesa brillante)
  {
    id: "f9",
    verts: ["T5", "R2", "R3", "M8"],
    gradId: "poly-g9",
    x1: "0%",
    y1: "35%",
    x2: "100%",
    y2: "65%",
    c1: "#4e70ef",
    c2: "#3bb5cf",
    c3: "#42e4c3",
  },
  // 10. Triángulo esquina inferior izquierda
  {
    id: "f10",
    verts: ["L3", "B1", "L4"],
    gradId: "poly-g10",
    x1: "0%",
    y1: "100%",
    x2: "80%",
    y2: "0%",
    c1: "#2a799e",
    c2: "#183a6d",
  },
  // 11. Triángulo inferior izquierdo (azul noche -> azul rey)
  {
    id: "f11",
    verts: ["L3", "M1", "B1"],
    gradId: "poly-g11",
    x1: "10%",
    y1: "15%",
    x2: "90%",
    y2: "95%",
    c1: "#13295a",
    c2: "#4769e6",
  },
  // 12. Cuadrilátero inferior medio-izquierdo (teal oscuro)
  {
    id: "f12",
    verts: ["M1", "M2", "M6", "B1"],
    gradId: "poly-g12",
    x1: "50%",
    y1: "0%",
    x2: "50%",
    y2: "100%",
    c1: "#1a4875",
    c2: "#29779d",
  },
  // 13. Trapecio central-inferior turquesa brillante
  {
    id: "f13",
    verts: ["B1", "M6", "M5", "M7"],
    gradId: "poly-g13",
    x1: "0%",
    y1: "80%",
    x2: "95%",
    y2: "30%",
    c1: "#3da1cd",
    c2: "#42e4c4",
  },
  // 14. Cuadrilátero medio-inferior derecho (teal petróleo)
  {
    id: "f14",
    verts: ["M5", "M8", "R3", "M7"],
    gradId: "poly-g14",
    x1: "30%",
    y1: "0%",
    x2: "70%",
    y2: "100%",
    c1: "#1f5983",
    c2: "#2c849e",
  },
  // 15. Triángulo borde inferior central
  {
    id: "f15",
    verts: ["B1", "M7", "B2"],
    gradId: "poly-g15",
    x1: "20%",
    y1: "100%",
    x2: "80%",
    y2: "0%",
    c1: "#2d8ca7",
    c2: "#215c8a",
  },
  // 16. Triángulo inferior derecho (azul marino -> cobalto)
  {
    id: "f16",
    verts: ["M7", "R3", "B2"],
    gradId: "poly-g16",
    x1: "15%",
    y1: "60%",
    x2: "95%",
    y2: "10%",
    c1: "#152c62",
    c2: "#496be8",
  },
  // 17. Triángulo esquina inferior derecha (Arriba-derecha cobalto -> Abajo-izquierda turquesa)
  {
    id: "f17",
    verts: ["B2", "R3", "R4"],
    gradId: "poly-g17",
    x1: "100%",
    y1: "0%",
    x2: "0%",
    y2: "100%",
    c1: "#4e70ef",
    c2: "#3bb5cf",
    c3: "#42e4c3",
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

export function AnimatedPolyBg({ className }: { className?: string }) {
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
        "pointer-events-none absolute inset-0 overflow-hidden bg-[linear-gradient(135deg,#e4e9f0_0%,#eef2f6_50%,#f8fafc_100%)]",
        className,
      )}
    >
      <svg
        viewBox="0 0 1000 1339"
        preserveAspectRatio="none"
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
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    </div>
  );
}
