"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Sticker } from "@/components/ui/Sticker";
import { faq } from "@/data/faq";
import { cn } from "@/lib/utils";

/**
 * Sección 7 · Fondo sólido #fbd304 (Amarillo oficial), limpio sin formas de fondo.
 */
export function Faq() {
  const { reduced } = useMotionPref();
  const [open, setOpen] = useState<Record<string, boolean>>({ [faq[0].id]: true });

  return (
    <section
      id="preguntas"
      aria-labelledby="preguntas-titulo"
      className="bg-lucha-yellow relative overflow-hidden border-b-4 border-[#1b1433] text-[#1b1433]"
    >
      {/* Stickers distribuidos en márgenes */}
      <Sticker
        name="sticker-29"
        className="absolute left-4 top-10 z-0 hidden w-24 -rotate-10 lg:block xl:left-12 xl:w-28"
      />
      <Sticker
        name="sticker-30"
        className="absolute right-4 top-10 z-0 hidden w-28 rotate-8 lg:block xl:right-12 xl:w-36"
      />
      <Sticker
        name="sparkle-6"
        className="absolute right-36 top-12 z-0 hidden w-7 xl:right-52 xl:block"
      />
      <Sticker
        name="sticker-21"
        className="absolute bottom-8 left-4 z-0 hidden w-28 rotate-6 xl:left-10 xl:block xl:w-36"
      />
      <Sticker
        name="sticker-13"
        className="absolute bottom-8 right-4 z-0 hidden w-28 -rotate-8 xl:right-10 xl:block xl:w-36"
      />

      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="preguntas-titulo"
            theme="on-yellow"
            align="center"
            eyebrow="Hablando al chile"
            title="Dudas frecuentes antes de subir al ring"
            subtitle="Pícale a cada pregunta para ver cómo funciona tu app, cuánto sale y cómo despachas tus pedidos."
          />
        </div>

        <Reveal delay={0.08}>
          <ul className="mt-12 grid gap-4 lg:grid-cols-2">
            {faq.map((item) => {
              const isOpen = Boolean(open[item.id]);
              return (
                <li
                  key={item.id}
                  className={cn(
                    "self-start rounded-2xl border-2 border-[#1b1433] bg-[#f6f2f9] transition-all duration-200",
                    isOpen
                      ? "shadow-[5px_5px_0px_#1b1433]"
                      : "shadow-[3px_3px_0px_#1b1433] hover:-translate-y-0.5",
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
                      <span className="h-card text-[1.04rem] text-[#1b1433] sm:text-[1.12rem]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-9 shrink-0 place-items-center rounded-xl border-2 border-[#1b1433] transition-all duration-200",
                          isOpen
                            ? "rotate-45 bg-[#f62566] text-[#f6f2f9]"
                            : "bg-[#fbd304] text-[#1b1433] group-hover:bg-[#6c25c7] group-hover:text-[#f6f2f9]",
                        )}
                      >
                        <Plus size={18} strokeWidth={2.6} />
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
                        transition={{ duration: reduced ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="space-y-2.5 border-t-2 border-[#1b1433]/15 px-5 pb-6 pt-4 text-sm leading-relaxed text-[#1b1433]/85 sm:px-6">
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
