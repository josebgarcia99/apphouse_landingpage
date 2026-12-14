"use client";

import { HalftoneBg } from "@/components/ui/HalftoneBg";
import { LuchaCheckBadge, PilarIcon } from "@/components/ui/PonteIcons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Sticker } from "@/components/ui/Sticker";

type PillarItem = {
  index: 1 | 2 | 3 | 4;
  stripeColor: string;
  checkTone: "yellow" | "pink" | "purple";
  eyebrowColor: string;
  eyebrow: string;
  title: string;
  bullets: readonly [string, string, string];
};

const PILLARS: readonly PillarItem[] = [
  {
    index: 1,
    stripeColor: "#6c25c7",
    checkTone: "purple",
    eyebrowColor: "text-[#6c25c7]",
    eyebrow: "Tú mandas en tu esquina",
    title: "Control total de tu changarro",
    bullets: [
      "Cambias productos, fotos y precios al momento.",
      "Tus pedidos y entregas en orden, sin papelitos perdidos.",
      "Permisos separados para tu cajero, cocina o encargado.",
    ],
  },
  {
    index: 2,
    stripeColor: "#f62566",
    checkTone: "pink",
    eyebrowColor: "text-[#f62566]",
    eyebrow: "Cero apps vividoras",
    title: "Trato directo con tu cliente",
    bullets: [
      "Tus clientes te compran directo desde tu propia app.",
      "Tu nombre y tus colores al frente, sin anunciar a tu competencia.",
      "0% de comisión por venta: toda tu ganancia es tuya.",
    ],
  },
  {
    index: 3,
    stripeColor: "#1b1433",
    checkTone: "yellow",
    eyebrowColor: "text-[#6c25c7]",
    eyebrow: "Cuentas claras",
    title: "Números reales pa' decidir mejor",
    bullets: [
      "Checa cuánto vendiste en el día y cuánto gasta cada cliente.",
      "Mira qué productos vuelan y cuáles nomás no se mueven.",
      "Conoce tus horas pico y quiénes son tus clientes de siempre.",
    ],
  },
  {
    index: 4,
    stripeColor: "#fbd304",
    checkTone: "pink",
    eyebrowColor: "text-[#f62566]",
    eyebrow: "Sube de categoría",
    title: "Un aliado pa' crecer el negocio",
    bullets: [
      "Arma promociones en los días flojos para mover la caja.",
      "Organiza mejor tus turnos, tu cocina y a tus repartidores.",
      "Ubica por qué colonias te piden más para abrir una nueva ruta.",
    ],
  },
];

/**
 * Sección 4 · Fondo sólido #fbd304 (Amarillo oficial) + Giro 360° animado del isotipo.
 */
export function Benefits() {
  return (
    <section
      id="beneficios"
      aria-labelledby="beneficios-titulo"
      className="bg-lucha-yellow relative overflow-hidden border-b-4 border-[#1b1433] text-[#1b1433]"
    >
      {/* Patrón de rayas diagonales grunge en modo multiplicar sobre el amarillo */}
      <HalftoneBg variant="grunge" className="opacity-[0.12]" />

      {/* Stickers y estrellitas con acomodo orgánico y tamaños variados */}
      <Sticker
        name="sticker-12"
        className="absolute left-4 top-12 z-0 hidden w-24 -rotate-12 lg:block xl:left-12 xl:w-32"
      />
      <Sticker
        name="sparkle-3"
        stepOffset={0}
        className="absolute left-[18%] top-9 z-0 hidden w-10 -rotate-10 md:block"
      />
      <Sticker
        name="sparkle-6"
        stepOffset={2}
        className="absolute left-[26%] top-20 z-0 hidden w-4 rotate-12 xl:block"
      />
      <Sticker
        name="sparkle-2"
        stepOffset={1}
        className="absolute right-[19%] top-14 z-0 hidden w-6 rotate-15 md:block"
      />
      <Sticker
        name="sticker-14"
        className="absolute right-4 top-12 z-0 hidden w-24 rotate-10 lg:block xl:right-12 xl:w-32"
      />
      <Sticker
        name="sparkle-5"
        stepOffset={2}
        className="absolute left-[3%] top-[41%] z-0 hidden w-5 rotate-6 xl:block"
      />
      <Sticker
        name="sparkle-6"
        stepOffset={0}
        className="absolute right-[2%] top-[57%] z-0 hidden w-9 -rotate-12 xl:block"
      />
      <Sticker
        name="sticker-27"
        className="absolute bottom-10 left-4 z-0 hidden w-24 -rotate-6 xl:left-10 xl:block xl:w-28"
      />
      <Sticker
        name="sparkle-2"
        stepOffset={2}
        className="absolute bottom-24 left-[15%] z-0 hidden w-8 rotate-10 lg:block"
      />
      <Sticker
        name="sparkle-5"
        stepOffset={1}
        className="absolute bottom-9 right-[23%] z-0 hidden w-4 -rotate-15 lg:block"
      />
      <Sticker
        name="sparkle-3"
        stepOffset={0}
        className="absolute bottom-20 right-[14%] z-0 hidden w-6 rotate-12 lg:block"
      />
      <Sticker
        name="sticker-28"
        className="absolute bottom-10 right-4 z-0 hidden w-24 rotate-12 xl:right-10 xl:block xl:w-28"
      />

      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="beneficios-titulo"
            theme="on-yellow"
            align="center"
            eyebrow="¿Pa' qué te sirve?"
            title="Las cuatro llaves de Ponte al Pedo"
            subtitle="Hazles la quebradora a las comisiones pasadas de lanza y toma las riendas completas de tus pedidos."
          />
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
          {PILLARS.map((pillar, idx) => (
            <Reveal key={pillar.title} delay={(idx % 2) * 0.06} className="h-full">
              <article className="cartel-card group flex h-full flex-col overflow-hidden rounded-none bg-[#f6f2f9] transition-transform duration-200 hover:-translate-y-1">
                <span
                  aria-hidden
                  style={{ backgroundColor: pillar.stripeColor }}
                  className="block h-2.5 w-full shrink-0"
                />

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-center gap-4">
                    <PilarIcon index={pillar.index} />
                    <div className="min-w-0">
                      <p className={`font-display text-[0.78rem] font-extrabold uppercase tracking-[0.08em] ${pillar.eyebrowColor}`}>
                        {pillar.eyebrow}
                      </p>
                      <h3 className="h-card mt-0.5 text-[1.28rem] leading-[1.18] text-[#1b1433] sm:text-[1.38rem]">
                        {pillar.title}
                      </h3>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {pillar.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-center gap-3 text-[0.95rem] font-medium leading-snug text-[#1b1433]"
                      >
                        <LuchaCheckBadge tone={pillar.checkTone} />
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
          <p className="max-w-4xl rounded-2xl border-2 border-[#1b1433] bg-[#1b1433] px-5 py-2 text-center text-xs font-medium leading-relaxed text-[#fbd304] sm:rounded-full lg:whitespace-nowrap">
            Ponte al Pedo te da las herramientas y números para organizar tu negocio; los resultados dependen de tu operación diaria.
          </p>
        </div>
      </div>
    </section>
  );
}
