"use client";

import { AnimatedActivacionBg } from "@/components/ui/AnimatedActivacionBg";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

type PillarItem = {
  svg: string;
  eyebrow: string;
  title: string;
  bullets: readonly [string, string, string];
};

const PILLARS: readonly PillarItem[] = [
  {
    svg: "/media/brand/pilar_01_control.svg",
    eyebrow: "Autogestión total",
    title: "Control del establecimiento",
    bullets: [
      "Catálogo y precios al día.",
      "Pedidos y entregas en orden.",
      "Accesos definidos para cada colaborador.",
    ],
  },
  {
    svg: "/media/brand/pilar_02_sin_comisiones.svg",
    eyebrow: "Directo hacia el cliente",
    title: "Canal propio de venta",
    bullets: [
      "Venta directa en su app.",
      "Con la marca del establecimiento.",
      "Sin comisiones de intermediación.",
    ],
  },
  {
    svg: "/media/brand/pilar_03_decisiones.svg",
    eyebrow: "Estadísticas reales",
    title: "Información para tomar decisiones",
    bullets: [
      "Ventas y ticket promedio.",
      "Productos más vendidos.",
      "Horas pico y consumidores.",
    ],
  },
  {
    svg: "/media/brand/pilar_04_crecimiento.svg",
    eyebrow: "Expansión con datos",
    title: "Un aliado para planear el crecimiento",
    bullets: [
      "Mejorar la oferta y colocar promociones.",
      "Organizar recursos y turnos.",
      "Evaluar zonas.",
    ],
  },
];

/**
 * Sección 4 (Fondo con diseño geométrico `back_activacion.png`):
 * Los cuatro pilares de Apphouse alineados con la presentación comercial (2026-11-25),
 * usando los iconos SVG oficiales y lectura limpia en bullets sin saturar de mockups.
 */
export function Benefits() {
  return (
    <section
      id="beneficios"
      aria-labelledby="beneficios-titulo"
      className="relative overflow-hidden border-b border-slate-200/80 text-[#0f172a]"
    >
      <AnimatedActivacionBg />
      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="beneficios-titulo"
            tone="light"
            align="center"
            eyebrow="¿Para qué sirve?"
            title="Los cuatro pilares de Apphouse"
            subtitle="Control total de tu operación, un canal directo con tu marca e información clara para impulsar tu establecimiento."
          />
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
          {PILLARS.map((pillar, idx) => (
            <Reveal key={pillar.title} delay={(idx % 2) * 0.06} className="h-full">
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-[0_12px_32px_-14px_rgba(15,23,42,0.12)] backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1995ad]/45 hover:shadow-md">
                {/* Franja superior con el degradado oficial igual que en la diapositiva */}
                <span aria-hidden className="brand-gradient-bg block h-2 w-full shrink-0" />

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pillar.svg}
                      alt=""
                      aria-hidden
                      className="size-[52px] shrink-0 object-contain"
                    />
                    <div className="min-w-0">
                      <p className="text-[0.82rem] font-bold tracking-tight text-[#1995ad]">
                        {pillar.eyebrow}
                      </p>
                      <h3 className="h-card mt-0.5 text-[1.25rem] leading-[1.2] text-[#0f172a] sm:text-[1.35rem]">
                        {pillar.title}
                      </h3>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {pillar.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-center gap-3 text-[0.94rem] leading-snug text-[#334155]"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#1995ad]/14">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/media/brand/check.svg"
                            alt=""
                            aria-hidden
                            className="h-2.5 w-3 object-contain"
                          />
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <p className="max-w-2xl rounded-2xl border border-slate-200/85 bg-white/90 px-4 py-1.5 text-center text-xs leading-relaxed text-slate-600 shadow-[0_6px_20px_-8px_rgba(15,23,42,0.18)] backdrop-blur-md sm:rounded-full">
            Apphouse apoya la planeación y las decisiones del establecimiento; no garantiza su
            resultado.
          </p>
        </div>
      </div>
    </section>
  );
}
