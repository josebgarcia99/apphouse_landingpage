"use client";

import {
  ArrowLeftRight,
  Bike,
  Check,
  Monitor,
  MousePointerClick,
  RotateCcw,
  Smartphone,
  Store,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AdminPanel } from "@/components/appui/AdminPanel";
import { CourierScreen } from "@/components/appui/CourierScreen";
import { ManagerScreen } from "@/components/appui/ManagerScreen";
import { StepHintScope } from "@/components/appui/shared";
import { TrackingScreen } from "@/components/appui/TrackingScreen";
import { BrowserFrame } from "@/components/devices/BrowserFrame";
import { PhoneFrame } from "@/components/devices/PhoneFrame";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { STATUS_FLOW, STATUS_META, seedOrder } from "@/data/orders";
import { restaurant } from "@/data/sectors";
import { OrderSimProvider, useOrderSim } from "@/lib/order-sim";
import { cn } from "@/lib/utils";

type ToolId = "cliente" | "panel" | "gestion" | "repartidor";

const TOOLS: Array<{
  id: ToolId;
  name: string;
  short: string;
  text: string;
  icon: LucideIcon;
}> = [
  {
    id: "cliente",
    name: "App para consumidores",
    short: "App Consumidores",
    text: "Con la marca del establecimiento: el cliente consulta productos, pide y sigue su entrega.",
    icon: Store,
  },
  {
    id: "panel",
    name: "Panel web de gestión",
    short: "Panel Web",
    text: "Panel web y app móvil (Android e iOS) para administrar catálogo, pedidos, entregas y estadísticas.",
    icon: Monitor,
  },
  {
    id: "gestion",
    name: "App de gestión",
    short: "App Gestión",
    text: "Panel web y app móvil (Android e iOS) para administrar catálogo, pedidos, entregas y estadísticas.",
    icon: Smartphone,
  },
  {
    id: "repartidor",
    name: "App para repartidores",
    short: "App Repartidores",
    text: "El repartidor da seguimiento al pedido y se comunica con el cliente durante la entrega.",
    icon: Bike,
  },
];

/**
 * Sección 3 (Fondo blanco plano):
 * Unifica el recorrido interactivo completo del pedido (Catálogo → Carrito →
 * Pedido → Gestión → Seguimiento y Chat) con la vista sincronizada de las
 * 4 herramientas de Apphouse.
 */
export function Tools() {
  return (
    <OrderSimProvider withSeedOrder>
      <ToolsInner />
    </OrderSimProvider>
  );
}

function ToolsInner() {
  const sim = useOrderSim();
  const setSectionInView = sim.setSectionInView;
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState<ToolId>("cliente");
  // Por defecto siempre inicia con la App (celular) al frente y el Panel web detrás
  const [activeMerchantView, setActiveMerchantView] = useState<"app" | "panel">("app");
  const order = sim.order ?? seedOrder;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSectionInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [setSectionInView]);
  const status = order.status;
  const meta = STATUS_META[status];
  const position = STATUS_FLOW.indexOf(status);
  const theme = restaurant.theme;

  const turn: ToolId[] =
    meta.actor === "establecimiento"
      ? ["panel", "gestion"]
      : meta.actor === "repartidor"
        ? ["repartidor"]
        : [];

  const renderClientScreen = () => (
    <TrackingScreen
      theme={theme}
      order={order}
      onNewOrder={() => sim.reset()}
    />
  );

  const device = (id: ToolId, zoom?: number): ReactNode => {
    if (id === "panel") {
      return (
        <BrowserFrame label="Panel web de demostración" className="h-[532px] w-full">
          <AdminPanel order={order} onAdvance={sim.advance} onReject={sim.reject} className="h-full" />
        </BrowserFrame>
      );
    }
    return (
      <div className="flex flex-col items-center">
        <PhoneFrame label={`${TOOLS.find((tool) => tool.id === id)?.name} de demostración`} zoom={zoom}>
          {id === "cliente" ? renderClientScreen() : null}
          {id === "gestion" ? (
            <ManagerScreen order={order} onAdvance={sim.advance} onReject={sim.reject} />
          ) : null}
          {id === "repartidor" ? <CourierScreen order={order} onAdvance={sim.advance} /> : null}
        </PhoneFrame>
      </div>
    );
  };

  const selectedTool = TOOLS.find((tool) => tool.id === selected) ?? TOOLS[0];

  return (
    <section
      ref={sectionRef}
      id="como-funciona"
      aria-labelledby="herramientas-titulo"
      className="bg-section-plain relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <span id="herramientas" className="sr-only" aria-hidden />
      {/* Capa sin recorte donde flotan las pastillas "Siguiente paso" sobre cualquier dispositivo */}
      <div
        id="tools-step-pill-layer"
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 overflow-visible"
      />

      <div className="container-x py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="herramientas-titulo"
            tone="light"
            align="center"
            eyebrow="¿Cómo funciona?"
            title="De tu catálogo a la puerta de tu cliente"
            subtitle="Herramientas conectadas para recibir pedidos, gestionar tu operación y coordinar cada envío en tiempo real."
          />
        </div>

        {/* ---------- Escritorio amplio: encabezados arriba alineados + 3 interactivos abajo ---------- */}
        <div className="mt-12 hidden grid-cols-[264px_minmax(0,1fr)_264px] items-stretch gap-x-7 gap-y-6 xl:grid">
          {/* FILA 1 · Encabezado Columna 1: Consumidores */}
          <Reveal delay={0} className="flex">
            <div className="flex w-full flex-col items-center rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 text-center shadow-2xs">
              <h3 className="flex items-center justify-center gap-2">
                <Store size={19} className="shrink-0 text-[#1995ad]" />
                <span className="h-card text-[1.1rem] leading-[1.22] text-[#0f172a]">
                  {TOOLS[0].name}
                </span>
              </h3>
              <p className="mt-2.5 text-[0.88rem] leading-relaxed text-[#475569]">
                {TOOLS[0].text}
              </p>
            </div>
          </Reveal>

          {/* FILA 1 · Encabezado Columna 2: Panel y app de gestión + Switch integrado */}
          <Reveal delay={0.05} className="flex min-w-0 justify-center">
            <div className="flex w-full max-w-[440px] flex-col items-center justify-between rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 text-center shadow-2xs">
              <div className="flex flex-col items-center">
                <h3 className="flex items-center justify-center gap-2">
                  <Monitor size={19} className="shrink-0 text-[#1995ad]" />
                  <Smartphone size={19} className="shrink-0 text-[#1995ad]" />
                  <span className="h-card text-[1.1rem] leading-[1.22] text-[#0f172a]">
                    Panel y app de gestión
                  </span>
                </h3>
                <p className="mt-2.5 text-[0.88rem] leading-relaxed text-[#475569]">
                  Panel web y app móvil (Android e iOS) para administrar catálogo, pedidos,
                  entregas y estadísticas.
                </p>
              </div>

              {/* Botón de Swap integrado: primero "Panel web" a la izquierda y "App" a la derecha */}
              <button
                type="button"
                onClick={() =>
                  setActiveMerchantView((prev) => (prev === "app" ? "panel" : "app"))
                }
                aria-label={
                  activeMerchantView === "app"
                    ? "Pasar el Panel web al frente"
                    : "Pasar la App al frente"
                }
                className="group mt-3.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200/90 bg-white p-1 text-xs font-semibold shadow-2xs transition-all hover:border-[#1995ad]/60"
              >
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1 transition-all duration-200",
                    activeMerchantView === "panel"
                      ? "brand-gradient-bg text-white shadow-2xs"
                      : "text-slate-600 group-hover:text-[#0f172a]",
                  )}
                >
                  <Monitor size={13} />
                  <span>Panel web</span>
                </span>

                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-100 text-[#1995ad] transition-transform duration-300 group-hover:rotate-180"
                >
                  <ArrowLeftRight size={12} strokeWidth={2.4} />
                </span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1 transition-all duration-200",
                    activeMerchantView === "app"
                      ? "brand-gradient-bg text-white shadow-2xs"
                      : "text-slate-600 group-hover:text-[#0f172a]",
                  )}
                >
                  <Smartphone size={13} />
                  <span>App</span>
                </span>
              </button>
            </div>
          </Reveal>

          {/* FILA 1 · Encabezado Columna 3: Repartidores */}
          <Reveal delay={0.1} className="flex">
            <div className="flex w-full flex-col items-center rounded-2xl border border-slate-200/90 bg-slate-50/90 p-5 text-center shadow-2xs">
              <h3 className="flex items-center justify-center gap-2">
                <Bike size={19} className="shrink-0 text-[#1995ad]" />
                <span className="h-card text-[1.1rem] leading-[1.22] text-[#0f172a]">
                  {TOOLS[3].name}
                </span>
              </h3>
              <p className="mt-2.5 text-[0.88rem] leading-relaxed text-[#475569]">
                {TOOLS[3].text}
              </p>
            </div>
          </Reveal>

          {/* FILA 2 · Dispositivo Columna 1: App Consumidores */}
          <Reveal delay={0.04} className="flex justify-center">
            {device("cliente", 0.94)}
          </Reveal>

          {/* FILA 2 · Dispositivos Columna 2: App Establecimiento al frente + Panel Web detrás */}
          <Reveal delay={0.08} className="flex min-w-0">
            <div className="relative flex h-[555px] w-full items-center justify-center">
              <div className="relative flex h-full w-full items-center justify-center">
                {/* Capa A: Panel Web del Establecimiento */}
                <motion.div
                  initial={false}
                  animate={
                    activeMerchantView === "panel"
                      ? {
                          x: -16,
                          y: 8,
                          scale: 1,
                          opacity: 1,
                        }
                      : {
                          x: -24,
                          y: 4,
                          scale: 0.91,
                          opacity: 0.74,
                        }
                  }
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "absolute w-[93%] max-w-[548px]",
                    activeMerchantView === "panel" ? "z-20" : "z-10",
                  )}
                >
                  <div className={cn(activeMerchantView !== "panel" && "pointer-events-none")}>
                    <StepHintScope active={activeMerchantView === "panel"}>
                      {device("panel")}
                    </StepHintScope>
                  </div>

                  {/* Si está atrás, permitir clic directo sobre la ventana asomada para traerla al frente */}
                  {activeMerchantView !== "panel" ? (
                    <button
                      type="button"
                      aria-label="Traer Panel web al frente"
                      title="Haz clic para traer el Panel web al frente"
                      onClick={() => setActiveMerchantView("panel")}
                      className="absolute inset-0 z-30 rounded-[18px] transition-colors hover:bg-[#1995ad]/[0.04]"
                    />
                  ) : null}
                </motion.div>

                {/* Capa B: Celular App de Establecimiento (por defecto al frente) */}
                <motion.div
                  initial={false}
                  animate={
                    activeMerchantView === "app"
                      ? {
                          x: 68,
                          y: 0,
                          scale: 1,
                          opacity: 1,
                        }
                      : {
                          x: 184,
                          y: 12,
                          scale: 0.82,
                          opacity: 0.8,
                        }
                  }
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "relative",
                    activeMerchantView === "app" ? "z-20" : "z-10",
                  )}
                >
                  <div className={cn(activeMerchantView !== "app" && "pointer-events-none")}>
                    <StepHintScope active={activeMerchantView === "app"}>
                      {device("gestion", 0.94)}
                    </StepHintScope>
                  </div>

                  {/* Si el celular está atrás asomado a la derecha, clic directo lo trae al frente */}
                  {activeMerchantView !== "app" ? (
                    <button
                      type="button"
                      aria-label="Traer App de establecimiento al frente"
                      title="Haz clic para traer la App de establecimiento al frente"
                      onClick={() => setActiveMerchantView("app")}
                      className="absolute inset-0 z-30 rounded-[42px] transition-colors hover:bg-[#1995ad]/[0.04]"
                    />
                  ) : null}
                </motion.div>
              </div>
            </div>
          </Reveal>

          {/* FILA 2 · Dispositivo Columna 3: App Repartidores */}
          <Reveal delay={0.12} className="flex justify-center">
            {device("repartidor", 0.94)}
          </Reveal>
        </div>

        {/* ---------- Móvil, tablet y laptop: selector de pestañas interactivo ---------- */}
        <div className="mt-10 xl:hidden">
          <div className="md:grid md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-8">
            <div
              role="tablist"
              aria-label="Herramientas de Apphouse"
              aria-orientation="horizontal"
              className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0 md:flex-col md:overflow-visible"
            >
              {TOOLS.map((tool) => {
                const isSelected = tool.id === selected;
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    role="tab"
                    id={`herramienta-tab-${tool.id}`}
                    aria-selected={isSelected}
                    aria-controls="herramienta-panel"
                    onClick={() => setSelected(tool.id)}
                    className={cn(
                      "relative flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all duration-300 md:items-start md:p-4",
                      isSelected
                        ? "brand-gradient-bg shimmer-surface border-transparent text-white shadow-md"
                        : "shimmer-subtle border-slate-300 bg-slate-50 text-[#0f172a] hover:border-[#1995ad] hover:bg-white",
                    )}
                  >
                    <Icon size={18} className="shrink-0 md:mt-0.5" />
                    <span>
                      <span className="md:hidden">{tool.short}</span>
                      <span className="hidden md:block">{tool.name}</span>
                      <span
                        className={cn(
                          "mt-1 hidden text-[0.8rem] font-normal leading-snug md:block",
                          isSelected ? "text-white/90" : "text-[#475569]",
                        )}
                      >
                        {tool.text}
                      </span>
                    </span>
                    {turn.includes(tool.id) ? (
                      <span className="relative flex size-2.5 shrink-0 md:absolute md:right-4 md:top-4">
                        <span className="motion-ambient absolute inset-0 animate-pulse-ring rounded-full bg-[#2dd4bf]" />
                        <span className="relative size-2.5 rounded-full bg-[#2dd4bf]" />
                        <span className="sr-only">Acción pendiente en esta herramienta</span>
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              id="herramienta-panel"
              aria-labelledby={`herramienta-tab-${selected}`}
              className="mt-8 md:mt-0"
            >
              <p className="mb-6 text-sm leading-relaxed text-[#475569] md:hidden">
                <strong className="font-semibold text-[#0f172a]">{selectedTool.name}:</strong>{" "}
                {selectedTool.text}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selected}
                  className="flex justify-center"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  {device(selected)}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ---------- Barra inferior de etapas y botón de avance ---------- */}
        <Reveal delay={0.14}>
          <div className="mt-12 rounded-3xl border border-slate-200/90 bg-slate-50/90 p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              {/* Línea de progreso interactiva de las 5 etapas */}
              <ol
                className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
                aria-label="Recorrido de estados del pedido"
              >
                {STATUS_FLOW.map((item, index) => {
                  const done = status !== "rechazado" && index < position;
                  const current = status !== "rechazado" && index === position;
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        aria-current={current ? "step" : undefined}
                        onClick={() => {
                          sim.setStatus(item);
                        }}
                        className={cn(
                          "w-full rounded-xl border px-3 py-2.5 text-left transition-all duration-200",
                          current
                            ? "border-[#1995ad] bg-[#1995ad]/12 shadow-2xs"
                            : done
                              ? "border-[#2dd4bf]/45 bg-[#f0fdfa]/80 hover:border-[#1995ad]/60"
                              : "border-slate-200 bg-white/80 hover:border-slate-300 hover:bg-white",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "block h-1.5 rounded-full transition-colors duration-300",
                            done || current ? "brand-gradient-bg" : "bg-slate-200",
                          )}
                        />
                        <span
                          className={cn(
                            "mt-2 flex items-center gap-1.5 text-[0.78rem] font-semibold leading-tight",
                            current ? "font-bold text-[#1e56a0]" : done ? "text-[#0f172a]" : "text-slate-400",
                          )}
                        >
                          {done ? (
                            <Check size={13} className="shrink-0 text-[#1995ad]" />
                          ) : (
                            <span className="text-[0.7rem]">0{index + 1}</span>
                          )}
                          <span className="truncate">{STATUS_META[item].label}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {/* Botón único de acción principal (+ Reiniciar discreto solo si ya avanzó) */}
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                {meta.action ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (status === "preparando" && !sim.kitchenReady) {
                        sim.markKitchenReady();
                        return;
                      }
                      sim.advance();
                    }}
                    className="brand-gradient-bg shimmer-surface inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-[0_10px_25px_-6px_rgba(25,149,173,0.5)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <MousePointerClick size={16} />
                    <span>Siguiente paso</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sim.reset();
                    }}
                    className="brand-gradient-bg shimmer-surface inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-[0_10px_25px_-6px_rgba(25,149,173,0.5)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <RotateCcw size={15} />
                    <span>Volver a empezar</span>
                  </button>
                )}

                {position > 0 && meta.action ? (
                  <button
                    type="button"
                    aria-label="Reiniciar recorrido"
                    title="Reiniciar recorrido"
                    onClick={() => {
                      sim.reset();
                    }}
                    className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#1995ad] hover:text-[#1e56a0]"
                  >
                    <RotateCcw size={15} />
                  </button>
                ) : null}
              </div>
            </div>

            {status === "rechazado" ? (
              <p className="mt-3 text-sm font-medium text-rose-700" role="status">
                El establecimiento rechazó el pedido. Haz clic en «Volver a empezar» para probar de nuevo.
              </p>
            ) : null}
          </div>
        </Reveal>

        {/* ---------- Nota legal discreta ---------- */}
        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-slate-500">
          Apphouse proporciona la tecnología: no suministra repartidores ni realiza el reparto
          físico, y apoya las decisiones del establecimiento sin garantizar su resultado.
        </p>
      </div>
    </section>
  );
}
