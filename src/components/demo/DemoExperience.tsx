"use client";

import { Check, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AdminPanel } from "@/components/appui/AdminPanel";
import { CartScreen } from "@/components/appui/CartScreen";
import { CatalogScreen } from "@/components/appui/CatalogScreen";
import { CourierScreen } from "@/components/appui/CourierScreen";
import { TrackingScreen } from "@/components/appui/TrackingScreen";
import { BrowserFrame } from "@/components/devices/BrowserFrame";
import { PhoneFrame } from "@/components/devices/PhoneFrame";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { PonteLogo } from "@/components/ui/PonteLogo";
import { restaurant } from "@/data/sectors";
import { OrderSimProvider, useOrderSim } from "@/lib/order-sim";
import { cn } from "@/lib/utils";

type DemoExperienceProps = { open: boolean; onClose: () => void };

export default function DemoExperience({ open, onClose }: DemoExperienceProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog ref={dialogRef} aria-labelledby="demo-titulo" className="dialog-full" onClose={onClose}>
      <OrderSimProvider>
        <DemoInner onClose={() => dialogRef.current?.close()} />
      </OrderSimProvider>
    </dialog>
  );
}

type CustomerView = "catalog" | "cart" | "tracking";
type DeviceTab = "cliente" | "panel" | "repartidor";

const GUIDE_STEPS = ["Menú", "Carrito", "Pedido", "Tu negocio", "Reparto"];

function DemoInner({ onClose }: { onClose: () => void }) {
  const sim = useOrderSim();
  const [view, setView] = useState<CustomerView>("catalog");
  const [tab, setTab] = useState<DeviceTab>("cliente");
  const order = sim.order;
  const theme = restaurant.theme;

  let step = 0;
  let instruction = "Cala el menú de Brasa Norte y agrega platillos con el botón «+».";
  if (!order && sim.cartCount > 0) {
    step = 1;
    instruction = "Abre el carrito, ajusta lo que vas a pedir y manda tu pedido de prueba.";
  }
  if (order) {
    if (order.status === "nuevo") {
      step = 2;
      instruction = "¡Ya cayó el pedido a la pantalla de tu negocio! Confírmalo para pasarlo a cocina.";
    } else if (order.status === "preparando") {
      step = 3;
      instruction = "El pedido se está preparando. Márcalo listo y recógelo en la app del repartidor.";
    } else if (order.status === "en_camino" || order.status === "llegando") {
      step = 4;
      instruction = "El repartidor ya va en ruta. Checa el mapa del cliente y cierra la entrega con el código.";
    } else if (order.status === "entregado") {
      step = 5;
      instruction = "¡Pedido entregado sin soltar ni un peso de comisión por venta! Puedes reiniciar cuando quieras.";
    } else {
      step = 2;
      instruction = "El negocio rechazó el pedido. Reinicia la demo para volver a calarlo.";
    }
  }

  const restart = () => {
    sim.reset();
    setView("catalog");
    setTab("cliente");
  };

  const confirmOrder = () => {
    sim.placeOrder();
    setView("tracking");
  };

  const customerScreen: ReactNode =
    view === "tracking" && order ? (
      <TrackingScreen theme={theme} order={order} onNewOrder={() => setView("catalog")} />
    ) : view === "cart" ? (
      <CartScreen
        theme={theme}
        products={restaurant.products}
        items={sim.cartItems}
        total={sim.cartTotal}
        onAdd={sim.add}
        onRemove={sim.remove}
        onConfirm={confirmOrder}
        onBack={() => setView("catalog")}
        onSeed={sim.seedCart}
      />
    ) : (
      <CatalogScreen
        sector={restaurant}
        cart={sim.cart}
        onAdd={sim.add}
        onRemove={sim.remove}
        onOpenCart={() => setView("cart")}
      />
    );

  const zoom = "var(--phone-zoom, 1)";
  const devices: Record<DeviceTab, { label: string; hint: string; node: ReactNode; alert: boolean }> = {
    cliente: {
      label: "App de tu cliente",
      hint: "Menú, carrito y mapa en vivo",
      alert: false,
      node: (
        <div className="flex flex-col items-center gap-3">
          <PhoneFrame label="App del cliente (demostración)" zoom={zoom}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view}
                className="h-full"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
              >
                {customerScreen}
              </motion.div>
            </AnimatePresence>
          </PhoneFrame>
          {order && view !== "tracking" ? (
            <button
              type="button"
              onClick={() => setView("tracking")}
              className="min-h-11 rounded-full border-2 border-[#fbd304] bg-[#1b1433] px-4 text-sm font-bold text-[#fbd304] transition-colors hover:bg-[#fbd304] hover:text-[#1b1433]"
            >
              Ver seguimiento del pedido #{order.id}
            </button>
          ) : null}
        </div>
      ),
    },
    panel: {
      label: "Pantalla de tu negocio",
      hint: "Recibe el pedido y mándalo a cocina",
      alert: order?.status === "nuevo",
      node: (
        <BrowserFrame
          label="Pantalla de control (demostración)"
          className="h-[min(560px,calc(590px*var(--phone-zoom,1)))] w-full max-w-[720px] max-xl:h-[540px]"
        >
          <AdminPanel order={order} onAdvance={sim.advance} onReject={sim.reject} className="h-full" />
        </BrowserFrame>
      ),
    },
    repartidor: {
      label: "App de tu repartidor",
      hint: "Recoge y entrega con código",
      alert:
        order?.status === "preparando" ||
        order?.status === "en_camino" ||
        order?.status === "llegando",
      node: (
        <PhoneFrame label="App de repartidor (demostración)" zoom={zoom}>
          <CourierScreen order={order} onAdvance={sim.advance} />
        </PhoneFrame>
      ),
    },
  };
  const order3: DeviceTab[] = ["cliente", "panel", "repartidor"];

  return (
    <div className="flex h-full flex-col bg-[#1b1433] text-[#f6f2f9] [--phone-zoom:1] xl:[@media(max-height:900px)]:[--phone-zoom:0.86] xl:[@media(max-height:790px)]:[--phone-zoom:0.74]">
      <div className="shrink-0 border-b-2 border-[#6c25c7]">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <PonteLogo surface="dark" className="h-9 shrink-0" title="" />
            <span className="hidden md:block">
              <DemoBadge tone="dark" interactive={false}>
                Simulador en vivo · Datos de ejemplo
              </DemoBadge>
            </span>
          </div>
          <h2 id="demo-titulo" className="sr-only">
            Simulador interactivo Ponte al Pedo
          </h2>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={restart}
              className="flex min-h-10 items-center gap-2 rounded-xl border-2 border-[#fbd304] bg-[#1b1433] px-4 text-sm font-bold text-[#fbd304] transition-colors hover:bg-[#fbd304] hover:text-[#1b1433]"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">Reiniciar demo</span>
              <span className="sm:hidden">Reiniciar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar la demostración"
              className="grid size-10 place-items-center rounded-xl border-2 border-[#1b1433] bg-[#f62566] text-[#f6f2f9] transition-colors hover:bg-[#fbd304] hover:text-[#1b1433]"
            >
              <X size={18} strokeWidth={2.6} />
            </button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="container-x py-5 lg:py-7">
          <div className="rounded-2xl border-2 border-[#6c25c7] bg-[#1b1433] p-4 sm:p-5">
            <ol className="flex gap-1.5 sm:gap-3" aria-label="Progreso de la demostración">
              {GUIDE_STEPS.map((label, index) => {
                const done = index < step;
                const current = index === step;
                return (
                  <li key={label} className="min-w-0 flex-1" aria-current={current ? "step" : undefined}>
                    <span
                      aria-hidden
                      className={cn(
                        "block h-1.5 rounded-full transition-colors duration-300",
                        current ? "bg-[#fbd304]" : done ? "bg-[#f62566]" : "bg-[#f6f2f9]/15",
                      )}
                    />
                    <span
                      className={cn(
                        "mt-2 flex items-center gap-1 truncate text-[0.74rem] font-bold sm:text-[0.82rem]",
                        current ? "text-[#fbd304]" : done ? "text-[#f6f2f9]" : "text-[#f6f2f9]/55",
                      )}
                    >
                      {done ? <Check size={13} strokeWidth={2.8} className="shrink-0 text-[#f62566]" /> : null}
                      <span className="truncate">{label}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
            <p role="status" className="mt-3.5 text-[0.95rem] leading-snug text-[#f6f2f9] sm:text-base">
              <span className="font-gin tracking-wider text-[#fbd304]">Qué sigue: </span>
              {instruction}
            </p>
          </div>

          <div className="mt-7 hidden grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-8 xl:grid">
            {order3.map((id) => (
              <div key={id} role="group" aria-label={devices[id].label} className={id === "panel" ? "min-w-0" : undefined}>
                <DeviceCaption label={devices[id].label} hint={devices[id].hint} alert={devices[id].alert} />
                <div className="flex justify-center">{devices[id].node}</div>
              </div>
            ))}
          </div>

          <div className="mt-5 xl:hidden">
            <div role="tablist" aria-label="Herramientas de la demostración" className="grid grid-cols-3 gap-1.5 rounded-2xl border-2 border-[#6c25c7] bg-[#1b1433] p-1.5">
              {order3.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`demo-tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls="demo-panel"
                  onClick={() => setTab(id)}
                  className={cn(
                    "relative flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-[0.82rem] font-extrabold transition-colors duration-150 sm:text-sm",
                    tab === id ? "bg-[#fbd304] text-[#1b1433]" : "text-[#f6f2f9]/80 hover:text-[#f6f2f9]",
                  )}
                >
                  <span className="truncate">
                    {id === "cliente" ? "Cliente" : id === "panel" ? "Tu negocio" : "Repartidor"}
                  </span>
                  {devices[id].alert && tab !== id ? (
                    <span className="relative flex size-2.5 shrink-0">
                      <span className="motion-ambient absolute inset-0 animate-pulse-ring rounded-full bg-[#f62566]" />
                      <span className="relative size-2.5 rounded-full bg-[#f62566]" />
                      <span className="sr-only">Acción pendiente</span>
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            <div
              role="tabpanel"
              id="demo-panel"
              aria-labelledby={`demo-tab-${tab}`}
              className="mt-6 flex justify-center pb-6"
            >
              {devices[tab].node}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeviceCaption({ label, hint, alert }: { label: string; hint: string; alert: boolean }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <p className="h-card text-[1.08rem] text-[#f6f2f9]">{label}</p>
        <p className="text-sm text-[#f6f2f9]/70">{hint}</p>
      </div>
      {alert ? (
        <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[#fbd304] bg-[#f62566] px-3 py-1 text-[0.72rem] font-extrabold text-[#f6f2f9]">
          <span aria-hidden className="size-1.5 rounded-full bg-[#fbd304]" />
          Muévele aquí
        </span>
      ) : null}
    </div>
  );
}
