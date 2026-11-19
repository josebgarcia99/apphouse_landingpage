"use client";

import {
  Bike,
  Check,
  Info,
  MessageCircle,
  Monitor,
  MousePointerClick,
  Play,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Store,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { AdminPanel } from "@/components/appui/AdminPanel";
import { CartScreen, ConfirmedScreen } from "@/components/appui/CartScreen";
import { CatalogScreen } from "@/components/appui/CatalogScreen";
import { CourierScreen } from "@/components/appui/CourierScreen";
import { ManagerScreen } from "@/components/appui/ManagerScreen";
import { TrackingScreen } from "@/components/appui/TrackingScreen";
import { BrowserFrame } from "@/components/devices/BrowserFrame";
import { PhoneFrame } from "@/components/devices/PhoneFrame";
import { useDemo } from "@/components/providers/DemoProvider";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { STATUS_FLOW, STATUS_META } from "@/data/orders";
import { restaurant } from "@/data/sectors";
import { OrderSimProvider, useOrderSim } from "@/lib/order-sim";
import { cn } from "@/lib/utils";

type ToolId = "cliente" | "panel" | "gestion" | "repartidor";
type ClientSubView = "catalogo" | "carrito" | "seguimiento";

const TOOLS: Array<{
  id: ToolId;
  name: string;
  short: string;
  text: string;
  badge: string;
  icon: LucideIcon;
}> = [
  {
    id: "cliente",
    name: "Aplicación para consumidores finales",
    short: "App Cliente",
    badge: "Con la marca de tu negocio",
    text: "Cuenta con la marca del establecimiento y permite consultar productos, realizar pedidos, dar seguimiento a las entregas y comunicarse con el repartidor.",
    icon: Smartphone,
  },
  {
    id: "panel",
    name: "Panel web del establecimiento",
    short: "Panel Web",
    badge: "Administración y estadísticas",
    text: "Permite administrar el catálogo de productos, precios, pedidos y organización de entregas, así como consultar datos y estadísticas de la actividad.",
    icon: Monitor,
  },
  {
    id: "gestion",
    name: "Aplicación de gestión para el establecimiento",
    short: "App Gestión",
    badge: "Operación en mostrador",
    text: "Permite atender pedidos entrantes, actualizar su preparación, organizar entregas y supervisar la operación diaria según el rol asignado.",
    icon: Store,
  },
  {
    id: "repartidor",
    name: "Aplicación para repartidores",
    short: "App Repartidor",
    badge: "Seguimiento y chat en entrega",
    text: "Permite participar en el seguimiento de los pedidos y mantener comunicación directa con el consumidor final durante la entrega.",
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
  const { openDemo } = useDemo();
  const [selected, setSelected] = useState<ToolId>("cliente");
  const [clientView, setClientView] = useState<ClientSubView>("seguimiento");
  const order = sim.order;
  const status = order?.status ?? "nuevo";
  const meta = STATUS_META[status];
  const position = STATUS_FLOW.indexOf(status);
  const theme = restaurant.theme;

  const turn: ToolId[] =
    meta.actor === "establecimiento"
      ? ["panel", "gestion"]
      : meta.actor === "repartidor"
        ? ["repartidor"]
        : [];

  const renderClientScreen = () => {
    if (clientView === "catalogo") {
      return (
        <CatalogScreen
          sector={restaurant}
          cart={sim.cart}
          onAdd={sim.add}
          onRemove={sim.remove}
          onOpenCart={() => setClientView("carrito")}
        />
      );
    }
    if (clientView === "carrito") {
      const justPlaced = sim.cartCount === 0 && sim.placed > 0 && sim.order;
      if (justPlaced) {
        return (
          <ConfirmedScreen
            theme={theme}
            orderId={justPlaced.id}
            total={justPlaced.total}
            onTrack={() => setClientView("seguimiento")}
            trackLabel="Ver seguimiento en vivo"
          />
        );
      }
      return (
        <CartScreen
          theme={theme}
          products={restaurant.products}
          items={sim.cartItems}
          total={sim.cartTotal}
          onAdd={sim.add}
          onRemove={sim.remove}
          onConfirm={() => {
            sim.placeOrder();
            setClientView("seguimiento");
          }}
          onBack={() => setClientView("catalogo")}
          onSeed={sim.seedCart}
        />
      );
    }
    return order ? (
      <TrackingScreen
        theme={theme}
        order={order}
        onNewOrder={() => setClientView("catalogo")}
      />
    ) : (
      <CatalogScreen
        sector={restaurant}
        cart={sim.cart}
        onAdd={sim.add}
        onRemove={sim.remove}
        onOpenCart={() => setClientView("carrito")}
      />
    );
  };

  const device = (id: ToolId, zoom?: number): ReactNode => {
    if (id === "panel") {
      return (
        <BrowserFrame label="Panel web de demostración" className="h-[472px] w-full">
          <AdminPanel order={order} onAdvance={sim.advance} onReject={sim.reject} className="h-full" />
        </BrowserFrame>
      );
    }
    return (
      <div className="flex flex-col items-center gap-2.5">
        {id === "cliente" ? (
          <div
            role="group"
            aria-label="Pantalla de la app del cliente"
            className="flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 p-1 text-[11px] font-semibold shadow-2xs"
          >
            {(
              [
                { key: "catalogo", label: "Catálogo" },
                { key: "carrito", label: `Carrito (${sim.cartCount})` },
                { key: "seguimiento", label: "Seguimiento" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setClientView(tab.key)}
                className={cn(
                  "rounded-full px-2.5 py-1 transition-all",
                  clientView === tab.key
                    ? "brand-gradient-bg text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : null}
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
      id="como-funciona"
      aria-labelledby="herramientas-titulo"
      className="bg-section-plain relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <span id="herramientas" className="sr-only" aria-hidden />

      <div className="container-x py-20 sm:py-24 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <SectionHeading
            id="herramientas-titulo"
            tone="light"
            align="center"
            eyebrow="¿Cómo funciona? · Las 4 herramientas de Apphouse"
            title="Del catálogo a la puerta de tus clientes: cuatro herramientas conectadas."
            subtitle="Arma un pedido desde el catálogo de la app del cliente o avanza el pedido activo (#A-1042) para ver cómo responden simultáneamente la app del consumidor, el panel web, la app de gestión y la app de repartidores."
          />
        </div>

        {/* ---------- Barra de control interactiva con destello ---------- */}
        <Reveal delay={0.08}>
          <div className="mt-10 rounded-3xl border border-[#1995ad]/30 bg-slate-50/90 p-5 shadow-md sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="brand-gradient-bg rounded-xl px-3.5 py-1.5 font-mono text-sm font-bold text-white shadow-xs">
                  Pedido #{order?.id}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0f172a]">
                    Estado actual: <span className="text-[#1e56a0]">{meta.label}</span>
                  </p>
                  <p className="text-xs text-[#475569]">
                    Avanza el estado con el botón con destello o cambia la vista de la App Cliente a «Catálogo» para armar otro pedido
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {meta.action ? (
                  <button
                    type="button"
                    onClick={() => {
                      setClientView("seguimiento");
                      sim.advance();
                    }}
                    className="brand-gradient-bg shimmer-surface inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-[0_10px_25px_-6px_rgba(25,149,173,0.5)] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <MousePointerClick size={16} />
                    <span>Siguiente paso: {meta.action}</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setClientView("catalogo");
                    setSelected("cliente");
                  }}
                  className="shimmer-subtle inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#1995ad]/40 bg-white px-4 text-sm font-semibold text-[#1e56a0] transition-colors hover:bg-[#f0fdfa]"
                >
                  <ShoppingBag size={14} />
                  Explorar catálogo / carrito
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sim.reset();
                    setClientView("seguimiento");
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-[#1995ad] hover:text-[#1e56a0]"
                >
                  <RotateCcw size={14} />
                  Reiniciar
                </button>
                <button
                  type="button"
                  onClick={openDemo}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#1995ad]/40 bg-[#f0fdfa] px-4 text-sm font-semibold text-[#1e56a0] transition-colors hover:bg-[#1995ad]/15"
                >
                  <Play size={14} />
                  Pantalla completa
                </button>
              </div>
            </div>

            {/* Línea de progreso de los 6 estados */}
            <ol
              className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
              aria-label="Recorrido de estados del pedido"
            >
              {STATUS_FLOW.map((item, index) => {
                const done = status !== "rechazado" && index < position;
                const current = status !== "rechazado" && index === position;
                return (
                  <li
                    key={item}
                    aria-current={current ? "step" : undefined}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 transition-all duration-300",
                      current
                        ? "border-[#1995ad] bg-white shadow-xs"
                        : done
                          ? "border-[#2dd4bf]/40 bg-[#f0fdfa]/70"
                          : "border-slate-200 bg-white/60",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "block h-1.5 rounded-full transition-colors duration-500",
                        done || current ? "brand-gradient-bg" : "bg-slate-200",
                      )}
                    />
                    <span
                      className={cn(
                        "mt-2 flex items-center gap-1.5 text-[0.78rem] font-semibold leading-tight",
                        current ? "text-[#1e56a0]" : done ? "text-[#0f172a]" : "text-slate-400",
                      )}
                    >
                      {done ? (
                        <Check size={13} className="shrink-0 text-[#1995ad]" />
                      ) : (
                        <span className="font-mono text-[0.7rem]">0{index + 1}</span>
                      )}
                      {STATUS_META[item].label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {status === "rechazado" ? (
              <p className="mt-4 text-sm font-medium text-rose-700" role="status">
                El establecimiento rechazó el pedido. Haz clic en «Reiniciar» para volver a probar.
              </p>
            ) : null}
          </div>
        </Reveal>

        {/* ---------- Escritorio amplio: las cuatro herramientas sincronizadas ---------- */}
        <div className="mt-12 hidden grid-cols-[auto_minmax(0,1fr)_auto_auto] items-end gap-x-6 xl:grid">
          {TOOLS.map((tool, index) => (
            <Reveal key={tool.id} delay={index * 0.06}>
              <ToolColumn tool={tool} active={turn.includes(tool.id)}>
                {device(tool.id, 0.8)}
              </ToolColumn>
            </Reveal>
          ))}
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

        {/* ---------- Notas clave del PDF: Comunicación y Repartidores ---------- */}
        <Reveal delay={0.12}>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#1995ad]/25 bg-[#f0fdfa] p-5">
              <MessageCircle size={20} className="mt-0.5 shrink-0 text-[#1995ad]" />
              <div className="text-sm leading-relaxed text-[#0f172a]">
                <strong className="font-semibold">Comunicación directa durante la entrega:</strong>{" "}
                <span className="text-[#475569]">
                  Tanto la aplicación para consumidores finales como la aplicación para repartidores
                  permiten dar seguimiento al pedido y mantener comunicación directa entre ambos
                  durante el trayecto de entrega.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <Info size={20} className="mt-0.5 shrink-0 text-[#1e56a0]" />
              <div className="text-sm leading-relaxed text-[#0f172a]">
                <strong className="font-semibold">Organización de entregas por el establecimiento:</strong>{" "}
                <span className="text-[#475569]">
                  El establecimiento contrata Apphouse y organiza sus entregas. Apphouse proporciona
                  la tecnología; no suministra repartidores ni realiza el reparto físico.
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

type ToolColumnProps = {
  tool: (typeof TOOLS)[number];
  active: boolean;
  children: ReactNode;
};

function ToolColumn({ tool, active, children }: ToolColumnProps) {
  const Icon = tool.icon;
  return (
    <div className={cn(tool.id === "panel" ? "min-w-0" : "w-[224px]")}>
      <div className="relative">
        {children}
        <AnimatePresence>
          {active ? (
            <motion.span
              key="turn"
              className="brand-gradient-bg shimmer-surface absolute -top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[0.7rem] font-bold text-white shadow-md"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
            >
              <span aria-hidden className="size-1.5 rounded-full bg-white" />
              Siguiente acción aquí
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
        <span className="inline-block rounded-full bg-[#1995ad]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1e56a0]">
          {tool.badge}
        </span>
        <p className="mt-2 flex items-start gap-2">
          <Icon size={17} className="mt-0.5 shrink-0 text-[#1995ad]" />
          <span className="h-card text-[1rem] text-[#0f172a]">{tool.name}</span>
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{tool.text}</p>
      </div>
    </div>
  );
}
