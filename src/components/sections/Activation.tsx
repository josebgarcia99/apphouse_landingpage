"use client";

import { Clock } from "lucide-react";
import { HalftoneBg } from "@/components/ui/HalftoneBg";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Sticker } from "@/components/ui/Sticker";

const STAGES = [
  {
    badgeBg: "#fbd304",
    badgeText: "#1b1433",
    eyebrow: "Primera caída",
    title: "Contrata en línea",
    text: "Registra los datos de tu negocio aquí mismo y haz tu pago seguro; sin contratos forzosos ni letras escondidas.",
  },
  {
    badgeBg: "#f62566",
    badgeText: "#f6f2f9",
    eyebrow: "Segunda caída",
    title: "Recibe tus llaves",
    text: "Te mandamos a tu correo tu usuario y contraseña para que entres de volada a tu pantalla de control.",
  },
  {
    badgeBg: "#fbd304",
    badgeText: "#1b1433",
    eyebrow: "A tu medida",
    title: "Viste tu propia app",
    text: "Sube tu logo, elige los colores de tu negocio, carga tus productos con precios y da de alta tus sucursales.",
  },
  {
    badgeBg: "#f62566",
    badgeText: "#f6f2f9",
    eyebrow: "¡Suena la campana!",
    title: "A despachar pedidos",
    text: "Publicamos tu app en Google Play y App Store para que tu barrio la descargue y te pida directo sin intermediarios.",
  },
] as const;

/**
 * Sección 6 · Fondo sólido #6c25c7 (Morado Claro oficial), limpio sin formas de fondo.
 */
export function Activation() {
  return (
    <section
      id="activacion"
      aria-labelledby="activacion-titulo"
      className="bg-lucha-purple relative overflow-hidden border-b-4 border-[#1b1433] text-[#1b1433]"
    >
      {/* Patrón de rayas diagonales grunge en modo multiplicar sobre el morado */}
      <HalftoneBg variant="grunge" className="-scale-x-100 opacity-[0.22]" />

      {/* Stickers distribuidos en márgenes */}
      <Sticker
        name="sticker-17"
        className="absolute left-4 top-10 z-0 hidden w-28 -rotate-8 lg:block xl:left-10 xl:w-36"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={0}
        className="absolute left-[19%] top-10 z-0 hidden w-6 -rotate-12 md:block"
      />
      <Sticker
        name="sparkle-6"
        stepOffset={2}
        className="absolute left-[27%] top-24 z-0 hidden w-4 rotate-15 xl:block"
      />
      <Sticker
        name="sparkle-2"
        stepOffset={1}
        className="absolute right-[17%] top-18 z-0 hidden w-10 rotate-8 md:block"
      />
      <Sticker
        name="sticker-20"
        className="absolute right-4 top-10 z-0 hidden w-24 rotate-8 lg:block xl:right-12 xl:w-32"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={2}
        className="absolute left-[3%] top-[56%] z-0 hidden w-9 rotate-10 xl:block"
      />
      <Sticker
        name="sparkle-6"
        stepOffset={0}
        className="absolute right-[2%] top-[43%] z-0 hidden w-5 -rotate-12 xl:block"
      />
      <Sticker
        name="sticker-22"
        className="absolute bottom-8 left-4 z-0 hidden w-28 -rotate-6 xl:left-10 xl:block xl:w-36"
      />
      <Sticker
        name="sparkle-2"
        stepOffset={2}
        className="absolute bottom-18 left-[22%] z-0 hidden w-7 -rotate-6 lg:block"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={1}
        className="absolute bottom-10 right-[15%] z-0 hidden w-5 rotate-12 lg:block"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={0}
        className="absolute bottom-24 right-[25%] z-0 hidden w-4 -rotate-15 xl:block"
      />
      <Sticker
        name="sticker-38"
        className="absolute bottom-8 right-6 z-0 hidden w-20 rotate-12 xl:right-12 xl:block xl:w-24"
      />

      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <SectionHeading
          id="activacion-titulo"
          theme="on-purple"
          align="center"
          eyebrow="¡Suena la campana!"
          title="¿Cómo arrancas con Ponte al Pedo?"
          subtitle="Cuatro pasos derechitos para subir tu changarro al ring y empezar a recibir pedidos directos."
        />

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage, index) => (
            <Reveal key={stage.title} delay={index * 0.06} className="h-full">
              <li className="cartel-card flex h-full flex-col rounded-none bg-[#f6f2f9] p-6 transition-transform duration-200 hover:-translate-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ backgroundColor: stage.badgeBg, color: stage.badgeText }}
                    className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-[#1b1433] font-display text-lg font-extrabold shadow-[2px_2px_0px_#1b1433]"
                  >
                    {index + 1}
                  </span>
                  <span className="font-display text-[0.75rem] font-extrabold uppercase tracking-[0.08em] text-[#6c25c7]">
                    {stage.eyebrow}
                  </span>
                </div>
                <h3 className="h-card mt-5 text-[1.22rem] text-[#1b1433]">{stage.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#1b1433]/80">{stage.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>

        <Reveal delay={0.1}>
          <div className="mx-auto mt-10 max-w-3xl">
            <div className="cartel-card-sm flex items-start gap-3.5 rounded-none bg-[#fbd304] p-5 text-[#1b1433]">
              <Clock size={22} className="mt-0.5 shrink-0 text-[#1b1433]" />
              <p className="text-sm font-medium leading-relaxed text-[#1b1433]">
                El armado y publicación de tu aplicación en las tiendas oficiales puede tomar{" "}
                <strong className="font-extrabold">hasta 30 días</strong>, porque tanto Google Play como App Store revisan cada app antes de darle luz verde.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
