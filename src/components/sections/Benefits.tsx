"use client";

import { ArrowDownRight, Check, Compass, Database, Minus, Smartphone, Store, User } from "lucide-react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

/**
 * Sección 4 (Fondo con diseño geométrico `back_activacion.png`):
 * Los cuatro pilares de Apphouse conforme a la Sección 2 del PDF,
 * sin repetir las gráficas ni el mapa de calor que viven en #datos.
 */
export function Benefits() {
  return (
    <section
      id="beneficios"
      aria-labelledby="beneficios-titulo"
      className="bg-section-activacion relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <div className="container-x py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="beneficios-titulo"
            tone="light"
            align="center"
            eyebrow="Los cuatro pilares de Apphouse"
            title="Control total de tu operación y un canal directo con tus clientes."
            subtitle="Apphouse te brinda las herramientas para administrar tu catálogo, recibir pedidos sin intermediarios, analizar tu operación y planear el crecimiento de tu establecimiento."
          />
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Pillar
            index="01"
            title="1. Control del establecimiento"
            text="El establecimiento mantiene el control de su catálogo de productos, precios, pedidos y organización de entregas. Cada colaborador o tomador de decisiones accede a las funciones e información que corresponden a su rol."
          >
            <RolesVisual />
          </Pillar>

          <Pillar
            index="02"
            title="2. Un canal directo sin las comisiones de intermediación del delivery"
            text="Los pedidos realizados directamente en la aplicación del establecimiento no pasan por plataformas de reparto de terceros ni generan sus comisiones. El establecimiento paga únicamente el licenciamiento y los cargos del paquete de Apphouse."
            delay={0.06}
          >
            <DirectChannelVisual />
          </Pillar>

          <Pillar
            index="03"
            title="3. Información para tomar decisiones"
            text="La propuesta reúne estadísticas de pedidos, ventas, productos, horarios y consumidores finales. Esta información ayuda a entender qué ocurre en la operación y qué requiere atención."
          >
            <DecisionPillarSummary />
          </Pillar>

          <Pillar
            index="04"
            title="4. Un aliado para planear el crecimiento y la expansión"
            text="El control de la operación y el conocimiento de la demanda aportan elementos para mejorar la oferta, organizar recursos y evaluar nuevas zonas de atención o sucursales."
            delay={0.06}
            footnote="Nota importante: Apphouse apoya estas decisiones; no garantiza su resultado."
          >
            <ExpansionPillarSummary />
          </Pillar>
        </div>
      </div>
    </section>
  );
}

type PillarProps = {
  index: string;
  title: string;
  text: string;
  children: ReactNode;
  delay?: number;
  footnote?: string;
};

function Pillar({ index, title, text, children, delay = 0, footnote }: PillarProps) {
  return (
    <Reveal delay={delay} className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-sm backdrop-blur-xs transition-all duration-300 hover:border-[#1995ad]/40 hover:shadow-md">
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="brand-gradient-bg grid size-9 place-items-center rounded-full font-mono text-xs font-bold text-white shadow-xs">
              {index}
            </span>
            <span className="eyebrow text-[#1995ad]">Pilar {index}</span>
          </div>
          <h3 className="h-card mt-4 text-[1.35rem] text-[#0f172a] sm:text-[1.55rem]">{title}</h3>
          <p className="mt-3 leading-relaxed text-[#475569]">{text}</p>
          {footnote ? (
            <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-600">
              {footnote}
            </p>
          ) : null}
        </div>
        <div className="mt-auto border-t border-slate-200/80 bg-slate-50/90 p-5 sm:p-6">{children}</div>
      </article>
    </Reveal>
  );
}

/* ---------------------- 01 · Accesos interactivos por rol ---------------------- */

const ROLES = [
  { id: "propietario", label: "Propietario", access: [true, true, true, true] },
  { id: "gerente", label: "Gerente", access: [true, true, true, false] },
  { id: "mostrador", label: "Mostrador", access: [true, false, false, false] },
] as const;
const AREAS = ["Pedidos y entregas", "Catálogo y precios", "Reportes y datos", "Accesos del equipo"];

function RolesVisual() {
  const [role, setRole] = useState<(typeof ROLES)[number]["id"]>("gerente");
  const current = ROLES.find((item) => item.id === role) ?? ROLES[0];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Selecciona un rol para ver sus permisos"
          className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs"
        >
          {ROLES.map((item) => {
            const active = item.id === role;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setRole(item.id)}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-[0.8rem] font-semibold transition-all duration-200",
                  active
                    ? "brand-gradient-bg shimmer-surface text-white shadow-xs"
                    : "shimmer-subtle text-slate-600 hover:bg-slate-100 hover:text-[#1e56a0]",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="text-xs font-semibold text-[#1995ad]">Haz clic en un rol</span>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2" aria-live="polite">
        {AREAS.map((area, index) => {
          const allowed = current.access[index];
          return (
            <li
              key={area}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors duration-200",
                allowed
                  ? "border-[#1995ad]/25 bg-white text-[#0f172a] shadow-2xs"
                  : "border-slate-200/70 bg-slate-100/70 text-slate-400",
              )}
            >
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-200",
                  allowed ? "brand-gradient-bg text-white" : "bg-slate-200 text-slate-500",
                )}
              >
                {allowed ? <Check size={12} strokeWidth={3} /> : <Minus size={12} strokeWidth={3} />}
              </span>
              {area}
              <span className="sr-only">{allowed ? ": con acceso" : ": sin acceso"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------------- 02 · Canal directo sin intermediarios ---------------------- */

function DirectChannelVisual() {
  const nodes = [
    { icon: User, label: "Tu cliente final" },
    { icon: Smartphone, label: "App con tu marca" },
    { icon: Store, label: "Tu establecimiento" },
  ];
  return (
    <div>
      <div
        className="relative grid grid-cols-3 gap-2"
        role="img"
        aria-label="El pedido va de tu cliente a tu establecimiento a través de la app con tu marca, sin plataformas intermediarias."
      >
        <span aria-hidden className="absolute left-[16.6%] right-[16.6%] top-6 h-0.5 bg-slate-200">
          <motion.span
            className="brand-gradient-bg absolute inset-y-0 left-0 w-full origin-left"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          />
        </span>
        {nodes.map(({ icon: Icon, label }, index) => (
          <div key={label} className="relative flex flex-col items-center gap-2 text-center">
            <span
              className={cn(
                "grid size-12 place-items-center rounded-full border shadow-xs",
                index === 1
                  ? "brand-gradient-bg border-transparent text-white"
                  : "border-slate-300 bg-white text-[#1e56a0]",
              )}
            >
              <Icon size={19} />
            </span>
            <span className="text-[0.8rem] font-semibold leading-tight text-[#0f172a]">{label}</span>
          </div>
        ))}
      </div>
      <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
          <dt className="font-semibold text-emerald-950">0% comisión de intermediación</dt>
          <dd className="mt-0.5 text-emerald-800">
            No pasa por aplicaciones de reparto de terceros.
          </dd>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
          <dt className="font-semibold text-[#0f172a]">Esquema transparente</dt>
          <dd className="mt-0.5 text-[#475569]">
            Solo licenciamiento mensual y cargos de tu paquete.
          </dd>
        </div>
      </dl>
    </div>
  );
}

/* ---------------------- 03 · Resumen de Información (sin duplicar gráfica) ---------------------- */

function DecisionPillarSummary() {
  const items = [
    "Pedidos y sus estados",
    "Productos más vendidos",
    "Horas pico y días con más ventas",
    "Total de ventas y ticket promedio",
    "Mapa de calor de consumidores",
    "Base de datos de consumidores finales",
  ];
  return (
    <div className="flex flex-col justify-between gap-4">
      <div className="flex flex-wrap gap-2">
        {items.map((label) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0f172a] shadow-2xs"
          >
            <Database size={12} className="text-[#1995ad]" />
            {label}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-slate-200/80 pt-3">
        <span className="text-xs text-[#475569]">
          Consulta los 6 indicadores en el tablero interactivo abajo
        </span>
        <a
          href="#datos"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e56a0] hover:underline"
        >
          Probar tablero
          <ArrowDownRight size={14} />
        </a>
      </div>
    </div>
  );
}

/* ---------------------- 04 · Resumen de Crecimiento y Expansión ---------------------- */

function ExpansionPillarSummary() {
  const steps = [
    {
      title: "Mejorar la oferta comercial",
      desc: "Ajusta tu catálogo según los productos y horarios con mayor demanda real.",
    },
    {
      title: "Organizar recursos y atención",
      desc: "Prepara tu cocina o mostrador con base en los días y horas pico registrados.",
    },
    {
      title: "Evaluar nuevas zonas o sucursales",
      desc: "Identifica dónde se concentra la actividad de tus consumidores finales.",
    },
  ];
  return (
    <ul className="grid gap-2.5 sm:grid-cols-3">
      {steps.map((item) => (
        <li
          key={item.title}
          className="rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed shadow-2xs"
        >
          <p className="flex items-center gap-1.5 font-semibold text-[#0f172a]">
            <Compass size={13} className="shrink-0 text-[#1995ad]" />
            {item.title}
          </p>
          <p className="mt-1 text-[#475569]">{item.desc}</p>
        </li>
      ))}
    </ul>
  );
}
