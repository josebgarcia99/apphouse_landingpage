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
import { HalftoneBg } from "@/components/ui/HalftoneBg";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Sticker } from "@/components/ui/Sticker";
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
    name: "App pa' tus clientes",
    short: "App Cliente",
    text: "Con el nombre de tu changarro: tu cliente ve tus productos, pide directo y checa por dónde viene.",
    icon: Store,
  },
  {
    id: "panel",
    name: "Panel de control en compu",
    short: "En tu Compu",
    text: "Desde tu compu o tu celular (Android y iPhone) recibes pedidos, cambias precios y ves cuánto vendiste.",
    icon: Monitor,
  },
  {
    id: "gestion",
    name: "App de tu negocio",
    short: "App Negocio",
    text: "Desde tu compu o tu celular (Android y iPhone) recibes pedidos, cambias precios y ves cuánto vendiste.",
    icon: Smartphone,
  },
  {
    id: "repartidor",
    name: "App pa' tu repartidor",
    short: "App Repartidor",
    text: "Tu muchacho ve a dónde llevar el pedido, le avisa al cliente cuando llega y entrega con código.",
    icon: Bike,
  },
];

/**
 * Sección 3 · Fondo sólido #f6f2f9 (claro oficial), limpio sin formas de fondo.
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
        <BrowserFrame label="Pantalla web de demostración" className="h-[532px] w-full">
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
      className="bg-lucha-light relative border-b-4 border-[#1b1433] text-[#1b1433]"
    >
      <span id="herramientas" className="sr-only" aria-hidden />
      <div
        id="tools-step-pill-layer"
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 overflow-visible"
      />

      {/* Patrón de puntos en modo multiplicar sobre fondo claro */}
      <HalftoneBg variant="wave" className="opacity-[0.07]" />

      {/* Stickers y estrellitas con acomodo aleatorio y tamaños variados */}
      <Sticker
        name="sticker-19"
        className="absolute left-4 top-10 z-0 hidden w-28 -rotate-10 lg:block xl:left-10 xl:w-36"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={0}
        className="absolute left-[14%] top-7 z-0 hidden w-9 -rotate-12 md:block"
      />
      <Sticker
        name="sparkle-6"
        stepOffset={2}
        className="absolute left-[19%] top-24 z-0 hidden w-4 rotate-15 xl:block"
      />
      <Sticker
        name="sparkle-3"
        stepOffset={1}
        className="absolute left-[29%] top-11 z-0 hidden w-5 -rotate-6 xl:block"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={2}
        className="absolute right-[26%] top-16 z-0 hidden w-4 rotate-12 xl:block"
      />
      <Sticker
        name="sticker-18"
        className="absolute right-4 top-10 z-0 hidden w-28 rotate-8 lg:block xl:right-10 xl:w-36"
      />
      <Sticker
        name="sparkle-2"
        stepOffset={1}
        className="absolute right-[15%] top-9 z-0 hidden w-10 rotate-8 md:block"
      />
      <Sticker
        name="sparkle-5"
        stepOffset={2}
        className="absolute left-[2%] top-[38%] z-0 hidden w-7 -rotate-12 xl:block"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={1}
        className="absolute left-[4%] top-[61%] z-0 hidden w-4 rotate-10 xl:block"
      />
      <Sticker
        name="sparkle-6"
        stepOffset={0}
        className="absolute right-[3%] top-[54%] z-0 hidden w-8 rotate-12 xl:block"
      />
      <Sticker
        name="sparkle-3"
        stepOffset={0}
        className="absolute bottom-20 left-[7%] z-0 hidden w-5 -rotate-15 lg:block"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={2}
        className="absolute bottom-10 right-[11%] z-0 hidden w-9 rotate-6 lg:block"
      />

      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="herramientas-titulo"
            theme="on-light"
            align="center"
            eyebrow="¿Cómo jala el sistema?"
            title="De tu mostrador a la casa de tu cliente, sin intermediarios"
            subtitle="Pícale a «Siguiente paso» para ver en vivo cómo se conectan la app de tu cliente, el panel de control de tu negocio y el cel de tu repartidor."
          />
        </div>

        {/* ---------- Escritorio amplio ---------- */}
        <div className="mt-12 hidden grid-cols-[264px_minmax(0,1fr)_264px] items-stretch gap-x-7 gap-y-9 xl:grid">
          <Reveal delay={0} className="flex">
            <div className="cartel-card-sm relative flex w-full flex-col items-center rounded-none bg-[#fbd304] p-5 text-center">
              <h3 className="flex items-center justify-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#1b1433] text-[#fbd304]">
                  <Store size={17} strokeWidth={2.4} />
                </span>
                <span className="h-card text-[1.12rem] leading-[1.2] text-[#1b1433]">
                  {TOOLS[0].name}
                </span>
              </h3>
              <p className="mt-2.5 text-[0.88rem] font-medium leading-relaxed text-[#1b1433]/90">
                {TOOLS[0].text}
              </p>
              <svg
                aria-hidden
                viewBox="0 0 42 26"
                className="pointer-events-none absolute left-1/2 top-[calc(100%-1px)] z-10 h-[26px] w-[42px] -translate-x-1/2 overflow-visible"
              >
                <polygon points="8,8 40,8 24,24" fill="#1b1433" />
                <polygon points="0,0 32,0 16,16" fill="#fbd304" />
              </svg>
            </div>
          </Reveal>

          <Reveal delay={0.05} className="flex min-w-0 justify-center">
            <div className="cartel-card-sm relative flex w-full max-w-[440px] flex-col items-center justify-between rounded-none bg-[#6c25c7] p-5 text-center">
              <div className="flex flex-col items-center">
                <h3 className="flex items-center justify-center gap-2.5">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#f6f2f9] px-2 py-1 text-[#6c25c7]">
                    <Monitor size={15} strokeWidth={2.4} />
                    <Smartphone size={15} strokeWidth={2.4} />
                  </span>
                  <span className="h-card text-[1.12rem] leading-[1.2] text-[#f6f2f9]">
                    Panel de control y app de tu negocio
                  </span>
                </h3>
                <p className="mt-2.5 text-[0.88rem] font-medium leading-relaxed text-[#f6f2f9]/92">
                  Desde la compu o tu celular (Android y iPhone) recibes pedidos, mueves precios y checas tus ventas.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setActiveMerchantView((prev) => (prev === "app" ? "panel" : "app"))
                }
                aria-label={
                  activeMerchantView === "app"
                    ? "Pasar la pantalla en compu al frente"
                    : "Pasar la App al frente"
                }
                className="group mt-3.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f6f2f9] p-1 text-xs font-extrabold"
              >
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1 transition-colors duration-150",
                    activeMerchantView === "panel"
                      ? "bg-[#1b1433] text-[#fbd304]"
                      : "text-[#1b1433]/75 group-hover:text-[#1b1433]",
                  )}
                >
                  <Monitor size={13} />
                  <span>En compu</span>
                </span>

                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-[#fbd304] text-[#1b1433] transition-transform duration-300 group-hover:rotate-180"
                >
                  <ArrowLeftRight size={12} strokeWidth={2.6} />
                </span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1 transition-colors duration-150",
                    activeMerchantView === "app"
                      ? "bg-[#1b1433] text-[#fbd304]"
                      : "text-[#1b1433]/75 group-hover:text-[#1b1433]",
                  )}
                >
                  <Smartphone size={13} />
                  <span>En tu cel</span>
                </span>
              </button>
              <svg
                aria-hidden
                viewBox="0 0 42 26"
                className="pointer-events-none absolute left-1/2 top-[calc(100%-1px)] z-10 h-[26px] w-[42px] -translate-x-1/2 overflow-visible"
              >
                <polygon points="8,8 40,8 24,24" fill="#1b1433" />
                <polygon points="0,0 32,0 16,16" fill="#6c25c7" />
              </svg>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="flex">
            <div className="cartel-card-sm relative flex w-full flex-col items-center rounded-none bg-[#f62566] p-5 text-center">
              <h3 className="flex items-center justify-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f6f2f9] text-[#f62566]">
                  <Bike size={17} strokeWidth={2.4} />
                </span>
                <span className="h-card text-[1.12rem] leading-[1.2] text-[#f6f2f9]">
                  {TOOLS[3].name}
                </span>
              </h3>
              <p className="mt-2.5 text-[0.88rem] font-medium leading-relaxed text-[#f6f2f9]/92">
                {TOOLS[3].text}
              </p>
              <svg
                aria-hidden
                viewBox="0 0 42 26"
                className="pointer-events-none absolute left-1/2 top-[calc(100%-1px)] z-10 h-[26px] w-[42px] -translate-x-1/2 overflow-visible"
              >
                <polygon points="8,8 40,8 24,24" fill="#1b1433" />
                <polygon points="0,0 32,0 16,16" fill="#f62566" />
              </svg>
            </div>
          </Reveal>

          <Reveal delay={0.04} className="flex justify-center">
            {device("cliente", 0.94)}
          </Reveal>

          <Reveal delay={0.08} className="flex min-w-0">
            <div className="relative flex h-[555px] w-full items-center justify-center">
              <div className="relative flex h-full w-full items-center justify-center">
                <motion.div
                  initial={false}
                  animate={
                    activeMerchantView === "panel"
                      ? { x: -16, y: 8, scale: 1, opacity: 1 }
                      : { x: -24, y: 4, scale: 0.91, opacity: 0.74 }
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

                  {activeMerchantView !== "panel" ? (
                    <button
                      type="button"
                      aria-label="Traer pantalla en compu al frente"
                      title="Pícale para traer la pantalla en compu al frente"
                      onClick={() => setActiveMerchantView("panel")}
                      className="absolute inset-0 z-30 rounded-[18px] transition-colors hover:bg-[#6c25c7]/[0.05]"
                    />
                  ) : null}
                </motion.div>

                <motion.div
                  initial={false}
                  animate={
                    activeMerchantView === "app"
                      ? { x: 68, y: 0, scale: 1, opacity: 1 }
                      : { x: 184, y: 12, scale: 0.82, opacity: 0.8 }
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

                  {activeMerchantView !== "app" ? (
                    <button
                      type="button"
                      aria-label="Traer App de negocio al frente"
                      title="Pícale para traer la App de negocio al frente"
                      onClick={() => setActiveMerchantView("app")}
                      className="absolute inset-0 z-30 rounded-[42px] transition-colors hover:bg-[#6c25c7]/[0.05]"
                    />
                  ) : null}
                </motion.div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="flex justify-center">
            {device("repartidor", 0.94)}
          </Reveal>
        </div>

        {/* ---------- Móvil, tablet y laptop ---------- */}
        <div className="mt-10 xl:hidden">
          <div className="md:grid md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-8">
            <div
              role="tablist"
              aria-label="Herramientas de Ponte al Pedo"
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
                      "relative flex shrink-0 items-center gap-2.5 rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition-all duration-150 md:items-start md:p-4",
                      isSelected
                        ? "border-[#1b1433] bg-[#6c25c7] text-[#f6f2f9] shadow-[3px_3px_0px_#1b1433]"
                        : "border-[#1b1433]/25 bg-[#f6f2f9] text-[#1b1433] hover:border-[#1b1433]",
                    )}
                  >
                    <Icon size={18} className="shrink-0 md:mt-0.5" />
                    <span>
                      <span className="md:hidden">{tool.short}</span>
                      <span className="hidden md:block">{tool.name}</span>
                      <span
                        className={cn(
                          "mt-1 hidden text-[0.8rem] font-normal leading-snug md:block",
                          isSelected ? "text-[#f6f2f9]/90" : "text-[#1b1433]/80",
                        )}
                      >
                        {tool.text}
                      </span>
                    </span>
                    {turn.includes(tool.id) ? (
                      <span className="relative flex size-2.5 shrink-0 md:absolute md:right-4 md:top-4">
                        <span className="motion-ambient absolute inset-0 animate-pulse-ring rounded-full bg-[#fbd304]" />
                        <span className="relative size-2.5 rounded-full bg-[#fbd304]" />
                        <span className="sr-only">Te toca moverle aquí</span>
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
              <p className="mb-6 text-sm leading-relaxed text-[#1b1433]/80 md:hidden">
                <strong className="font-bold text-[#1b1433]">{selectedTool.name}:</strong>{" "}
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

        {/* ---------- Barra inferior de etapas ---------- */}
        <Reveal delay={0.14}>
          <div className="mt-12">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <ol
                className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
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
                          "w-full rounded-xl border-2 px-3 py-2.5 text-left transition-all duration-150",
                          current
                            ? "border-[#1b1433] bg-[#fbd304] shadow-[2px_2px_0px_#1b1433]"
                            : done
                              ? "border-[#6c25c7] bg-[#f6f2f9] hover:border-[#1b1433]"
                              : "border-[#1b1433]/20 bg-[#f6f2f9] hover:border-[#1b1433]",
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "block h-1.5 rounded-full transition-colors duration-200",
                            current ? "bg-[#1b1433]" : done ? "bg-[#f62566]" : "bg-[#1b1433]/15",
                          )}
                        />
                        <span
                          className={cn(
                            "mt-2 flex items-center gap-1.5 text-[0.8rem] font-bold leading-tight",
                            current ? "font-extrabold text-[#1b1433]" : done ? "text-[#1b1433]" : "text-[#1b1433]/50",
                          )}
                        >
                          {done ? (
                            <Check size={14} strokeWidth={2.8} className="shrink-0 text-[#f62566]" />
                          ) : (
                            <span className="font-display text-[0.75rem] font-extrabold">0{index + 1}</span>
                          )}
                          <span className="truncate">{STATUS_META[item].label}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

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
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#1b1433] bg-[#f62566] px-5 text-sm font-extrabold text-[#f6f2f9] shadow-[3px_3px_0px_#1b1433] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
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
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-[#1b1433] bg-[#6c25c7] px-5 text-sm font-extrabold text-[#f6f2f9] shadow-[3px_3px_0px_#1b1433] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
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
                    className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-[#1b1433] bg-[#f6f2f9] text-[#1b1433] transition-colors hover:bg-[#fbd304]"
                  >
                    <RotateCcw size={15} />
                  </button>
                ) : null}
              </div>
            </div>

            {status === "rechazado" ? (
              <p className="mt-3 text-sm font-bold text-[#f62566]" role="status">
                El negocio rechazó el pedido. Pícale a «Volver a empezar» para calarlo de nuevo.
              </p>
            ) : null}
          </div>
        </Reveal>

        <p className="mx-auto mt-8 max-w-2xl text-center text-xs font-medium leading-relaxed text-[#1b1433]/75">
          Ponte al Pedo te pone la tecnología: cada negocio despacha con sus propios repartidores, y apoya las decisiones de tu changarro sin garantizar resultados.
        </p>
      </div>
    </section>
  );
}
