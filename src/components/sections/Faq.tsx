"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { faq } from "@/data/faq";
import { cn } from "@/lib/utils";

/**
 * Sección 8 (Fondo con diseño geométrico `back_preguntas.png`):
 * Preguntas frecuentes en cuadrícula de 2 columnas con tarjetas blancas,
 * fiel a la maqueta oficial de Apphouse.
 */
export function Faq() {
  const { reduced } = useMotionPref();
  const [open, setOpen] = useState<Record<string, boolean>>({ [faq[0].id]: true });

  return (
    <section
      id="preguntas"
      aria-labelledby="preguntas-titulo"
      className="bg-section-preguntas relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <div className="container-x py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="preguntas-titulo"
            tone="light"
            align="center"
            eyebrow="Resolvemos tus dudas antes de contratar"
            title="Preguntas frecuentes"
            subtitle="Haz clic en cada pregunta para conocer los detalles sobre tu marca, las cuatro herramientas, los paquetes y la operación."
          />
          <div className="mt-4">
            <DemoBadge tone="light">Interactivo · Haz clic en «+» para desplegar cada respuesta</DemoBadge>
          </div>
        </div>

        <Reveal delay={0.08}>
          <ul className="mt-12 grid gap-4 lg:grid-cols-2">
            {faq.map((item) => {
              const isOpen = Boolean(open[item.id]);
              return (
                <li
                  key={item.id}
                  className={cn(
                    "self-start rounded-2xl border bg-white/95 shadow-xs backdrop-blur-xs transition-all duration-300",
                    isOpen
                      ? "border-[#1995ad] shadow-md"
                      : "border-slate-200/90 hover:border-[#1995ad]/50 hover:shadow-sm",
                  )}
                >
                  <h3>
                    <button
                      type="button"
                      id={`faq-boton-${item.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => setOpen((state) => ({ ...state, [item.id]: !isOpen }))}
                      className="group flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                    >
                      <span className="h-card text-[1.02rem] text-[#0f172a] sm:text-[1.1rem]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-300",
                          isOpen
                            ? "brand-gradient-bg rotate-45 border-transparent text-white shadow-xs"
                            : "border-slate-300 bg-slate-50 text-[#1995ad] group-hover:border-[#1995ad] group-hover:bg-[#f0fdfa]",
                        )}
                      >
                        <Plus size={17} />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={`faq-panel-${item.id}`}
                        role="region"
                        aria-labelledby={`faq-boton-${item.id}`}
                        className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduced ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="space-y-2.5 border-t border-slate-100 px-5 pb-6 pt-4 text-sm leading-relaxed text-[#475569] sm:px-6">
                          {item.answer.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
