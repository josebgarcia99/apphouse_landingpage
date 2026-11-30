"use client";

import {
  Bell,
  Bike,
  Box,
  ChefHat,
  CircleDot,
  Clock,
  Copy,
  History,
  KeyRound,
  MapPin,
  Menu,
  PlusCircle,
  Search,
  SlidersHorizontal,
  Smartphone,
  UserCheck,
  UserMinus,
  UserPlus,
  X,
  XCircle,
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
import { restaurant } from "@/data/sectors";
import { useOrderSim } from "@/lib/order-sim";
import { cn, formatMXN } from "@/lib/utils";
import { NextStepPill, ProductThumb } from "./shared";

type AdminPanelProps = {
  /** Pedido activo de la simulación. */
  order: Order | null;
  onAdvance: () => void;
  onReject: () => void;
  className?: string;
};

const PANEL_FONT_STYLE: CSSProperties = {
  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", var(--font-figtree), sans-serif',
  letterSpacing: "-0.01em",
};

const PREP_TIMES = ["10 minutos", "15 minutos", "20 minutos", "30 minutos", "Otro"] as const;

const REJECT_REASONS = [
  "Se agotó algo de tu pedido",
  "La sucursal está saturada en este momento",
  "La sucursal ya no alcanza a prepararlo hoy",
  "No llegamos a tu dirección",
  "Otro motivo",
] as const;

type PastDeliveredOrder = {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  distanceMeters: number;
  courier: string;
  courierInitials: string;
  totalLabel: string;
};

const PAST_DELIVERED_ORDERS: PastDeliveredOrder[] = [
  {
    id: "261127-0007",
    createdAt: "10:11 a.m.",
    customerName: "Mariana Rodríguez",
    phone: "2223456789",
    address: "Cerrada del Bosque 108, Col. Loma Bonita",
    distanceMeters: 6,
    courier: "Sebastián Hernández",
    courierInitials: "SH",
    totalLabel: "$456.80",
  },
  {
    id: "261126-0009",
    createdAt: "9:18 a.m.",
    customerName: "Daniela Pérez",
    phone: "2229876543",
    address: "Av. Las Palmas 532, Col. Valle Dorado",
    distanceMeters: 5,
    courier: "Sebastián Hernández",
    courierInitials: "SH",
    totalLabel: "$385",
  },
];

type FilterTab = "todos" | "actual" | "entregado";

/**
 * Panel web del establecimiento en modo comprimido (Sección 3 — "¿Cómo funciona?"):
 * Fiel a las capturas reales 2026-11-27 094708 → 102945.
 */
export function AdminPanel({ order, onAdvance, onReject, className }: AdminPanelProps) {
  const sim = useOrderSim();
  const markedReadyInKitchen = sim.kitchenReady;
  const setMarkedReadyInKitchen = (val: boolean) => {
    if (val) sim.markKitchenReady();
  };

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedRejectReason, setSelectedRejectReason] = useState<string>(
    "Se agotó algo de tu pedido",
  );
  const [customRejectText, setCustomRejectText] = useState<string>("");
  const [selectedPrepTime, setSelectedPrepTime] = useState<string>("15 minutos");
  const [customPrepMinutes, setCustomPrepMinutes] = useState<string>("");
  const [toastDismissed, setToastDismissed] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("todos");
  const [searchQuery, setSearchQuery] = useState("");

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const confirmRowRef = useRef<HTMLDivElement | null>(null);

  const activeOrder = order;
  const status = activeOrder?.status ?? "nuevo";

  useEffect(() => {
    setConfirmModalOpen(false);
    setRejectModalOpen(false);
    setToastDismissed(false);
    setActiveFilter("todos");
    if (status === "nuevo") {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      return;
    }
    if (!(status === "preparando" && !markedReadyInKitchen)) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [status, markedReadyInKitchen, sim.resetTick]);

  // Auto-scroll guiado ("bajarse solito") en el Panel Web para encuadrar la tarjeta activa y su botón
  useEffect(() => {
    if (!sim.sectionInView) return;

    if (status === "nuevo") {
      const timer = setTimeout(() => {
        const container = scrollContainerRef.current;
        const row = confirmRowRef.current;
        if (!container) return;
        if (row && container.contains(row)) {
          let offset = 0;
          let el: HTMLElement | null = row;
          while (el && el !== container) {
            offset += el.offsetTop;
            el = el.offsetParent as HTMLElement | null;
          }
          const targetTop = Math.min(
            155,
            Math.max(112, offset + row.offsetHeight - container.clientHeight + 86),
          );
          container.scrollTo({ top: targetTop, behavior: "smooth" });
        } else {
          container.scrollTo({ top: 120, behavior: "smooth" });
        }
      }, 260);
      return () => clearTimeout(timer);
    }

    if (status === "preparando" && !markedReadyInKitchen) {
      const timer = setTimeout(() => {
        scrollContainerRef.current?.scrollTo({ top: 68, behavior: "smooth" });
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [sim.sectionInView, status, markedReadyInKitchen, sim.resetTick, activeFilter]);

  // Soporte drag-to-scroll con el mouse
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
    if (target.closest("input, button")) return;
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

  const productsSubtotal = activeOrder
    ? activeOrder.items.reduce((sum, item) => sum + item.price * item.qty, 0)
    : 254;
  const shippingCost = 25;
  const totalWithShipping = productsSubtotal + shippingCost;

  const resolveProduct = (id: string) =>
    restaurant.products.find((p) => p.id === id) ?? restaurant.products[0];

  const bellBadge = status === "nuevo" ? "9" : "9+";

  const currentStatusTabLabel =
    status === "nuevo"
      ? "Por confirmar 1"
      : status === "preparando"
        ? markedReadyInKitchen
          ? "Asignado 1"
          : "En preparación 1"
        : status === "en_camino"
          ? "En ruta 1"
          : status === "llegando"
            ? "Con el cliente 1"
            : status === "rechazado"
              ? "Rechazado 1"
              : null;

  const deliveredCount =
    status === "entregado"
      ? PAST_DELIVERED_ORDERS.length + 1
      : PAST_DELIVERED_ORDERS.length;

  const totalCount = PAST_DELIVERED_ORDERS.length + (activeOrder ? 1 : 0);

  const isCustomPrepValid =
    selectedPrepTime !== "Otro" || customPrepMinutes.trim().length > 0;

  const activeToastText =
    status === "nuevo"
      ? `Pedido ${activeOrder?.id ?? "261127-0001"} recibido desde la app de ${activeOrder?.customer.name ?? "Jorge Vázquez"}: confirmar antes de las 9:53 a.m.`
      : status === "preparando" && !markedReadyInKitchen
        ? `Pedido ${activeOrder?.id ?? "261127-0001"} confirmado: en preparación`
        : status === "preparando" && markedReadyInKitchen
          ? `Pedido ${activeOrder?.id ?? "261127-0001"} asignado a ${activeOrder?.courier ?? "Sebastián Hernández"}`
          : status === "en_camino"
            ? `Pedido en ruta: pedido ${activeOrder?.id ?? "261127-0001"} (${activeOrder?.courier ?? "Sebastián Hernández"})`
            : status === "llegando"
              ? `Repartidor con el cliente: pedido ${activeOrder?.id ?? "261127-0001"} (${activeOrder?.courier ?? "Sebastián Hernández"})`
              : status === "entregado"
                ? `Pedido entregado: pedido ${activeOrder?.id ?? "261127-0001"} (${activeOrder?.courier ?? "Sebastián Hernández"})`
                : status === "rechazado"
                  ? `Pedido ${activeOrder?.id ?? "261127-0001"} rechazado: ${sim.rejectReason}`
                  : null;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = (id: string, name: string, phone: string) => {
    if (!normalizedQuery) return true;
    return (
      id.toLowerCase().includes(normalizedQuery) ||
      name.toLowerCase().includes(normalizedQuery) ||
      phone.toLowerCase().includes(normalizedQuery)
    );
  };

  const showActiveOrderInList =
    Boolean(activeOrder) &&
    matchesSearch(activeOrder!.id, activeOrder!.customer.name, "2221234567") &&
    (activeFilter === "todos" ||
      (activeFilter === "actual" && status !== "entregado") ||
      (activeFilter === "entregado" && status === "entregado"));

  const visiblePastDeliveredOrders = PAST_DELIVERED_ORDERS.filter(
    (past) =>
      (activeFilter === "todos" || activeFilter === "entregado") &&
      matchesSearch(past.id, past.customerName, past.phone),
  );

  return (
    <div
      style={PANEL_FONT_STYLE}
      className={cn(
        "relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#eef3f7] text-[#111827] select-none",
        className,
      )}
    >
      {/* ---------------- BARRA SUPERIOR EN MODO COMPRIMIDO (094708.png) ---------------- */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-slate-200/90 bg-white px-4">
        <div className="flex items-center gap-3">
          <Menu size={16} strokeWidth={1.8} className="text-[#334155]" />
          <div className="leading-tight">
            <p className="text-[8.5px] font-normal text-[#64748b]">Sucursal</p>
            <p className="text-[11.5px] font-semibold text-[#111827]">
              {restaurant.branch}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/45 bg-emerald-50/70 px-3 py-1 text-[9.5px] font-medium text-emerald-800">
            <span aria-hidden className="size-1.5 rounded-full bg-emerald-600" />
            <span>Abierta</span>
          </span>

          <div className="relative grid size-7 place-items-center rounded-full text-[#334155]">
            <Bell size={15} strokeWidth={1.8} />
            <span className="tabular absolute -right-1 -top-0.5 rounded-full bg-[#e11d48] px-1 py-px text-[7.5px] font-semibold leading-none text-white">
              {bellBadge}
            </span>
          </div>

          <span className="grid size-7 place-items-center rounded-full bg-[#d1fae5] text-[9.5px] font-semibold text-[#065f46]">
            {restaurant.theme.monogram}
          </span>
        </div>
      </div>

      {/* ---------------- CONTENIDO PRINCIPAL (SCROLLABLE) ---------------- */}
      <div
        ref={scrollContainerRef}
        onPointerDown={startDragScroll}
        onClickCapture={preventClickAfterDrag}
        className="no-scrollbar relative min-h-0 flex-1 cursor-grab overflow-y-auto px-4 pb-12 pt-3.5 active:cursor-grabbing"
      >
        {/* Encabezado: PEDIDOS / Pedidos de hoy */}
        <div>
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.09em] text-[#415cd4]">
            PEDIDOS
          </p>
          <h4 className="mt-0.5 text-[17px] font-semibold leading-tight tracking-tight text-[#111827]">
            Pedidos de hoy
          </h4>
          <p className="mt-1 text-[10px] font-normal leading-snug text-[#64748b]">
            Crea tus pedidos: cada uno se asigna al repartidor disponible de tu sucursal, o lo
            mandas por fuera.
          </p>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#1e293b]">
                <History size={12} strokeWidth={1.8} className="text-[#475569]" />
                <span>Ver historial</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#1e293b]">
                <SlidersHorizontal size={12} strokeWidth={1.8} className="text-[#475569]" />
                <span>Envío y zona de entrega</span>
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#415cd4] px-3.5 py-1.5 text-[10.5px] font-medium text-white shadow-xs">
              <PlusCircle size={13} strokeWidth={2} />
              <span>Crear pedido</span>
            </span>
          </div>
        </div>

        {/* ================ TARJETA SUPERIOR EN ETAPA 1: "1 PEDIDO ESPERANDO TU RESPUESTA" (094855.png) ================ */}
        {status === "nuevo" && activeOrder ? (
          <div className="mt-3.5 rounded-2xl border border-[#ebd084] bg-[#fffdf9] p-3.5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#eef1fb] text-[#415cd4]">
                  <Clock size={15} strokeWidth={1.9} />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-[#111827]">
                    1 pedido esperando tu respuesta
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-normal leading-snug text-[#64748b]">
                    Llegaron desde tu app. Si no contestas antes del plazo, se rechazan solos y al
                    cliente se le avisa.
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[9px] font-medium text-[#b45309]">
                <Bell size={10} />
                <span>Sonando · silenciar</span>
              </span>
            </div>

            {/* Caja blanca interior del pedido por confirmar */}
            <div className="mt-3 rounded-xl border border-slate-200/90 bg-white p-3">
              <div>
                <p className="text-[12px] text-[#111827]">
                  <span className="font-semibold">#{activeOrder.id}</span>{" "}
                  <span className="font-normal text-[#334155]">
                    {activeOrder.customer.name}
                  </span>
                </p>
                <p className="mt-0.5 text-[9.5px] text-[#64748b]">
                  {activeOrder.customer.address.replace(/^Casa · /, "")}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[8.5px] font-medium text-[#b45309]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[#d97706]" />
                    <span>4:50 para responder</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] text-[#475569]">
                    <Bike size={11} className="text-slate-500" />
                    <span>Repartidor de la sucursal</span>
                  </span>
                </div>
              </div>

              {/* Línea de cobro alineada a la derecha */}
              <div className="mt-2 text-right">
                <p className="text-[9.5px] text-[#64748b]">
                  Efectivo · se cobra al entregar{" "}
                  <span className="tabular text-[12.5px] font-semibold text-[#111827]">
                    {formatMXN(totalWithShipping)}
                  </span>
                </p>
                <p className="text-[9px] text-[#64748b]">Paga exacto</p>
              </div>

              {/* Productos */}
              <div className="mt-2.5 space-y-2.5 border-t border-slate-100 pt-2.5">
                {activeOrder.items.map((item) => {
                  const prod = resolveProduct(item.id);
                  return (
                    <div key={item.id} className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <div
                          className="relative size-9 shrink-0 overflow-hidden rounded-[9px]"
                          style={{ backgroundColor: prod.photoColor }}
                        >
                          <ProductThumb
                            src={prod.image}
                            alt={prod.name}
                            className="size-full rounded-[9px]"
                            sizes="40px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-medium text-[#111827]">
                            {item.qty}× {item.name}
                          </p>
                          <p className="text-[8.5px] text-[#64748b]">
                            Precio base {formatMXN(item.price)}
                          </p>
                          <p className="text-[8.5px] text-[#64748b]">
                            Tamaño: Chica
                          </p>
                        </div>
                      </div>
                      <span className="tabular shrink-0 text-[10px] font-normal text-[#334155]">
                        {formatMXN(item.price * item.qty)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Desglose Productos / Envío / Total */}
              <div className="mt-2.5 space-y-1 border-t border-slate-100 pt-2 text-[9.5px]">
                <div className="flex justify-between text-[#64748b]">
                  <span>Productos</span>
                  <span className="tabular text-[#334155]">{formatMXN(productsSubtotal)}</span>
                </div>
                <div className="flex justify-between text-[#64748b]">
                  <span>Envío</span>
                  <span className="tabular text-[#334155]">{formatMXN(shippingCost)}</span>
                </div>
                <div className="flex justify-between pt-0.5 text-[10.5px] font-semibold text-[#111827]">
                  <span>Total</span>
                  <span className="tabular">{formatMXN(totalWithShipping)}</span>
                </div>
              </div>

              {/* Botones Rechazar y Confirmar */}
              <div
                ref={confirmRowRef}
                className="mt-3 flex items-center justify-end gap-3 border-t border-slate-100 pt-2.5"
              >
                <button
                  type="button"
                  onClick={() => setRejectModalOpen(true)}
                  className="rounded-lg px-2.5 py-1 text-[10px] font-medium text-[#334155] transition-colors hover:bg-slate-100 hover:text-rose-600"
                >
                  Rechazar
                </button>
                <div className="relative">
                  {!confirmModalOpen && !rejectModalOpen ? (
                    <NextStepPill direction="down" />
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setConfirmModalOpen(true)}
                    className="rounded-xl bg-[#415cd4] px-4 py-1.5 text-[10px] font-medium text-white shadow-xs transition-all hover:bg-[#354ec2] active:scale-[0.98]"
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================ TARJETA SUPERIOR EN ETAPA 2: "1 PEDIDO EN LA COCINA" (095016.png) ================ */}
        {status === "preparando" && !markedReadyInKitchen && activeOrder ? (
          <div className="mt-3.5 rounded-2xl border border-[#c7d2fe] bg-white p-3.5 shadow-2xs">
            <div className="flex items-start gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#eef1fb] text-[#415cd4]">
                <ChefHat size={15} strokeWidth={1.9} />
              </span>
              <div>
                <p className="text-[12px] font-semibold text-[#111827]">
                  1 pedido en la cocina
                </p>
                <p className="mt-0.5 text-[9.5px] font-normal leading-snug text-[#64748b]">
                  Ya los confirmaste. Marca «Listo» cuando estén: hasta entonces nadie sale a
                  recogerlos.
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[#111827]">
                    <span className="font-semibold">#{activeOrder.id}</span>{" "}
                    <span className="font-normal text-[#334155]">
                      {activeOrder.customer.name}
                    </span>
                  </p>
                  <p className="mt-0.5 truncate text-[9px] text-[#64748b]">
                    Confirmado a las 9:49 a.m. · nadie sale hasta que lo marqu...
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2.5 text-[9px] text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <ChefHat size={10} className="text-slate-500" />
                      <span>Listo a las 10:04 a.m.</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={10} className="text-slate-500" />
                      <span>Entrega aprox. 10:08 a.m.</span>
                    </span>
                  </p>
                </div>

                <div className="relative shrink-0">
                  <NextStepPill direction="down" />
                  <button
                    type="button"
                    onClick={() => {
                      setMarkedReadyInKitchen(true);
                      setToastDismissed(false);
                    }}
                    className="rounded-xl bg-[#415cd4] px-3.5 py-1.5 text-[10px] font-medium text-white shadow-xs transition-all hover:bg-[#354ec2] active:scale-[0.98]"
                  >
                    Marcar listo
                  </button>
                </div>
              </div>

              <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5">
                {activeOrder.items.map((item) => {
                  const prod = resolveProduct(item.id);
                  return (
                    <div key={item.id} className="flex items-center gap-2.5">
                      <div
                        className="relative size-9 shrink-0 overflow-hidden rounded-[9px]"
                        style={{ backgroundColor: prod.photoColor }}
                      >
                        <ProductThumb
                          src={prod.image}
                          alt={prod.name}
                          className="size-full rounded-[9px]"
                          sizes="40px"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-medium text-[#111827]">
                          {item.qty}× {item.name}
                        </p>
                        <p className="text-[8.5px] text-[#64748b]">
                          Tamaño: Chica
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {/* ================ TARJETA PRINCIPAL: "HOY (27 NOV) Y LOS PEDIDOS QUE SIGUEN EN CURSO" (102929, 102936, 102945) ================ */}
        <div className="mt-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#eef1fb] text-[#415cd4]">
              <Box size={15} strokeWidth={1.9} />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-[#111827]">
                Hoy (27 nov) y los pedidos que siguen en curso
              </p>
              <p className="mt-0.5 text-[9.5px] font-normal leading-snug text-[#64748b]">
                Consulta el estado de cada pedido en tiempo real, según lo reportado desde la app
                del repartidor.
              </p>
            </div>
          </div>

          {/* Buscador interactivo */}
          <div className="mt-3">
            <p className="text-[9.5px] font-medium text-[#334155]">
              Buscar por n.º de pedido, cliente o teléfono
            </p>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex h-8 flex-1 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-[10px] text-[#111827]">
                <Search size={12} className="shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ej. 0005, María o 222 123 4567"
                  className="w-full bg-transparent text-[10px] text-[#111827] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery((q) => q.trim())}
                className="inline-flex h-8 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-[10px] font-medium text-[#111827] transition-colors hover:bg-slate-50"
              >
                Buscar
              </button>
            </div>
          </div>

          {/* Pestañas de filtrado interactivas: en Rechazado el orden es Todos | Entregado | Rechazado (110456.png) */}
          <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2.5 text-[9.5px]">
            <button
              type="button"
              onClick={() => setActiveFilter("todos")}
              className={cn(
                "rounded-lg px-2.5 py-1 transition-colors",
                activeFilter === "todos"
                  ? "bg-[#0f172a] font-medium text-white"
                  : "font-normal text-[#475569] hover:bg-slate-100",
              )}
            >
              Todos {totalCount}
            </button>

            {currentStatusTabLabel && status !== "rechazado" ? (
              <button
                type="button"
                onClick={() => setActiveFilter("actual")}
                className={cn(
                  "rounded-lg px-2.5 py-1 transition-colors",
                  activeFilter === "actual"
                    ? "bg-[#0f172a] font-medium text-white"
                    : "font-normal text-[#475569] hover:bg-slate-100",
                )}
              >
                {currentStatusTabLabel}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setActiveFilter("entregado")}
              className={cn(
                "rounded-lg px-2.5 py-1 transition-colors",
                activeFilter === "entregado"
                  ? "bg-[#0f172a] font-medium text-white"
                  : "font-normal text-[#475569] hover:bg-slate-100",
              )}
            >
              Entregado {deliveredCount}
            </button>

            {status === "rechazado" ? (
              <button
                type="button"
                onClick={() => setActiveFilter("actual")}
                className={cn(
                  "rounded-lg px-2.5 py-1 transition-colors",
                  activeFilter === "actual"
                    ? "bg-[#0f172a] font-medium text-white"
                    : "font-normal text-[#475569] hover:bg-slate-100",
                )}
              >
                Rechazado 1
              </button>
            ) : null}
          </div>

          {/* 1) Pedido activo en curso (o recién entregado) */}
          {showActiveOrderInList && activeOrder ? (
            <div className="mt-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-semibold text-[#111827]">
                    #{activeOrder.id}
                  </p>
                  <p className="text-[9px] text-[#64748b]">
                    Creado 10:24 a.m.
                  </p>
                </div>

                {status === "nuevo" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[9px] font-medium text-[#b45309]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[#d97706]" />
                    <span>Recibido</span>
                  </span>
                ) : null}

                {status === "preparando" && !markedReadyInKitchen ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-[9px] font-medium text-[#415cd4]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[#415cd4]" />
                    <span>En preparación</span>
                  </span>
                ) : null}

                {status === "preparando" && markedReadyInKitchen ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[9px] font-medium text-[#b45309]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[#d97706]" />
                    <span>Asignado · sin confirmar</span>
                  </span>
                ) : null}

                {status === "en_camino" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2ff] px-2.5 py-0.5 text-[9px] font-medium text-[#4f46e5]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[#6366f1]" />
                    <span>En ruta</span>
                  </span>
                ) : null}

                {status === "llegando" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-[9px] font-medium text-[#7e22ce]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[#9333ea]" />
                    <span>Con el cliente</span>
                  </span>
                ) : null}

                {status === "entregado" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[9px] font-medium text-emerald-700">
                    <span aria-hidden className="size-1.5 rounded-full bg-emerald-600" />
                    <span>Entregado</span>
                  </span>
                ) : null}

                {status === "rechazado" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-[9px] font-medium text-rose-700">
                    <span aria-hidden className="size-1.5 rounded-full bg-rose-600" />
                    <span>Rechazado</span>
                  </span>
                ) : null}
              </div>

              <div className="mt-1 space-y-1 text-[9.5px] text-[#475569]">
                {status === "preparando" ? (
                  <p className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1">
                      <ChefHat size={10} className="text-slate-500" />
                      <span>Listo a las 10:56 a.m.</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={10} className="text-slate-500" />
                      <span>
                        Entrega aprox. {markedReadyInKitchen ? "10:58 a.m." : "11:02 a.m."}
                      </span>
                    </span>
                  </p>
                ) : null}

                {(status === "en_camino" || status === "llegando") ? (
                  <p className="inline-flex items-center gap-1">
                    <Clock size={10} className="text-slate-500" />
                    <span>Entrega aprox. 10:58 a.m.</span>
                  </p>
                ) : null}

                <p className="flex items-center gap-1 font-medium text-[#415cd4]">
                  <Smartphone size={10} />
                  <span>Desde tu app</span>
                </p>

                <p className="flex items-center gap-1 text-[#475569]">
                  <Bike size={10} className="text-slate-500" />
                  <span>Repartidor de la sucursal</span>
                </p>

                {status === "en_camino" ? (
                  <div className="pt-0.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-50 px-2 py-0.5 text-[8.5px] font-medium text-emerald-700">
                      <UserCheck size={10} />
                      <span>Ya casi llega</span>
                    </span>
                  </div>
                ) : null}

                {status !== "entregado" && status !== "rechazado" ? (
                  <div className="pt-0.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[8.5px] text-[#334155]">
                      <KeyRound size={9} className="text-slate-500" />
                      <span>
                        Código <strong className="font-semibold text-[#111827]">2343</strong>
                      </span>
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="mt-2">
                <p className="text-[11px] font-semibold text-[#111827]">
                  {activeOrder.customer.name}
                </p>
                <p className="text-[9px] text-[#64748b]">2221234567</p>
                <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[#475569]">
                  <MapPin size={10} className="shrink-0 text-slate-500" />
                  <span className="truncate">
                    {activeOrder.customer.address.replace(/^Casa · /, "")}
                  </span>
                </p>
                {status === "entregado" ? (
                  <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[#475569]">
                    <CircleDot size={10} className="shrink-0 text-slate-500" />
                    <span>Entregado a 7 m de la dirección</span>
                  </p>
                ) : null}
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                {status === "nuevo" ||
                status === "rechazado" ||
                (status === "preparando" && !markedReadyInKitchen) ? (
                  <span className="text-[9.5px] text-[#64748b]">Sin repartidor</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e2e8f0] text-[8.5px] font-semibold text-[#1e293b]">
                      SH
                    </span>
                    <span className="text-[10px] font-medium text-[#111827]">
                      {activeOrder.courier}
                    </span>
                  </div>
                )}

                <div className="text-right">
                  <p className="text-[10.5px] text-[#475569]">
                    <span className="tabular font-semibold text-[#111827]">
                      {formatMXN(totalWithShipping)}
                    </span>{" "}
                    Efectivo
                  </p>
                  <p className="text-[8.5px] text-[#64748b]">Paga exacto</p>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-end gap-3 text-[9.5px] font-medium text-[#111827]">
                {status === "nuevo" ? (
                  <>
                    <Copy size={12} className="text-slate-500" />
                    <button
                      type="button"
                      onClick={() => setRejectModalOpen(true)}
                      className="text-[#111827] hover:text-rose-600"
                    >
                      Rechazar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmModalOpen(true)}
                      className="rounded-xl bg-[#415cd4] px-3.5 py-1.5 text-[10px] font-medium text-white shadow-xs transition-all hover:bg-[#354ec2]"
                    >
                      Confirmar
                    </button>
                    <span className="inline-flex items-center gap-1">
                      <span>Ver</span>
                      <span aria-hidden>→</span>
                    </span>
                  </>
                ) : null}

                {status === "preparando" && !markedReadyInKitchen ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-[#334155]">
                      <XCircle size={12} className="text-slate-500" />
                      <span>Cancelar</span>
                    </span>
                    <Copy size={12} className="text-slate-500" />
                    <button
                      type="button"
                      onClick={() => {
                        setMarkedReadyInKitchen(true);
                        setToastDismissed(false);
                      }}
                      className="rounded-xl bg-[#415cd4] px-3.5 py-1.5 text-[10px] font-medium text-white shadow-xs transition-all hover:bg-[#354ec2]"
                    >
                      Marcar listo
                    </button>
                    <span className="inline-flex items-center gap-1">
                      <span>Ver</span>
                      <span aria-hidden>→</span>
                    </span>
                  </>
                ) : null}

                {status === "preparando" && markedReadyInKitchen ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-[#334155]">
                      <XCircle size={12} className="text-slate-500" />
                      <span>Cancelar</span>
                    </span>
                    <Copy size={12} className="text-slate-500" />
                    <button
                      type="button"
                      onClick={onAdvance}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[9.5px] font-medium text-[#111827] shadow-2xs hover:border-[#415cd4] hover:text-[#415cd4]"
                    >
                      <UserPlus size={11} />
                      <span>Reasignar</span>
                    </button>
                    <span className="inline-flex items-center gap-1 text-[#334155]">
                      <UserMinus size={11} className="text-slate-500" />
                      <span>Quitar asignación</span>
                    </span>
                  </>
                ) : null}

                {(status === "en_camino" || status === "llegando") ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-[#334155]">
                      <XCircle size={12} className="text-slate-500" />
                      <span>Cancelar</span>
                    </span>
                    <Copy size={12} className="text-slate-500" />
                    <button
                      type="button"
                      onClick={onAdvance}
                      className="inline-flex items-center gap-1 hover:text-[#415cd4]"
                    >
                      <span>Ver</span>
                      <span aria-hidden>→</span>
                    </button>
                  </>
                ) : null}

                {status === "entregado" ? (
                  <span className="inline-flex items-center gap-1">
                    <span>Ver</span>
                    <span aria-hidden>→</span>
                  </span>
                ) : null}

                {status === "rechazado" ? (
                  <>
                    <Copy size={12} className="text-slate-500" />
                    <span className="inline-flex items-center gap-1">
                      <span>Ver</span>
                      <span aria-hidden>→</span>
                    </span>
                  </>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* 2) Los 2 pedidos pasados ya entregados (como en 102929.png y 102945.png) */}
          {visiblePastDeliveredOrders.map((past, idx) => (
            <div
              key={past.id}
              className={cn(
                "pt-3",
                (showActiveOrderInList || idx > 0) && "mt-3 border-t border-slate-100",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-semibold text-[#111827]">
                    #{past.id}
                  </p>
                  <p className="text-[9px] text-[#64748b]">
                    Creado {past.createdAt}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[9px] font-medium text-emerald-700">
                  <span aria-hidden className="size-1.5 rounded-full bg-emerald-600" />
                  <span>Entregado</span>
                </span>
              </div>

              <div className="mt-1 space-y-1 text-[9.5px] text-[#475569]">
                <p className="flex items-center gap-1 font-medium text-[#415cd4]">
                  <Smartphone size={10} />
                  <span>Desde tu app</span>
                </p>
                <p className="flex items-center gap-1 text-[#475569]">
                  <Bike size={10} className="text-slate-500" />
                  <span>Repartidor de la sucursal</span>
                </p>
              </div>

              <div className="mt-2">
                <p className="text-[11px] font-semibold text-[#111827]">
                  {past.customerName}
                </p>
                <p className="text-[9px] text-[#64748b]">{past.phone}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[#475569]">
                  <MapPin size={10} className="shrink-0 text-slate-500" />
                  <span className="truncate">{past.address}</span>
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[9.5px] text-[#475569]">
                  <CircleDot size={10} className="shrink-0 text-slate-500" />
                  <span>Entregado a {past.distanceMeters} m de la dirección</span>
                </p>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e2e8f0] text-[8.5px] font-semibold text-[#1e293b]">
                    {past.courierInitials}
                  </span>
                  <span className="text-[10px] font-medium text-[#111827]">
                    {past.courier}
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-[10.5px] text-[#475569]">
                    <span className="tabular font-semibold text-[#111827]">
                      {past.totalLabel}
                    </span>{" "}
                    Efectivo
                  </p>
                  <p className="text-[8.5px] text-[#64748b]">Paga exacto</p>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-end text-[9.5px] font-medium text-[#111827]">
                <span className="inline-flex items-center gap-1">
                  <span>Ver</span>
                  <span aria-hidden>→</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ---------------- NOTIFICACIÓN FLOTANTE INFERIOR ---------------- */}
      <AnimatePresence>
        {activeToastText && !toastDismissed && !confirmModalOpen && !rejectModalOpen ? (
          <motion.div
            key={activeToastText}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto absolute bottom-2.5 right-3 z-20 flex max-w-[295px] items-start gap-2.5 rounded-2xl border border-slate-200/90 bg-white/97 p-2.5 shadow-lg backdrop-blur-xs"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-[#eef1fb] text-[#415cd4]">
              <Box size={13} strokeWidth={1.9} />
            </span>
            <div className="min-w-0 flex-1 leading-snug">
              <p className="text-[8.5px] font-normal text-[#64748b]">
                {restaurant.branch}
              </p>
              <p className="text-[9.5px] font-normal text-[#111827]">
                {activeToastText}
              </p>
            </div>
            <button
              type="button"
              aria-label="Cerrar aviso"
              onClick={() => setToastDismissed(true)}
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={11} />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- MODAL "CONFIRMAR EL PEDIDO" CON OPCIÓN "OTRO" ---------------- */}
      <AnimatePresence>
        {confirmModalOpen && activeOrder ? (
          <motion.div
            key="confirm-order-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[3px]"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[370px] rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/[0.06]"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div>
                  <h5 className="text-[12.5px] font-semibold text-[#111827]">
                    Confirmar el pedido #{activeOrder.id}
                  </h5>
                  <p className="mt-0.5 text-[9.5px] font-normal text-[#64748b]">
                    Pasa a la cocina. Elige en cuánto estará listo.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Cerrar ventana"
                  onClick={() => setConfirmModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={13} />
                </button>
              </div>

              <div className="mt-3">
                <p className="text-[10.5px] font-semibold text-[#111827]">
                  Tiempo de preparación
                </p>
                <p className="text-[9px] font-normal text-[#64748b]">
                  En cuánto estará listo para que lo recojan.
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PREP_TIMES.map((time) => {
                    const isSelected = selectedPrepTime === time;
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setSelectedPrepTime(time)}
                        className={cn(
                          "rounded-xl border px-2.5 py-1.5 text-[9.5px] transition-all",
                          isSelected
                            ? "border-[#415cd4] bg-[#eef1fb] font-semibold text-[#415cd4]"
                            : "border-slate-200 bg-white font-normal text-[#334155] hover:border-slate-300",
                        )}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>

                {selectedPrepTime === "Otro" ? (
                  <div className="mt-2.5 flex w-[132px] items-center justify-between rounded-xl border border-[#415cd4] bg-white px-3 py-1.5 ring-2 ring-[#415cd4]/20">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={customPrepMinutes}
                      onChange={(e) =>
                        setCustomPrepMinutes(e.target.value.replace(/[^0-9]/g, ""))
                      }
                      placeholder="Ej. 45"
                      className="w-full bg-transparent text-[10.5px] font-normal text-[#111827] placeholder:text-slate-400 focus:outline-none"
                    />
                    <span className="ml-1.5 shrink-0 text-[10px] text-[#64748b]">
                      min
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmModalOpen(false)}
                  className="rounded-xl px-3 py-1.5 text-[10px] font-medium text-[#334155] hover:bg-slate-100"
                >
                  Volver
                </button>
                <div className="relative">
                  {isCustomPrepValid ? <NextStepPill direction="down" /> : null}
                  <button
                    type="button"
                    disabled={!isCustomPrepValid}
                    onClick={() => {
                      if (!isCustomPrepValid) return;
                      setConfirmModalOpen(false);
                      onAdvance();
                    }}
                    className={cn(
                      "rounded-xl px-3.5 py-1.5 text-[10px] font-medium transition-all",
                      isCustomPrepValid
                        ? "bg-[#415cd4] text-white shadow-xs hover:bg-[#354ec2] active:scale-[0.98]"
                        : "cursor-not-allowed border border-dashed border-slate-300 bg-slate-50 text-slate-500",
                    )}
                  >
                    Confirmar pedido
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- MODAL "RECHAZAR EL PEDIDO" (CAPTURAS 110435 y 110442) ---------------- */}
      <AnimatePresence>
        {rejectModalOpen && activeOrder ? (
          <motion.div
            key="reject-order-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/30 p-3.5 backdrop-blur-[3px]"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="no-scrollbar max-h-full w-full max-w-[380px] overflow-y-auto rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/[0.06]"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div>
                  <h5 className="text-[12.5px] font-semibold text-[#111827]">
                    Rechazar el pedido #{activeOrder.id}
                  </h5>
                  <p className="mt-0.5 text-[9px] font-normal leading-snug text-[#64748b]">
                    El cliente lee el motivo. Si pagó con tarjeta, se le devuelve el dinero
                    automáticamente.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Cerrar ventana"
                  onClick={() => setRejectModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={13} />
                </button>
              </div>

              <div className="mt-3">
                <p className="text-[10.5px] font-semibold text-[#111827]">
                  ¿Por qué lo rechazas?
                </p>
                <p className="text-[9px] font-normal text-[#64748b]">
                  Tu cliente lee el motivo tal cual.
                </p>

                <div className="mt-2 space-y-1.5">
                  {REJECT_REASONS.map((reason) => {
                    const isSelected = selectedRejectReason === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setSelectedRejectReason(reason)}
                        className={cn(
                          "w-full rounded-xl border px-3 py-1.5 text-left text-[9.5px] transition-all",
                          isSelected
                            ? "border-[#415cd4] bg-[#eef1fb] font-medium text-[#415cd4]"
                            : "border-slate-200 bg-white font-normal text-[#334155] hover:border-slate-300",
                        )}
                      >
                        {reason}
                      </button>
                    );
                  })}
                </div>

                {/* Textarea cuando eligen "Otro motivo" (captura 110442.png) */}
                {selectedRejectReason === "Otro motivo" ? (
                  <div className="mt-2.5">
                    <p className="text-[9.5px] font-medium text-[#111827]">
                      Cuéntale al cliente qué pasó{" "}
                      <span className="text-rose-600">*</span>
                    </p>
                    <textarea
                      rows={2}
                      value={customRejectText}
                      onChange={(e) => setCustomRejectText(e.target.value)}
                      placeholder="Se nos acabó la milanesa"
                      className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[9.5px] font-normal text-[#111827] placeholder:text-slate-400 focus:border-[#415cd4] focus:outline-none"
                    />
                    <p className="mt-0.5 text-[8.5px] text-[#64748b]">
                      Con esto se queda el cliente: «se nos acabó la milanesa» explica; «no» no.
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="mt-3.5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => setRejectModalOpen(false)}
                  className="rounded-xl px-3 py-1.5 text-[10px] font-medium text-[#334155] hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const finalReason =
                      selectedRejectReason === "Otro motivo"
                        ? customRejectText.trim() || "Se nos acabó la milanesa"
                        : selectedRejectReason;
                    setRejectModalOpen(false);
                    sim.reject(finalReason);
                  }}
                  className="rounded-xl bg-[#415cd4] px-3.5 py-1.5 text-[10px] font-medium text-white shadow-xs transition-all hover:bg-[#354ec2] active:scale-[0.98]"
                >
                  Rechazar el pedido
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
