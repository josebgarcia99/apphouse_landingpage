"use client";

import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  BatteryCharging,
  Bike,
  Camera,
  Check,
  Clock,
  Crosshair,
  Info,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  RotateCw,
  Settings,
  ShoppingCart,
  Smartphone,
  Store,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { Order } from "@/data/orders";
import { SmartImage } from "@/components/ui/SmartImage";
import { restaurant } from "@/data/sectors";
import { useOrderSim } from "@/lib/order-sim";
import { cn, formatMXN } from "@/lib/utils";
import { NextStepPill, StatusBar } from "./shared";

type CourierScreenProps = {
  order: Order | null;
  onAdvance: () => void;
};

const COURIER_FONT_STYLE: CSSProperties = {
  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", var(--font-figtree), sans-serif',
  letterSpacing: "-0.012em",
};

// Sub-etapas dentro de la fase "llegando" del repartidor
type LlegandoSubStep = "rep04" | "rep05" | "rep06" | "rep07";

/**
 * Aplicación para repartidores (Sección 3 — "¿Cómo funciona?"):
 * Recrea fielmente las pantallas reales rep 01 a/b → rep 02 → rep 03 →
 * rep 04 → rep 05 a/b → rep 06 → rep 07 → rep 08 (3 s) → rep 01.
 */
export function CourierScreen({ order, onAdvance }: CourierScreenProps) {
  const sim = useOrderSim();
  const kitchenReady = sim.kitchenReady;

  const status = order?.status ?? "nuevo";

  // Sub-pasos dentro de "llegando": rep04 → rep05 (código) → rep06 (foto) → rep07 (cobro)
  const [llegandoStep, setLlegandoStep] = useState<LlegandoSubStep>("rep04");
  // Control del slider "Desliza para entregar" en rep 04
  const [slideProgress, setSlideProgress] = useState<number>(0);
  const sliderTrackRef = useRef<HTMLDivElement | null>(null);
  const slidingRef = useRef<{ active: boolean; startX: number }>({
    active: false,
    startX: 0,
  });

  // En "entregado": muestra primero rep 08 durante 3 segundos y luego vuelve a rep 01
  const [showRep08, setShowRep08] = useState<boolean>(true);
  const [completedCount, setCompletedCount] = useState<number>(0);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLlegandoStep("rep04");
    setSlideProgress(0);
    if (status === "entregado") {
      setShowRep08(true);
      setCompletedCount(1);
    } else if (status === "nuevo") {
      setCompletedCount(0);
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [status, kitchenReady]);

  // Temporizador de 3 segundos en rep 08 ("Pedido entregado") para regresar automáticamente a rep 01
  useEffect(() => {
    if (status !== "entregado" || !showRep08) return;
    const timer = setTimeout(() => {
      setShowRep08(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, [status, showRep08]);

  // Drag-to-scroll vertical con el mouse
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startY: number;
    startTop: number;
    vEl: HTMLElement | null;
  }>({
    active: false,
    moved: false,
    startY: 0,
    startTop: 0,
    vEl: null,
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      // 1) Si está arrastrando el slider "Desliza para entregar" en rep 04
      if (slidingRef.current.active && sliderTrackRef.current) {
        const rect = sliderTrackRef.current.getBoundingClientRect();
        const maxTravel = Math.max(1, rect.width - 42);
        const dx = Math.max(0, Math.min(maxTravel, e.clientX - slidingRef.current.startX));
        const ratio = dx / maxTravel;
        setSlideProgress(ratio);
        if (ratio >= 0.82) {
          slidingRef.current.active = false;
          setSlideProgress(0);
          setLlegandoStep("rep05");
        }
        return;
      }

      // 2) Drag-to-scroll vertical normal
      const st = dragStateRef.current;
      if (!st.active || !st.vEl) return;
      const dy = e.clientY - st.startY;
      if (!st.moved && Math.abs(dy) > 5) {
        st.moved = true;
      }
      if (st.moved) {
        st.vEl.scrollTop = st.startTop - dy;
      }
    };

    const onUp = () => {
      if (slidingRef.current.active) {
        slidingRef.current.active = false;
        setSlideProgress(0);
      }
      dragStateRef.current.active = false;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const startDragScroll = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, input, [data-slider]")) return;
    const vEl = e.currentTarget as HTMLElement;
    dragStateRef.current = {
      active: true,
      moved: false,
      startY: e.clientY,
      startTop: vEl.scrollTop,
      vEl,
    };
  };

  const preventClickAfterDrag = (e: ReactMouseEvent<HTMLElement>) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.moved = false;
    }
  };

  const productsSubtotal = order
    ? order.items.reduce((sum, item) => sum + item.price * item.qty, 0)
    : 254;
  const totalWithShipping = productsSubtotal + 25;
  const totalFormatted = `${formatMXN(totalWithShipping)}.00`;

  // ¿En qué pantalla principal está el repartidor?
  // - rep 01: mientras no esté marcado como listo (nuevo, rechazado, preparando sin kitchenReady)
  //           o cuando ya terminó los 3 segundos de rep 08 en "entregado".
  // - rep 02: cuando se marca listo (status === "preparando" && kitchenReady).
  // - rep 03: cuando el repartidor marca "Recogí el pedido" (status === "en_camino").
  // - rep 04..07: cuando el repartidor marca "Llegué con el cliente" (status === "llegando").
  // - rep 08: durante 3 segundos al confirmar "Sí, cobré y entregué" (status === "entregado" && showRep08).
  const isRep01 =
    status === "nuevo" ||
    status === "rechazado" ||
    (status === "preparando" && !kitchenReady) ||
    (status === "entregado" && !showRep08);

  const isRep02 = status === "preparando" && kitchenReady;
  const isRep03 = status === "en_camino";
  const isRep04To07 = status === "llegando";
  const isRep08 = status === "entregado" && showRep08;

  /* ==========================================================================
   * PANTALLA REP 01 A / B: INICIO DISPONIBLE SIN PEDIDOS (o tras entregar)
   * ========================================================================== */
  if (isRep01) {
    return (
      <div
        style={COURIER_FONT_STYLE}
        className="relative flex h-full flex-col overflow-hidden bg-[#3c56d4] text-[#111827] select-none"
      >
        <StatusBar className="shrink-0 text-white" />

        <div
          ref={scrollContainerRef}
          onPointerDown={startDragScroll}
          onClickCapture={preventClickAfterDrag}
          className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto active:cursor-grabbing"
        >
          {/* Encabezado azul real (rep 01 a.jpeg) */}
          <div className="px-4 pb-4 pt-1 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-wider text-white">
                  <span aria-hidden className="size-1.5 rounded-full bg-[#38c172]" />
                  <span>DISPONIBLE</span>
                </span>
                <span className="inline-flex h-3.5 w-6 items-center rounded-full bg-white p-0.5">
                  <span className="size-2.5 rounded-full bg-[#3c56d4]" />
                </span>
              </div>
              <Settings size={15} className="text-white/90" />
            </div>

            <h3 className="mt-3 text-[16.5px] font-extrabold leading-tight tracking-tight text-white">
              {order?.courier ?? "Sebastián Hernández"}
            </h3>

            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="grid size-5 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-[8px] font-extrabold text-[#3c56d4]">
                {restaurant.theme.monogram}
              </span>
              <span className="text-[11px] font-bold text-white">
                {restaurant.theme.brand}
              </span>
            </div>

            <p className="mt-0.5 text-[9.5px] text-white/85">
              {restaurant.theme.brand} {restaurant.branch}
            </p>
          </div>

          {/* Cuerpo blanco/gris redondeado con las tarjetas de rep 01 a y rep 01 b */}
          <div className="min-h-[430px] rounded-t-[24px] bg-[#f4f5f8] px-3.5 pb-8 pt-3.5">
            {/* Tarjeta verde: Disponible para repartir */}
            <div className="flex items-center justify-between gap-2.5 rounded-[16px] border border-[#1f7a4c] bg-[#e2f3ea] p-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-[#15653c]">
                  Disponible para repartir
                </p>
                <p className="mt-0.5 text-[9px] leading-snug text-[#2e6b4e]">
                  Te pueden asignar pedidos de {restaurant.theme.brand}{" "}
                  {restaurant.branch}.
                </p>
              </div>
              <span className="flex h-6 w-11 shrink-0 items-center justify-end rounded-full bg-[#15653c] p-0.5">
                <span className="size-5 rounded-full bg-white shadow-2xs" />
              </span>
            </div>

            {/* Sección REPARTO */}
            <p className="mt-3.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-[#4b5563]">
              REPARTO
            </p>

            {/* Caja gris: Sin pedidos */}
            <div className="mt-1.5 flex items-center gap-2.5 rounded-[14px] border border-slate-300/80 bg-[#e4e5ec] px-3 py-2.5">
              <Bike size={16} strokeWidth={2.1} className="shrink-0 text-[#4b5563]" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold text-[#111827]">
                  Sin pedidos
                </p>
                <p className="text-[9px] text-[#4b5563]">
                  Te avisamos en cuanto te asignen uno.
                </p>
              </div>
            </div>

            {/* Tarjeta Hoy: entregas / recorrido / efectivo cobrado */}
            <div className="mt-2.5 rounded-[16px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
              <p className="text-[9.5px] font-bold text-[#4b5563]">Hoy</p>
              <div className="mt-1 grid grid-cols-3 gap-2">
                <div>
                  <p className="tabular text-[15px] font-extrabold text-[#3c56d4]">
                    {completedCount}
                  </p>
                  <p className="text-[8.5px] text-[#4b5563]">entregas</p>
                </div>
                <div>
                  <p className="tabular text-[15px] font-extrabold text-[#3c56d4]">
                    {completedCount > 0 ? "1.4 km" : "0 km"}
                  </p>
                  <p className="text-[8.5px] text-[#4b5563]">recorrido</p>
                </div>
                <div>
                  <p className="tabular text-[15px] font-extrabold text-[#3c56d4]">
                    {completedCount > 0 ? formatMXN(totalWithShipping) : "$0"}
                  </p>
                  <p className="text-[8.5px] text-[#4b5563]">efectivo cobrado</p>
                </div>
              </div>
              <p className="mt-1.5 text-[8.5px] text-[#4b5563]">
                Se suma mientras estás disponible.
              </p>
            </div>

            {/* Tarjeta de sucursal con botón Cómo llegar */}
            <div className="mt-2.5 rounded-[16px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#e8ebf8] text-[#3c56d4]">
                  <Store size={15} strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-bold text-[#3c56d4]">
                    {restaurant.theme.brand} {restaurant.branch}
                  </p>
                  <p className="mt-0.5 text-[9px] leading-snug text-[#111827]">
                    Av. Reforma 480, Col. Mirador Norte
                  </p>
                </div>
              </div>
              <div className="mt-2 flex justify-end">
                <span className="rounded-full bg-[#e2e6ef] px-3 py-1 text-[9px] font-bold text-[#111827]">
                  Cómo llegar
                </span>
              </div>
            </div>

            {/* Sección SEGUIMIENTO (rep 01 b.jpeg al hacer scroll) */}
            <p className="mt-3.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-[#4b5563]">
              SEGUIMIENTO
            </p>

            {/* Ubicación en vivo */}
            <div className="mt-1.5 flex items-center gap-2.5 rounded-[16px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
              <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#dff2e7] text-[#15653c]">
                <Crosshair size={15} strokeWidth={2.1} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-bold text-[#15653c]">
                  Ubicación en vivo
                </p>
                <p className="text-[9px] text-[#111827]">
                  Enviando · precisión 3 m
                </p>
                <p className="text-[8.5px] text-[#6b7280]">
                  Última señal hace 10 segundos
                </p>
              </div>
            </div>

            {/* Ahorro de batería */}
            <div className="mt-2.5 rounded-[16px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#faeede] text-[#8c5412]">
                  <BatteryCharging size={15} strokeWidth={2.1} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-bold text-[#8c5412]">
                    Ahorro de batería
                  </p>
                  <p className="mt-0.5 text-[9px] leading-snug text-[#111827]">
                    Puede pausar tu ubicación con la pantalla apagada
                  </p>
                </div>
              </div>
              <div className="mt-2 flex justify-end">
                <span className="rounded-full bg-[#e2e6ef] px-3 py-1 text-[9px] font-bold text-[#111827]">
                  Revisar
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ==========================================================================
   * PANTALLA REP 02: PEDIDO LISTO PARA RECOGER (status === "preparando" && kitchenReady)
   * ========================================================================== */
  if (isRep02) {
    return (
      <div
        style={COURIER_FONT_STYLE}
        className="relative flex h-full flex-col overflow-hidden bg-[#2a3bb7] text-[#111827] select-none"
      >
        <StatusBar className="shrink-0 text-white" />

        {/* Encabezado azul Reparto (rep 02.jpg) */}
        <div className="shrink-0 px-3.5 pb-3 pt-0.5 text-white">
          <div className="flex items-center justify-between">
            <ArrowLeft size={16} strokeWidth={2.2} />
            <span className="text-[13px] font-bold">Reparto</span>
            <RotateCw size={14} strokeWidth={2.2} />
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-[9.5px] text-white/90">
            <Store size={12} strokeWidth={2} />
            <span>
              Recoge en {restaurant.theme.brand} {restaurant.branch}
            </span>
          </p>

          <div className="mt-2 flex gap-2">
            <div className="rounded-[12px] bg-white/14 px-3 py-1.5">
              <p className="tabular text-[13.5px] font-extrabold leading-none">
                1
              </p>
              <p className="mt-1 text-[8.5px] text-white/85">pedido</p>
            </div>
            <div className="rounded-[12px] bg-white/14 px-3 py-1.5">
              <p className="tabular text-[13.5px] font-extrabold leading-none">
                {totalFormatted}
              </p>
              <p className="mt-1 text-[8.5px] text-white/85">
                a cobrar en efectivo
              </p>
            </div>
          </div>
        </div>

        {/* Cuerpo redondeado con tarjeta de pedido y botón inferior "Recogí el pedido · Comenzar ruta" */}
        <div className="flex min-h-0 flex-1 flex-col rounded-t-[22px] bg-[#f4f5f8] px-3 pb-4 pt-3">
          <div
            onPointerDown={startDragScroll}
            onClickCapture={preventClickAfterDrag}
            className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto pb-2 active:cursor-grabbing"
          >
            <div className="relative overflow-hidden rounded-[18px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.05]">
              {/* Franja vertical morada a la izquierda */}
              <span
                aria-hidden
                className="absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-[#4f46e5]"
              />

              <div className="pl-2">
                <div className="flex items-center gap-2">
                  <span className="tabular grid size-5 shrink-0 place-items-center rounded-full bg-[#2a3bb7] text-[9.5px] font-bold text-white">
                    1
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e6e8ee] px-2.5 py-0.5 text-[8.5px] font-semibold text-[#111827]">
                    <Smartphone size={9} />
                    <span>Pedido de la app</span>
                  </span>
                </div>

                <div className="mt-1.5 pl-7">
                  <p className="text-[12px] font-bold text-[#111827]">
                    {order?.customer.name ?? "Jorge Vázquez"}
                  </p>
                  <p className="mt-0.5 text-[9px] leading-snug text-[#4b5563]">
                    {(order?.customer.address ?? "Calle de los Olivos 214, Col. Jardines del Valle").replace(
                      /^Casa · /,
                      "",
                    )}
                  </p>

                  <p className="mt-1.5 flex items-center gap-1.5 text-[8.5px] text-[#4b5563]">
                    <Clock size={10} className="shrink-0" />
                    <span>Recoger 9:49 a.m. · Entregar 9:58 a.m. · 1.4 km</span>
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#efeafc] px-2.5 py-0.5 text-[8.5px] font-bold text-[#6d28d9]">
                      <span aria-hidden className="size-1.5 rounded-full bg-[#6d28d9]" />
                      <span>Listo para recoger</span>
                    </span>
                    <span className="text-[9px] font-semibold text-[#374151]">
                      {order?.items.length ?? 2} artículos
                    </span>
                  </div>
                </div>

                <div className="my-2.5 border-t border-slate-200/80" />

                {/* Caja beige Cobra en efectivo */}
                <div className="rounded-[14px] bg-[#f5ead6] p-2.5 text-[#7c3a10]">
                  <p className="flex items-center gap-1.5 text-[9px] font-bold">
                    <Banknote size={11} />
                    <span>Cobra en efectivo</span>
                  </p>
                  <p className="tabular mt-0.5 text-[15px] font-extrabold leading-tight">
                    {totalFormatted}
                  </p>
                  <p className="text-[8.5px] font-medium">Paga exacto</p>
                </div>

                <div className="mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-[#e4e5ec] text-[9.5px] font-bold text-[#111827]">
                  <ShoppingCart size={11} />
                  <span>No puedo llevarlo</span>
                </div>
              </div>
            </div>

            <div className="mt-2.5 space-y-1.5 px-1">
              <p className="flex items-center gap-1.5 text-[9px] font-bold text-[#2a3bb7]">
                <span className="grid size-3.5 place-items-center rounded-full bg-[#2a3bb7] text-[8px] font-bold text-white">
                  i
                </span>
                <span>¿Cómo funciona el orden?</span>
              </p>
              <p className="flex items-start gap-1.5 text-[8.5px] leading-snug text-[#4b5563]">
                <span className="mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-full bg-[#6b7280] text-[8px] font-bold text-white">
                  i
                </span>
                <span>
                  Solo antes de salir. Si ya lo llevas encima y no puedes entregarlo, llama a
                  tu sucursal.
                </span>
              </p>
            </div>
          </div>

          {/* Botón inferior: Recogí el pedido · Comenzar ruta → avanza a "en_camino" (rep 03) */}
          <div className="relative mt-1 shrink-0">
            <NextStepPill direction="down" />
            <button
              type="button"
              onClick={onAdvance}
              className="flex h-10 w-full items-center justify-center rounded-full bg-[#2a3bb7] text-[10.5px] font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
            >
              Recogí el pedido · Comenzar ruta
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ==========================================================================
   * PANTALLA REP 03: EN RUTA CON MAPA Y "LLEGUÉ CON EL CLIENTE" (status === "en_camino")
   * ========================================================================== */
  if (isRep03) {
    return (
      <div
        style={COURIER_FONT_STYLE}
        className="relative flex h-full flex-col overflow-hidden bg-[#2a3bb7] text-[#111827] select-none"
      >
        <StatusBar className="shrink-0 text-white" />

        {/* Encabezado azul compacto (rep 03.jpg) */}
        <div className="shrink-0 px-3.5 pb-2 pt-0.5 text-white">
          <div className="flex items-center justify-between">
            <ArrowLeft size={16} strokeWidth={2.2} />
            <span className="text-[13px] font-bold">Reparto</span>
            <RotateCw size={14} strokeWidth={2.2} />
          </div>
          <p className="mt-1 text-[9px] text-white/85">1 pedido en ruta</p>
        </div>

        {/* Área de mapa con banner verde oscuro arriba y tarjeta "Llegando" abajo */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#eaeef3]">
          {/* Mapa SVG de fondo */}
          <svg
            aria-hidden
            viewBox="0 0 262 460"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <path d="M0 310 Q70 290 120 355 T230 440 L0 460 Z" fill="#dbece3" />
            <path
              d="M150 0 C158 95 170 180 165 255 C160 310 125 350 132 460"
              stroke="#98d3e4"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <g stroke="#d3dbe5" strokeWidth="3.5" strokeLinecap="round">
              <path d="M22 0 L64 170 L18 330" />
              <path d="M98 0 L108 220" />
              <path d="M215 0 L188 190 L240 370" />
              <path d="M0 110 L262 78" />
              <path d="M0 245 L262 285" />
            </g>
            <path
              d="M-10 222 L272 178"
              stroke="#7e93ad"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M-10 222 L272 178"
              stroke="#b8c7d9"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>

          {/* Banner superior verde oscuro en ruta (rep 03.jpg) */}
          <div className="relative z-10 mx-2.5 mt-2 flex items-center gap-2.5 rounded-[14px] bg-[#1e5b5b] px-3 py-2.5 text-white shadow-md">
            <MapPin size={18} strokeWidth={2.2} className="shrink-0 text-white" />
            <div className="leading-tight">
              <p className="text-[10.5px] font-medium text-white/90">750 m</p>
              <p className="text-[13px] font-extrabold text-white">Calle de los Olivos</p>
            </div>
          </div>

          {/* Pin rojo central sobre el mapa + etiqueta de colonia ficticia */}
          <div className="pointer-events-none relative z-10 my-auto flex flex-col items-center">
            <div className="relative flex flex-col items-center">
              <span className="grid size-6 place-items-center rounded-full bg-[#dc2626] text-white shadow-md ring-2 ring-white">
                <span className="size-2 rounded-full bg-white" />
              </span>
              <span className="-mt-1 h-2.5 w-5 rounded-full bg-[#2563eb]/85" />
            </div>
            <span className="mt-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[8.5px] font-bold text-[#2a3bb7] shadow-xs ring-1 ring-black/[0.06]">
              Jardines del Valle
            </span>
          </div>

          {/* Botones flotantes a la derecha del mapa (brújula + Waze) */}
          <div className="pointer-events-none absolute right-2.5 top-[185px] z-10 flex flex-col items-end gap-1.5">
            <span className="grid size-8 place-items-center rounded-full bg-white/95 text-[#2a3bb7] shadow-md ring-1 ring-black/[0.06]">
              <Navigation size={13} strokeWidth={2.3} className="fill-[#2a3bb7]" />
            </span>
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-bold text-[#2a3bb7] shadow-md ring-1 ring-black/[0.06]">
              Waze
            </span>
          </div>

          {/* Tarjeta inferior blanca con botón "Llegué con el cliente" (rep 03.jpg) */}
          <div className="relative z-10 mx-2.5 mb-3 rounded-[20px] bg-white p-3 shadow-lg ring-1 ring-black/[0.06]">
            <div className="flex items-center justify-between">
              <p className="flex items-baseline gap-1">
                <span className="text-[15px] font-extrabold text-[#1f7a4c]">
                  En ruta
                </span>
                <span className="text-[10px] font-semibold text-[#374151]">
                  · 750 m
                </span>
              </p>

              <div className="flex items-center gap-1.5">
                <span className="grid size-7 place-items-center rounded-full bg-[#e4e5ec] text-[#111827]">
                  <Phone size={12} strokeWidth={2.2} />
                </span>
                <span className="grid size-7 place-items-center rounded-full bg-[#e4e5ec] text-[#111827]">
                  <Info size={12} strokeWidth={2.2} />
                </span>
              </div>
            </div>

            {/* Barra de 4 segmentos (2 encendidos en azul) */}
            <div className="mt-2 grid grid-cols-4 gap-1">
              <span className="h-1 rounded-full bg-[#2a3bb7]" />
              <span className="h-1 rounded-full bg-[#2a3bb7]" />
              <span className="h-1 rounded-full bg-[#e2e4ea]" />
              <span className="h-1 rounded-full bg-[#e2e4ea]" />
            </div>

            <p className="mt-2 text-[11px] font-bold text-[#111827]">
              {order?.customer.name ?? "Jorge Vázquez"}
            </p>
            <p className="truncate text-[9px] text-[#4b5563]">
              {(order?.customer.address ?? "Calle de los Olivos 214, Col. Jardines del Valle").replace(
                /^Casa · /,
                "",
              )}
            </p>
            <p className="mt-0.5 text-[9px] font-bold text-[#8c3b14]">
              Cobra {totalFormatted} en efectivo · paga exacto
            </p>

            <div className="mt-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e6e8ee] px-2.5 py-0.5 text-[8.5px] font-semibold text-[#111827]">
                <Smartphone size={9} />
                <span>Pedido de la app</span>
              </span>
            </div>

            <div className="relative mt-2.5">
              <NextStepPill direction="down" />
              <button
                type="button"
                onClick={onAdvance}
                className="flex h-9 w-full items-center justify-center rounded-full bg-[#2a3bb7] text-[10.5px] font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
              >
                Llegué con el cliente
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ==========================================================================
   * PANTALLAS REP 04 → REP 05 A/B → REP 06 → REP 07 (status === "llegando")
   * ========================================================================== */
  if (isRep04To07) {
    /* ---------------- SUB-PANTALLA REP 05: CÓDIGO DE ENTREGA PREINGRESADO (SIN TECLADO) ---------------- */
    if (llegandoStep === "rep05") {
      return (
        <div
          style={COURIER_FONT_STYLE}
          className="relative flex h-full flex-col overflow-hidden bg-[#f4f5f8] text-[#111827] select-none"
        >
          <StatusBar className="shrink-0 text-[#111827]" />

          <div className="flex flex-1 flex-col px-4 pb-6 pt-1">
            <div>
              <button
                type="button"
                aria-label="Volver"
                onClick={() => setLlegandoStep("rep04")}
                className="-ml-1 rounded-full p-1 text-[#111827] hover:bg-black/5"
              >
                <X size={16} strokeWidth={2.1} />
              </button>

              <h3 className="mt-2 text-[16px] font-extrabold tracking-tight text-[#111827]">
                Código de entrega
              </h3>
              <p className="mt-0.5 text-[9.5px] font-semibold text-[#4b5563]">
                Pedido {order?.id ?? "261127-0001"} · {order?.customer.name ?? "Jorge Vázquez"}
              </p>
              <p className="mt-2 text-[9.5px] leading-snug text-[#4b5563]">
                Pídele al cliente su código de entrega de 4 dígitos.
              </p>

              {/* 4 casillas con el código 2 3 4 3 ya ingresado */}
              <div className="mt-5 flex justify-center gap-2.5">
                {["2", "3", "4", "3"].map((digit, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "tabular grid h-12 w-11 place-items-center rounded-[12px] border bg-white text-[17px] font-extrabold text-[#111827] shadow-2xs",
                      idx === 3
                        ? "border-[#2a3bb7] ring-1 ring-[#2a3bb7]"
                        : "border-slate-300",
                    )}
                  >
                    {digit}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2.5 text-center text-[8.5px] text-[#4b5563]">
                Después tomarás la foto de la entrega.
              </p>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLlegandoStep("rep06")}
                  className="flex h-10 w-full items-center justify-center rounded-full bg-[#2a3bb7] text-[10.5px] font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
                >
                  Continuar
                </button>
                <NextStepPill direction="up" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* ---------------- SUB-PANTALLA BASE REP 04 (+ MODALES REP 06 Y REP 07) ---------------- */
    const photoValidated = llegandoStep === "rep07";

    return (
      <div
        style={COURIER_FONT_STYLE}
        className="relative flex h-full flex-col overflow-hidden bg-[#2a3bb7] text-[#111827] select-none"
      >
        <StatusBar className="shrink-0 text-white" />

        {/* Encabezado azul Reparto (rep 04.jpg) */}
        <div className="shrink-0 px-3.5 pb-2.5 pt-0.5 text-white">
          <div className="flex items-center justify-between">
            <ArrowLeft size={16} strokeWidth={2.2} />
            <span className="text-[13px] font-bold">Reparto</span>
            <RotateCw size={14} strokeWidth={2.2} />
          </div>
          <p className="mt-1 text-[9px] text-white/85">1 pedido en ruta</p>
        </div>

        {/* Cuerpo redondeado de rep 04 */}
        <div className="flex min-h-0 flex-1 flex-col rounded-t-[22px] bg-[#f4f5f8] px-3.5 pb-4 pt-3.5">
          <p className="text-[9.5px] font-bold text-[#4f46e5]">Entrega a</p>
          <h3 className="mt-0.5 text-[16px] font-extrabold leading-tight text-[#111827]">
            {order?.customer.name ?? "Jorge Vázquez"}
          </h3>
          <p className="mt-0.5 text-[9.5px] leading-snug text-[#4b5563]">
            {(order?.customer.address ?? "Calle de los Olivos 214, Col. Jardines del Valle").replace(
              /^Casa · /,
              "",
            )}
          </p>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <span className="flex h-8 items-center justify-center gap-1.5 rounded-full bg-[#e4e5ec] text-[9.5px] font-bold text-[#111827]">
              <Phone size={11} strokeWidth={2.2} />
              <span>Llamar al cliente</span>
            </span>
            <span className="flex h-8 items-center justify-center gap-1.5 rounded-full bg-[#e4e5ec] text-[9.5px] font-bold text-[#111827]">
              <MessageSquare size={11} strokeWidth={2.2} />
              <span>Mensaje</span>
            </span>
          </div>

          <p className="mt-3 text-[9.5px] font-bold leading-snug text-[#4f46e5]">
            {photoValidated
              ? "Código 2343 validado · foto lista."
              : "Este pedido pide código de entrega: al deslizar te lo pediremos."}
          </p>

          {/* Caja de cobro con borde café/ámbar (rep 04.jpg) */}
          <div className="mt-2.5 rounded-[16px] border border-[#8c4a15] bg-[#f8f5ef] p-3">
            <p className="text-[9px] font-bold text-[#7c3a10]">Cobra</p>
            <p className="tabular mt-0.5 text-[19px] font-extrabold leading-tight text-[#111827]">
              {totalFormatted}
            </p>
            <p className="mt-0.5 text-[9px] text-[#4b5563]">
              Cobra {totalFormatted} en efectivo
            </p>
            <p className="mt-1 text-[9.5px] font-bold text-[#7c3a10]">
              Paga exacto
            </p>
          </div>

          {photoValidated ? (
            <p className="mt-1.5 text-[8.5px] text-[#4b5563]">1 foto adjunta</p>
          ) : null}

          {/* Control deslizable inferior: "Desliza para entregar" (rep 04.jpg) */}
          <div className="mt-auto pt-3">
            <div className="relative">
              {llegandoStep === "rep04" ? <NextStepPill direction="down" /> : null}
              <div
                ref={sliderTrackRef}
                data-slider
                onClick={() => {
                  setLlegandoStep("rep05");
                }}
                onPointerDown={(e) => {
                  slidingRef.current = { active: true, startX: e.clientX };
                }}
                className="relative flex h-11 w-full cursor-pointer items-center rounded-full border border-[#2a3bb7]/70 bg-[#c5cdf2] p-1"
              >
                <span
                  style={{
                    transform: `translateX(${Math.round(slideProgress * 186)}px)`,
                  }}
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-[#2a3bb7] text-white shadow-xs transition-transform duration-75"
                >
                  <ArrowRight size={16} strokeWidth={2.4} />
                </span>
                <span className="pointer-events-none flex-1 pr-6 text-center text-[10.5px] font-bold text-[#2a3bb7]">
                  Desliza para entregar
                </span>
              </div>
            </div>

            <p className="mt-1.5 text-center text-[8.5px] text-[#4b5563]">
              Primero el código del cliente y luego una foto
            </p>
          </div>
        </div>

        {/* ---------------- MODAL REP 06: "¿SE VE BIEN LA FOTO?" ---------------- */}
        <AnimatePresence>
          {llegandoStep === "rep06" ? (
            <motion.div
              key="courier-rep06-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="w-full rounded-[22px] bg-[#f4f5f8] p-3.5 shadow-2xl ring-1 ring-black/[0.08]"
              >
                <h4 className="text-[12.5px] font-extrabold text-[#111827]">
                  ¿Se ve bien la foto?
                </h4>
                <p className="mt-1 text-[9px] leading-snug text-[#4b5563]">
                  Es la prueba de esta entrega. Si salió movida o no se distingue, repítela
                  ahora.
                </p>

                {/* Vista previa de la foto de entrega de Brasa Norte */}
                <div className="relative mt-2.5 h-[132px] w-full overflow-hidden rounded-[14px] bg-[#2c241e] shadow-inner">
                  <SmartImage
                    src="/media/sectors/entrega-cliente-brasa-norte.jpg"
                    alt={`Paquete de ${restaurant.theme.brand} entregado`}
                    sizes="260px"
                    eager
                    quality={85}
                    className="object-cover object-center"
                  />
                </div>

                <div className="relative mt-3">
                  <NextStepPill direction="down" />
                  <button
                    type="button"
                    onClick={() => setLlegandoStep("rep07")}
                    className="flex h-9 w-full items-center justify-center rounded-full bg-[#2a3bb7] text-[10.5px] font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
                  >
                    Sí, entregar
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setLlegandoStep("rep05")}
                  className="mt-1.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-[#e4e6ee] text-[9.5px] font-bold text-[#111827] transition-transform active:scale-[0.98]"
                >
                  <Camera size={11} strokeWidth={2.2} />
                  <span>Repetir foto</span>
                </button>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* ---------------- MODAL REP 07: "¿COBRASTE EL PEDIDO?" ---------------- */}
        <AnimatePresence>
          {llegandoStep === "rep07" ? (
            <motion.div
              key="courier-rep07-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4"
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="w-full rounded-[22px] bg-[#f4f5f8] p-4 shadow-2xl ring-1 ring-black/[0.08]"
              >
                <h4 className="text-[13.5px] font-extrabold text-[#111827]">
                  ¿Cobraste el pedido?
                </h4>
                <p className="mt-1.5 text-[9.5px] leading-snug text-[#4b5563]">
                  Marca la entrega cuando ya hayas recibido {totalFormatted} en efectivo.
                </p>
                <p className="mt-1.5 text-[9.5px] font-bold text-[#4b5563]">
                  Paga exacto
                </p>

                <div className="relative mt-3.5">
                  <NextStepPill direction="down" />
                  <button
                    type="button"
                    onClick={() => {
                      onAdvance();
                    }}
                    className="flex h-9 w-full items-center justify-center rounded-full bg-[#2a3bb7] text-[10.5px] font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
                  >
                    Sí, cobré y entregué
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setLlegandoStep("rep04")}
                  className="mt-2 flex h-7 w-full items-center justify-center text-[10px] font-bold text-[#2a3bb7]"
                >
                  Cancelar
                </button>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    );
  }

  /* ==========================================================================
   * PANTALLA REP 08: "PEDIDO ENTREGADO · TERMINASTE TU RUTA" (dura 3 s → rep 01)
   * ========================================================================== */
  if (isRep08) {
    return (
      <div
        style={COURIER_FONT_STYLE}
        className="relative flex h-full flex-col overflow-hidden bg-[#f4f5f8] text-[#111827] select-none"
      >
        <StatusBar className="shrink-0 text-[#111827]" />

        <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
          <motion.div
            initial={{ scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="grid size-20 place-items-center rounded-full bg-[#bde5ce]"
          >
            <div className="grid size-11 place-items-center rounded-full bg-[#0e6b2f] text-white shadow-xs">
              <Check size={24} strokeWidth={2.8} />
            </div>
          </motion.div>

          <h3 className="mt-4 text-[16px] font-extrabold tracking-tight text-[#111827]">
            Pedido entregado
          </h3>

          <p className="mt-1 text-[9.5px] text-[#4b5563]">
            Pedido {order?.id ?? "261127-0001"} · {order?.customer.name ?? "Jorge Vázquez"}
          </p>

          <p className="mt-2.5 text-[10.5px] font-bold text-[#0e6b2f]">
            Terminaste tu ruta
          </p>
        </div>

        <div className="px-3.5 pb-5">
          <p className="mb-2 text-center text-[9px] text-[#4b5563]">
            Sigue solo en un momento...
          </p>
          <button
            type="button"
            onClick={() => setShowRep08(false)}
            className="flex h-10 w-full items-center justify-center rounded-full bg-[#1e2fae] text-[11px] font-bold text-white shadow-sm transition-transform active:scale-[0.98]"
          >
            Ir al inicio
          </button>
        </div>
      </div>
    );
  }

  return null;
}
