"use client";

import { Clock, Smartphone } from "lucide-react";
import { useDemo } from "@/components/providers/DemoProvider";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STAGES = [
  {
    title: "Contrata Apphouse",
    text: "Un solo paquete con el mismo esquema claro para tu establecimiento, donde solo varía tu volumen de pedidos.",
  },
  {
    title: "Recibe tus accesos",
    text: "Te enviamos por correo electrónico las credenciales para ingresar a tu panel administrativo.",
  },
  {
    title: "Personaliza tu app",
    text: "Configura tu identidad visual, logotipo oficial, colores, catálogo de productos y precios.",
  },
  {
    title: "Comienza a recibir pedidos",
    text: "Supervisa tu operación, organiza tus entregas y consulta tus estadísticas desde Apphouse.",
  },
];

/**
 * Sección 6 (Fondo gris con diseño geométrico):
 * ¿Cómo comienzas a utilizar Apphouse? (4 pasos de activación estilo maqueta oficial).
 */
export function Activation() {
  const { openDemo } = useDemo();

  return (
    <section
      id="activacion"
      aria-labelledby="activacion-titulo"
      className="bg-section-planes relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <div className="container-x py-20 sm:py-24 lg:py-28">
        <SectionHeading
          id="activacion-titulo"
          tone="light"
          align="center"
          eyebrow="Activación y entrega del servicio"
          title="¿Cómo comienzas a utilizar Apphouse?"
          subtitle="Cuatro pasos claros desde la contratación hasta la operación diaria de tu propio canal de pedidos."
        />

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((stage, index) => (
            <Reveal key={stage.title} delay={index * 0.06} className="h-full">
              <li className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-xs backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1995ad]/45 hover:bg-white hover:shadow-md">
                <span className="brand-gradient-bg grid size-11 shrink-0 place-items-center rounded-full font-display text-base font-bold text-white shadow-xs">
                  {index + 1}
                </span>
                <h3 className="h-card mt-5 text-[1.18rem] text-[#0f172a]">{stage.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{stage.text}</p>
              </li>
            </Reveal>
          ))}
        </ol>

        {/* Bloque compacto de prueba de demostración e información de publicación */}
        <Reveal delay={0.1}>
          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-xs backdrop-blur-xs lg:col-span-6">
              <Clock size={20} className="mt-0.5 shrink-0 text-[#1995ad]" />
              <p className="text-sm leading-relaxed text-[#475569]">
                La configuración y publicación de la aplicación con la marca de tu establecimiento en las
                tiendas oficiales puede tomar{" "}
                <strong className="font-semibold text-[#0f172a]">hasta 30 días</strong>, sujeto al proceso de
                revisión de App Store y Google Play.
              </p>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1995ad]/35 bg-[#f0fdfa]/95 p-5 shadow-xs backdrop-blur-xs sm:flex-row sm:items-center lg:col-span-6">
              <div className="flex items-start gap-3.5">
                <span className="brand-gradient-bg grid size-10 shrink-0 place-items-center rounded-xl text-white">
                  <Smartphone size={19} />
                </span>
                <div>
                  <p className="font-semibold text-[#0f172a]">Pruébalo tú mismo ahora</p>
                  <p className="text-xs text-[#475569]">
                    Explora la demo interactiva de la app, el panel y el repartidor sin registro.
                  </p>
                </div>
              </div>
              <Button variant="light" size="md" icon="play" onClick={openDemo} className="shrink-0">
                Probar la demo
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
