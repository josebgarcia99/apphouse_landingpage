"use client";

import {
  BellRing,
  Check,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  Info,
  MoreHorizontal,
  Plus,
  Search,
  UserCheck,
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
import { restaurant } from "@/data/sectors";
import { useOrderSim } from "@/lib/order-sim";
import { cn, formatMXN } from "@/lib/utils";
import { NextStepPill, ProductThumb, StatusBar } from "./shared";

type ManagerScreenProps = {
  order: Order | null;
  onAdvance: () => void;
  onReject: () => void;
};

const IOS_FONT_STYLE: CSSProperties = {
  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", var(--font-figtree), sans-serif',
  letterSpacing: "-0.015em",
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
  address: string;
  courier: string;
  totalLabel: string;
};

const PAST_DELIVERED_ORDERS: PastDeliveredOrder[] = [
  {
    id: "261127-0007",
    createdAt: "10:11 a.m.",
    customerName: "Mariana Rodríguez",
    address: "Cerrada del Bosque 108, Col. Loma...",
    courier: "Sebastián Hernán...",
    totalLabel: "$456.80",
  },
  {
    id: "261126-0009",
    createdAt: "9:48 a.m.",
    customerName: "Daniela Pérez",
    address: "Av. Las Palmas 532, Col. Valle...",
    courier: "Sebastián Hernán...",
    totalLabel: "$385.00",
  },
];

type FilterTab = "todos" | "actual" | "entregado";

/* ============================================================================
 * ICONOS SVG FIELES A LAS CAPTURAS REALES DE iOS (SF SYMBOLS)
 * ============================================================================ */

/** Cubo 3D isométrico relleno con aristas internas blancas (icono de Pedidos y notificaciones). */
function SfCubeFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M11.15 2.45a1.8 1.8 0 0 1 1.7 0l7.2 3.95A1.8 1.8 0 0 1 21 7.98v8.04a1.8 1.8 0 0 1-.95 1.58l-7.2 3.95a1.8 1.8 0 0 1-1.7 0l-7.2-3.95A1.8 1.8 0 0 1 3 16.02V7.98a1.8 1.8 0 0 1 .95-1.58l7.2-3.95Z"
        fill="currentColor"
      />
      <path
        d="M3.6 7.2 12 11.85 20.4 7.2M12 11.85v9.3"
        stroke="#ffffff"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Cuadrícula 2×2 rellena (icono Inicio del menú inferior). */
function SfGridFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="11" y="2.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="2.5" y="11" width="6.5" height="6.5" rx="1.6" />
      <rect x="11" y="11" width="6.5" height="6.5" rx="1.6" />
    </svg>
  );
}

/** Libro abierto relleno (icono Menú del menú inferior). */
function SfBookFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 20" fill="currentColor" className={className} aria-hidden>
      <path d="M10.1 4.1C8.6 3.15 6.3 2.7 3.4 2.7c-.77 0-1.4.63-1.4 1.4v11.1c0 .77.63 1.4 1.4 1.4 2.85 0 5.05.45 6.7 1.45V4.1Z" />
      <path d="M11.9 4.1c1.5-.95 3.8-1.4 6.7-1.4.77 0 1.4.63 1.4 1.4v11.1c0 .77-.63 1.4-1.4 1.4-2.85 0-5.05.45-6.7 1.45V4.1Z" />
    </svg>
  );
}

/** Ondas de radio en vivo (`dot.radiowaves.left.and.right` para Monitoreo en vivo). */
function SfRadioWavesIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 22 20" fill="none" className={className} aria-hidden>
      <circle cx="11" cy="10" r="1.9" fill="currentColor" />
      <path
        d="M7.6 6.8a4.7 4.7 0 0 0 0 6.4M14.4 6.8a4.7 4.7 0 0 1 0 6.4M5 4.3a8.2 8.2 0 0 0 0 11.4M17 4.3a8.2 8.2 0 0 1 0 11.4"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Fachada de tienda con toldo (`storefront.fill` para Sucursal activa). */
function SfStorefrontIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path d="M3.2 3.2A1.2 1.2 0 0 1 4.35 2.3h11.3a1.2 1.2 0 0 1 1.15.9l1.05 4.1a2.3 2.3 0 0 1-2.2 2.85 2.25 2.25 0 0 1-1.8-.9 2.25 2.25 0 0 1-3.7 0 2.25 2.25 0 0 1-3.7 0 2.25 2.25 0 0 1-1.8.9 2.3 2.3 0 0 1-2.2-2.85L3.2 3.2Z" />
      <path d="M4.2 11.2h11.6v5.3a1.2 1.2 0 0 1-1.2 1.2H5.4a1.2 1.2 0 0 1-1.2-1.2v-5.3Zm3.3 1.6v3.4h5v-3.4h-5Z" />
    </svg>
  );
}

/** Sello festoneado de 8 puntas con palomita (`checkmark.seal.fill` para Entregado). */
function SfCheckmarkSealIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 2.2 14.4 4l2.95-.45 1.1 2.75 2.75 1.1-.45 2.95L22.5 12l-1.75 2.4.45 2.95-2.75 1.1-1.1 2.75-2.95-.45L12 22.5l-2.4-1.75-2.95.45-1.1-2.75-2.75-1.1.45-2.95L1.5 12l1.75-2.4-.45-2.95 2.75-1.1 1.1-2.75L9.6 4 12 2.2Z"
        fill="rgba(255,255,255,0.28)"
      />
      <path
        d="m8.7 12.2 2.2 2.2 4.6-4.6"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Persona con palomita (`person.fill.checkmark` para Asignado). */
function SfPersonCheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="9.2" cy="7.8" r="3.4" fill="rgba(255,255,255,0.65)" />
      <path
        d="M3.2 18.2c0-2.9 2.7-5.1 6-5.1s6 2.2 6 5.1v.6H3.2v-.6Z"
        fill="rgba(255,255,255,0.65)"
      />
      <path
        d="m15.3 12.6 1.9 1.9 3.8-3.8"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Scooter / patín de reparto (`scooter` para En ruta 10.14.51.png). */
function SfScooterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="6.2" cy="16.8" r="2.3" stroke="#ffffff" strokeWidth="1.9" />
      <circle cx="17.8" cy="16.8" r="2.3" stroke="#ffffff" strokeWidth="1.9" />
      <path
        d="M14.5 6.2h2.2l1.1 8.3M8.5 16.8h6.4M6.2 12.4h4.2"
        stroke="#ffffff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Casa rellena con chimenea y puerta (`house.fill` para Con el cliente 10.16.25.png). */
function SfHouseFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3.3 3.2 10.6h2.3v8.6a1 1 0 0 0 1 1h3.7v-5.2h3.6v5.2h3.7a1 1 0 0 0 1-1v-8.6h2.3L12 3.3Z"
        fill="#ffffff"
      />
      <path d="M16.2 4.8h2.1v3.4l-2.1-1.75V4.8Z" fill="#ffffff" />
    </svg>
  );
}

/** Campana rellena con punto de aviso (`bell.badge.fill` para Recibido IMG_0196.PNG). */
function SfBellBadgeFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 4.2a5.3 5.3 0 0 0-5.3 5.3v2.7c0 .8-.3 1.55-.85 2.1l-.9.9a.75.75 0 0 0 .53 1.28h13.04a.75.75 0 0 0 .53-1.28l-.9-.9a3 3 0 0 1-.85-2.1V9.5A5.3 5.3 0 0 0 12 4.2Z"
        fill="rgba(255,255,255,0.78)"
      />
      <path d="M10.1 18a1.9 1.9 0 0 0 3.8 0h-3.8Z" fill="rgba(255,255,255,0.78)" />
      <circle cx="16.8" cy="6.6" r="2.6" fill="#ffffff" />
    </svg>
  );
}

/** Sartén de cocina en perfil (`frying.pan` para "Listo a las..." en 10.13.50.png). */
function SfFryingPanIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M2.2 9.5h7.6l-.85 2.2a1.4 1.4 0 0 1-1.3.9H4.35a1.4 1.4 0 0 1-1.3-.9L2.2 9.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M9.8 9.5 14.2 6.8"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Sartén de cocina rellena blanca (`frying.pan.fill` para el icono cuadrado azul en "1 pedido en la cocina", 12.20.46 p.m.). */
function SfFryingPanFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M3.2 13.8h11.8l-1.3 3.4a2.2 2.2 0 0 1-2.05 1.4H6.55a2.2 2.2 0 0 1-2.05-1.4L3.2 13.8Z"
        fill="#ffffff"
      />
      <ellipse cx="9.1" cy="13.8" rx="5.9" ry="1.5" fill="rgba(255,255,255,0.68)" />
      <path
        d="M14.6 13.4 20.8 9.3"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Pin sobre base ovalada (`mappin.and.ellipse` para "Ya casi llega" en 10.14.51.png). */
function SfPinEllipseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <circle cx="8" cy="4.2" r="2" fill="currentColor" />
      <path d="M8 6.2v5.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="8" cy="12.2" rx="4.2" ry="1.4" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/** Escudo con candado (`lock.shield` para "Código 2343"). */
function SfLockShieldIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M8 1.8 3.2 3.7v4.1c0 3.2 2.05 5.6 4.8 6.5 2.75-.9 4.8-3.3 4.8-6.5V3.7L8 1.8Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <rect x="6.2" y="7.5" width="3.6" height="2.8" rx="0.7" fill="currentColor" />
      <path
        d="M6.9 7.5V6.4a1.1 1.1 0 1 1 2.2 0v1.1"
        stroke="currentColor"
        strokeWidth="1.15"
      />
    </svg>
  );
}

/** Billete (`banknote` para "Paga exacto"). */
function SfBanknoteIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 14" fill="none" className={className} aria-hidden>
      <rect
        x="1.2"
        y="1.8"
        width="15.6"
        height="10.4"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <rect
        x="3"
        y="3.4"
        width="12"
        height="7.2"
        rx="1"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <circle cx="9" cy="7" r="1.8" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

/** Pin circular oscuro (`mappin.circle.fill` para la dirección). */
function SfPinCircleFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#374151" />
      <circle cx="8" cy="5.8" r="1.6" fill="#ffffff" />
      <path d="M8 7.4v4.2" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** Usuario circular oscuro (`person.crop.circle.fill` para el repartidor). */
function SfUserCircleFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <circle cx="8" cy="8" r="7" fill="#374151" />
      <circle cx="8" cy="6" r="2.1" fill="#ffffff" />
      <path
        d="M4.3 12.5c.65-1.7 2-2.6 3.7-2.6s3.05.9 3.7 2.6"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** iPhone (`iphone` para el icono naranja de pedido entrante y la píldora "Desde tu app"). */
function SfIphoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 20" fill="none" className={className} aria-hidden>
      <rect
        x="3"
        y="1.5"
        width="10"
        height="17"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M6.8 3.6h2.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="8" cy="15.8" r="0.8" fill="currentColor" />
    </svg>
  );
}

/** Mano abierta levantada (`hand.raised.fill` para pedido Rechazado en 12.08.00.png). */
function SfHandRaisedFilledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M8.6 5.2a1.15 1.15 0 0 1 2.3 0v5.1h.55V4.1a1.15 1.15 0 1 1 2.3 0v6.2h.55V5a1.15 1.15 0 1 1 2.3 0v6.4h.55V7.3a1.15 1.15 0 1 1 2.3 0v6.9c0 3.7-2.6 6.3-6.1 6.3h-.5c-2.6 0-4.7-1.45-5.7-3.85l-1.7-3.95a1.25 1.25 0 0 1 2.25-1.08l1.05 2.15V5.2Z"
        fill="#ffffff"
      />
    </svg>
  );
}

/**
 * Aplicación de gestión para el establecimiento (Sección 3 — "¿Cómo funciona?"):
 * Fiel a las capturas reales en `D:\marca app\capturas\App establecimiento`.
 */
export function ManagerScreen({ order, onAdvance, onReject }: ManagerScreenProps) {
  const sim = useOrderSim();
  const kitchenReady = sim.kitchenReady;
  const markKitchenReady = sim.markKitchenReady;

  const [confirmSheetOpen, setConfirmSheetOpen] = useState(false);
  const [confirmSheetExpanded, setConfirmSheetExpanded] = useState(false);
  const [rejectSheetOpen, setRejectSheetOpen] = useState(false);
  const [selectedRejectReason, setSelectedRejectReason] = useState<string | null>(null);
  const [customRejectText, setCustomRejectText] = useState<string>("");
  const [selectedPrepTime, setSelectedPrepTime] = useState<string>("15 minutos");
  const [customPrepMinutes, setCustomPrepMinutes] = useState<string>("45");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [bottomCompact, setBottomCompact] = useState(false);
  const [toastDismissed, setToastDismissed] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const activeOrder = order;
  const status = activeOrder?.status ?? "nuevo";

  useEffect(() => {
    setConfirmSheetOpen(false);
    setConfirmSheetExpanded(false);
    setRejectSheetOpen(false);
    setSelectedRejectReason(null);
    setActiveFilter("todos");
    setToastDismissed(false);
    if (status === "nuevo") {
      setBottomCompact(false);
      setIsScrolled(false);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      return;
    }
    if (!(status === "preparando" && !kitchenReady)) {
      setBottomCompact(false);
      setIsScrolled(false);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [status, kitchenReady, sim.resetTick]);

  // Auto-scroll guiado ("bajarse solito") para dejar visible el botón de acción y su pastilla "Siguiente paso"
  useEffect(() => {
    if (!sim.sectionInView) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    if (status === "nuevo") {
      const timer = setTimeout(() => {
        scrollContainerRef.current?.scrollTo({ top: 86, behavior: "smooth" });
      }, 280);
      return () => clearTimeout(timer);
    }

    if (status === "preparando" && !kitchenReady) {
      const timer = setTimeout(() => {
        scrollContainerRef.current?.scrollTo({ top: 64, behavior: "smooth" });
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [sim.sectionInView, status, kitchenReady, sim.resetTick, activeFilter]);

  // Drag-to-scroll con el mouse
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

  const currentStatusTabLabel =
    status === "nuevo"
      ? { label: "Por confirmar", count: 1 }
      : status === "preparando"
        ? { label: kitchenReady ? "Asignado" : "En preparación", count: 1 }
        : status === "en_camino"
          ? { label: "En ruta", count: 1 }
          : status === "llegando"
            ? { label: "Con el cliente", count: 1 }
            : status === "rechazado"
              ? { label: "Rechazado", count: 1 }
              : null;

  const deliveredCount =
    status === "entregado"
      ? PAST_DELIVERED_ORDERS.length + 1
      : PAST_DELIVERED_ORDERS.length;

  const totalCount = PAST_DELIVERED_ORDERS.length + (activeOrder ? 1 : 0);

  // Notificaciones idénticas a las del Panel Web
  const activeToastText =
    status === "nuevo"
      ? `Pedido ${activeOrder?.id ?? "261127-0001"} recibido desde la app de ${activeOrder?.customer.name ?? "Jorge Vázquez"}: confirmar antes de las 9:53 a.m.`
      : status === "preparando" && !kitchenReady
        ? `Pedido ${activeOrder?.id ?? "261127-0001"} confirmado: en preparación`
        : status === "preparando" && kitchenReady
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
  const matchesSearch = (id: string, name: string) => {
    if (!normalizedQuery) return true;
    return (
      id.toLowerCase().includes(normalizedQuery) ||
      name.toLowerCase().includes(normalizedQuery)
    );
  };

  const showActiveOrderInList =
    Boolean(activeOrder) &&
    matchesSearch(activeOrder!.id, activeOrder!.customer.name) &&
    (activeFilter === "todos" ||
      (activeFilter === "actual" && status !== "entregado") ||
      (activeFilter === "entregado" && status === "entregado"));

  const visiblePastOrders = PAST_DELIVERED_ORDERS.filter(
    (past) =>
      (activeFilter === "todos" || activeFilter === "entregado") &&
      matchesSearch(past.id, past.customerName),
  );

  return (
    <div
      style={IOS_FONT_STYLE}
      className="relative flex h-full flex-col overflow-hidden bg-[#f4f5f8] text-[#111827] select-none"
    >
      {/* StatusBar fija arriba */}
      <StatusBar className="pointer-events-none absolute inset-x-0 top-0 z-30 text-[#111827]" />

      {/* Capa de desenfoque progresivo superior al hacer scroll */}
      <div
        aria-hidden
        style={{
          backdropFilter: isScrolled ? "blur(4.5px)" : "blur(0px)",
          WebkitBackdropFilter: isScrolled ? "blur(4.5px)" : "blur(0px)",
          maskImage: "linear-gradient(to bottom, #000 62%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 62%, transparent 100%)",
        }}
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-20 h-[82px] transition-[backdrop-filter,background-color] duration-200",
          isScrolled ? "bg-[#f4f5f8]/78" : "bg-transparent",
        )}
      />

      {/* Píldoras superiores fijas: [✓ Abierta / cierra 6:00 p.m.]  (Pedidos d...)  [•••  +] */}
      <div className="pointer-events-none absolute inset-x-0 top-[38px] z-25 flex items-center justify-between gap-1.5 px-3 pt-0.5">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 shadow-[0_2px_8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.06]">
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#1f7a4c] text-white">
            <Check size={10} strokeWidth={3} />
          </span>
          <div className="leading-none">
            <p className="text-[9px] font-semibold text-[#1f7a4c]">Abierta</p>
            <p className="mt-0.5 text-[7.5px] text-[#1f7a4c]/85">cierra 6:00 p.m.</p>
          </div>
        </div>

        <span
          className={cn(
            "truncate text-[11px] font-bold text-[#111827] transition-opacity duration-200",
            isScrolled ? "opacity-100" : "opacity-0",
          )}
        >
          Pedidos d...
        </span>

        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-white/95 px-3 py-1.5 text-[#111827] shadow-[0_2px_8px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.06]">
          <MoreHorizontal size={14} strokeWidth={2.2} />
          <Plus size={14} strokeWidth={2.2} />
        </div>
      </div>

      {/* ---------------- ÁREA PRINCIPAL CON SCROLL ---------------- */}
      <div
        ref={scrollContainerRef}
        onPointerDown={startDragScroll}
        onClickCapture={preventClickAfterDrag}
        onScroll={(e) => {
          const top = e.currentTarget.scrollTop;
          const nextScrolled = top > 28;
          const nextCompact = top > 22;
          if (nextScrolled !== isScrolled) setIsScrolled(nextScrolled);
          if (nextCompact !== bottomCompact) setBottomCompact(nextCompact);
        }}
        className="no-scrollbar relative z-10 min-h-0 flex-1 cursor-grab overflow-y-auto px-3 pb-36 pt-[78px] active:cursor-grabbing"
      >
        {/* Título principal: Pedidos de hoy */}
        <h3 className="text-[20px] font-extrabold leading-tight tracking-tight text-[#111827]">
          Pedidos de hoy
        </h3>

        {/* Buscador redondeado */}
        <div className="mt-2 flex h-8 items-center gap-1.5 rounded-full bg-[#e6e8ee] px-3 text-[10px] text-[#111827]">
          <Search size={12} strokeWidth={2.2} className="shrink-0 text-[#111827]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por n.º de pedido, cliente o tel..."
            className="w-full bg-transparent text-[10px] text-[#111827] placeholder:text-[#6b7280] focus:outline-none"
          />
        </div>

        {/* Píldoras de filtro: Todos 3 | Por confirmar 1 / Asignado 1 / En ruta 1 / Con el cliente 1 | Entregado 2 */}
        <div className="no-scrollbar -mx-3 mt-2.5 flex items-center gap-1.5 overflow-x-auto px-3 pb-0.5">
          <button
            type="button"
            onClick={() => setActiveFilter("todos")}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] transition-all",
              activeFilter === "todos"
                ? "bg-[#415cd4] font-semibold text-white shadow-xs"
                : "bg-white font-medium text-[#111827] ring-1 ring-black/[0.07]",
            )}
          >
            <span>Todos</span>
            <span
              className={cn(
                "tabular grid min-w-4 place-items-center rounded-full px-1 py-px text-[8.5px] font-bold",
                activeFilter === "todos"
                  ? "bg-white/25 text-white"
                  : "bg-[#e6e8ee] text-[#111827]",
              )}
            >
              {totalCount}
            </span>
          </button>

          {currentStatusTabLabel && status !== "rechazado" ? (
            <button
              type="button"
              onClick={() => setActiveFilter("actual")}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] transition-all",
                activeFilter === "actual"
                  ? "bg-[#415cd4] font-semibold text-white shadow-xs"
                  : "bg-white font-medium text-[#111827] ring-1 ring-black/[0.07]",
              )}
            >
              <span>{currentStatusTabLabel.label}</span>
              <span
                className={cn(
                  "tabular grid min-w-4 place-items-center rounded-full px-1 py-px text-[8.5px] font-bold",
                  activeFilter === "actual"
                    ? "bg-white/25 text-white"
                    : "bg-[#e6e8ee] text-[#111827]",
                )}
              >
                {currentStatusTabLabel.count}
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setActiveFilter("entregado")}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] transition-all",
              activeFilter === "entregado"
                ? "bg-[#415cd4] font-semibold text-white shadow-xs"
                : "bg-white font-medium text-[#111827] ring-1 ring-black/[0.07]",
            )}
          >
            <span>Entregado</span>
            <span
              className={cn(
                "tabular grid min-w-4 place-items-center rounded-full px-1 py-px text-[8.5px] font-bold",
                activeFilter === "entregado"
                  ? "bg-white/25 text-white"
                  : "bg-[#e6e8ee] text-[#111827]",
              )}
            >
              {deliveredCount}
            </span>
          </button>

          {status === "rechazado" ? (
            <button
              type="button"
              onClick={() => setActiveFilter("actual")}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] transition-all",
                activeFilter === "actual"
                  ? "bg-[#415cd4] font-semibold text-white shadow-xs"
                  : "bg-white font-medium text-[#111827] ring-1 ring-black/[0.07]",
              )}
            >
              <span>Rechazado</span>
              <span
                className={cn(
                  "tabular grid min-w-4 place-items-center rounded-full px-1 py-px text-[8.5px] font-bold",
                  activeFilter === "actual"
                    ? "bg-white/25 text-white"
                    : "bg-[#e6e8ee] text-[#111827]",
                )}
              >
                1
              </span>
            </button>
          ) : null}
        </div>

        {/* ================ BLOQUE SUPERIOR EN ETAPA 1 ("01 RECIBIDO" — IMG_0195.PNG) ================ */}
        {status === "nuevo" && activeOrder && activeFilter !== "entregado" ? (
          <div className="mt-3">
            <div className="flex items-center gap-1.5 text-[#8c4a15]">
              <BellRing size={13} strokeWidth={2.2} />
              <p className="text-[11.5px] font-bold">
                1 pedido esperando tu respuesta
              </p>
            </div>

            <div className="mt-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e8dfd5] px-2.5 py-0.5 text-[9px] font-semibold text-[#8c4a15]">
                <BellRing size={10} />
                <span>Sonando · silenciar</span>
              </span>
            </div>

            {/* Tarjeta blanca del pedido por confirmar */}
            <div className="mt-2 rounded-[20px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#b46927] text-white">
                  <SfIphoneIcon className="h-5 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-[#111827]">
                    {activeOrder.customer.name}
                  </p>
                  <p className="truncate text-[9.5px] text-[#6b7280]">
                    #{activeOrder.id} · {activeOrder.items.length} productos
                  </p>
                </div>
              </div>

              {/* Productos con miniatura cuadrada redondeada */}
              <div className="mt-2.5 space-y-2">
                {activeOrder.items.map((item) => {
                  const prod = resolveProduct(item.id);
                  return (
                    <div key={item.id} className="flex items-center gap-2.5">
                      <div
                        className="relative size-8 shrink-0 overflow-hidden rounded-[8px]"
                        style={{ backgroundColor: prod.photoColor }}
                      >
                        <ProductThumb
                          src={prod.image}
                          alt={prod.name}
                          className="size-full rounded-[8px]"
                          sizes="40px"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[10.5px] font-bold text-[#111827]">
                          {item.qty} × {item.name}
                        </p>
                        <p className="text-[9px] text-[#6b7280]">Chica</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-[10px] text-[#6b7280]">Efectivo</span>
                <span className="tabular text-[13.5px] font-extrabold text-[#111827]">
                  {formatMXN(totalWithShipping)}.00
                </span>
              </div>

              <div className="mt-1 flex items-center gap-1.5 text-[9.5px] text-[#6b7280]">
                <SfBanknoteIcon className="h-3 w-4 shrink-0" />
                <span>Paga exacto</span>
              </div>

              <p className="mt-2 text-[9.5px] font-bold text-[#8c4a15]">
                Quedan 4 minutos 40 segundos para responder
              </p>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRejectReason(null);
                    setRejectSheetOpen(true);
                  }}
                  className="flex h-9 items-center justify-center rounded-full bg-white text-[11px] font-semibold text-[#b91c1c] shadow-2xs ring-1 ring-black/[0.08] transition-transform active:scale-95"
                >
                  Rechazar
                </button>
                <div className="relative">
                  {!confirmSheetOpen && !rejectSheetOpen ? (
                    <NextStepPill direction="down" />
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmSheetExpanded(false);
                      setConfirmSheetOpen(true);
                    }}
                    className="flex h-9 w-full items-center justify-center rounded-full bg-[#415cd4] text-[11px] font-semibold text-white shadow-xs transition-transform active:scale-95"
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-2 text-[9px] leading-snug text-[#374151]">
              Llegaron desde tu app. Si no contestas antes del plazo, se rechazan solos y al
              cliente se le avisa.
            </p>
          </div>
        ) : null}

        {/* ================ BLOQUE SUPERIOR EN ETAPA 2 ANTES DE MARCAR LISTO ("1 PEDIDO EN LA COCINA" — 12.20.46 p.m..png) ================ */}
        {status === "preparando" && !kitchenReady && activeOrder && activeFilter !== "entregado" ? (
          <div className="mt-3">
            <div className="flex items-center gap-1.5 text-[#415cd4]">
              <SfFryingPanIcon className="size-4 shrink-0 text-[#415cd4]" />
              <p className="text-[11.5px] font-bold">
                1 pedido en la cocina
              </p>
            </div>

            <div className="mt-2 rounded-[20px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-2 grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#415cd4] text-white">
                    <SfFryingPanFilledIcon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[#111827]">
                      {activeOrder.customer.name}
                    </p>
                    <div className="mt-1 flex items-start gap-1.5 text-[9.5px] leading-tight text-[#4b5563]">
                      <UserCheck size={11} className="mt-0.5 shrink-0 text-[#4b5563]" />
                      <span>Repartidor de la sucursal</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[9.5px] text-[#4b5563]">
                      <SfFryingPanIcon className="size-3.5 shrink-0 text-[#4b5563]" />
                      <span>Listo a las 12:48 p.m.</span>
                    </div>
                  </div>
                </div>

                <div className="relative mt-2 shrink-0">
                  <NextStepPill direction="down" />
                  <button
                    type="button"
                    onClick={() => {
                      markKitchenReady();
                      setToastDismissed(false);
                    }}
                    className="rounded-full bg-[#415cd4] px-3.5 py-2 text-[10.5px] font-semibold text-white shadow-xs transition-transform active:scale-95"
                  >
                    Marcar listo
                  </button>
                </div>
              </div>

              <div className="mt-1.5 flex items-center gap-1.5 pl-[46px] text-[9.5px] text-[#4b5563]">
                <Clock size={11} className="shrink-0 text-[#4b5563]" />
                <span>Entrega aprox. 12:55 p.m.</span>
              </div>

              {/* Productos en cocina */}
              <div className="mt-2.5 space-y-2">
                {activeOrder.items.map((item) => {
                  const prod = resolveProduct(item.id);
                  return (
                    <div key={item.id} className="flex items-center gap-2.5">
                      <div
                        className="relative size-8 shrink-0 overflow-hidden rounded-[8px]"
                        style={{ backgroundColor: prod.photoColor }}
                      >
                        <ProductThumb
                          src={prod.image}
                          alt={prod.name}
                          className="size-full rounded-[8px]"
                          sizes="40px"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[10.5px] font-bold text-[#111827]">
                          {item.qty} × {item.name}
                        </p>
                        <p className="text-[9px] text-[#6b7280]">Chica</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {/* ================ SECCIÓN "ESTA SEMANA (23 – 29 NOV) Y LOS PEDIDOS QUE SIGUEN EN CURSO" ================ */}
        <div className="mt-3">
          <h4 className="text-[11.5px] font-bold leading-snug text-[#111827]">
            Esta semana (23 – 29 nov) y los pedidos que siguen en curso
          </h4>

          <div className="mt-2 rounded-[20px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
            {/* 1) Pedido activo */}
            {showActiveOrderInList && activeOrder ? (
              <div className="flex items-start gap-2.5">
                {/* Icono cuadrado redondeado SF Symbol según cada captura */}
                {status === "nuevo" ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#b46927] text-white">
                    <SfBellBadgeFilledIcon className="size-5" />
                  </span>
                ) : null}
                {status === "preparando" && !kitchenReady ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#415cd4] text-white">
                    <SfFryingPanFilledIcon className="size-5" />
                  </span>
                ) : null}
                {status === "preparando" && kitchenReady ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#415cd4] text-white">
                    <SfPersonCheckIcon className="size-5" />
                  </span>
                ) : null}
                {status === "en_camino" ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#7c3aed] text-white">
                    <SfScooterIcon className="size-5" />
                  </span>
                ) : null}
                {status === "llegando" ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#7c3aed] text-white">
                    <SfHouseFilledIcon className="size-5" />
                  </span>
                ) : null}
                {status === "entregado" ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#3c7a63] text-white">
                    <SfCheckmarkSealIcon className="size-5" />
                  </span>
                ) : null}
                {status === "rechazado" ? (
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#d63b4b] text-white">
                    <SfHandRaisedFilledIcon className="size-5" />
                  </span>
                ) : null}

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-bold text-[#111827]">
                        {activeOrder.customer.name}
                      </p>
                      <p className="truncate text-[9px] text-[#6b7280]">
                        #{activeOrder.id} · Creado 10:11 a.m.
                      </p>
                    </div>
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[10px]">
                    <span className="text-[#6b7280]">Efectivo</span>
                    <span className="tabular text-[11.5px] font-bold text-[#111827]">
                      {formatMXN(totalWithShipping)}.00
                    </span>
                  </div>

                  {/* Dirección */}
                  <div className="mt-1 flex items-center gap-1.5 text-[9.5px] text-[#374151]">
                    <SfPinCircleFilledIcon className="size-3.5 shrink-0" />
                    <span className="truncate">
                      {activeOrder.customer.address.replace(/^Casa · /, "")}
                    </span>
                  </div>

                  {/* Píldora de estado + repartidor */}
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      {status === "nuevo" ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f5ebe1] px-2 py-0.5 text-[8.5px] font-bold text-[#8c4a15]">
                          <span aria-hidden className="size-1.5 rounded-full bg-[#b46927]" />
                          <span>Recibido</span>
                        </span>
                      ) : null}

                      {status === "preparando" && !kitchenReady ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e9ecf8] px-2 py-0.5 text-[8.5px] font-bold text-[#415cd4]">
                          <span aria-hidden className="size-1.5 rounded-full bg-[#415cd4]" />
                          <span>En preparación</span>
                        </span>
                      ) : null}

                      {status === "preparando" && kitchenReady ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e9ecf8] px-2 py-0.5 text-[8px] font-bold leading-tight text-[#415cd4]">
                          <span aria-hidden className="size-1.5 rounded-full bg-[#415cd4]" />
                          <span>Asignado · sin confirmar</span>
                        </span>
                      ) : null}

                      {status === "en_camino" ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#efeafc] px-2 py-0.5 text-[8.5px] font-bold text-[#7c3aed]">
                          <span aria-hidden className="size-1.5 rounded-full bg-[#7c3aed]" />
                          <span>En ruta</span>
                        </span>
                      ) : null}

                      {status === "llegando" ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#efeafc] px-2 py-0.5 text-[8.5px] font-bold text-[#7c3aed]">
                          <span aria-hidden className="size-1.5 rounded-full bg-[#7c3aed]" />
                          <span>Con el cliente</span>
                        </span>
                      ) : null}

                      {status === "entregado" ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e2f1ea] px-2 py-0.5 text-[8.5px] font-bold text-[#1f6e4e]">
                          <span aria-hidden className="size-1.5 rounded-full bg-[#1f6e4e]" />
                          <span>Entregado</span>
                        </span>
                      ) : null}

                      {status === "rechazado" ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f9e5e8] px-2 py-0.5 text-[8.5px] font-bold text-[#b91c1c]">
                          <span aria-hidden className="size-1.5 rounded-full bg-[#d63b4b]" />
                          <span>Rechazado</span>
                        </span>
                      ) : null}

                      <SfUserCircleFilledIcon className="size-3.5 shrink-0" />
                      <span className="truncate text-[9px] text-[#374151]">
                        {status === "nuevo"
                          ? "Sin repartidor todavía"
                          : status === "rechazado"
                            ? "Sin repartidor tod..."
                            : status === "preparando" && !kitchenReady
                              ? "Sin repartidor..."
                              : activeOrder.courier}
                      </span>
                    </div>

                    <ChevronRight size={12} className="shrink-0 text-[#9ca3af]" />
                  </div>

                  {/* Filas de metadatos según la etapa */}
                  <div className="mt-1.5 space-y-1 text-[9px] text-[#4b5563]">
                    {status === "preparando" ? (
                      <>
                        <div className="flex items-center gap-1.5">
                          <SfFryingPanIcon className="size-3.5 shrink-0 text-[#4b5563]" />
                          <span>Listo a las 10:58 a.m.</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock size={11} className="shrink-0 text-[#4b5563]" />
                          <span>Entrega aprox. 10:19 a.m.</span>
                        </div>
                      </>
                    ) : null}

                    {(status === "en_camino" || status === "llegando") ? (
                      <div className="flex items-center gap-1.5">
                        <Clock size={11} className="shrink-0 text-[#4b5563]" />
                        <span>Entrega aprox. 10:14 a.m.</span>
                      </div>
                    ) : null}

                    {status === "en_camino" ? (
                      <div className="flex items-center gap-1.5 font-bold text-[#1f6e4e]">
                        <SfPinEllipseIcon className="size-3.5 shrink-0 text-[#1f6e4e]" />
                        <span>Ya casi llega</span>
                      </div>
                    ) : null}

                    {status !== "entregado" && status !== "rechazado" ? (
                      <div className="flex items-center gap-1.5">
                        <SfLockShieldIcon className="size-3.5 shrink-0 text-[#4b5563]" />
                        <span>Código 2343</span>
                      </div>
                    ) : null}

                    <div className="flex items-center gap-1.5 text-[#6b7280]">
                      <SfBanknoteIcon className="h-3 w-3.5 shrink-0" />
                      <span>Paga exacto</span>
                    </div>

                    <div className="pt-0.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e6e8ee] px-2 py-0.5 text-[8px] font-medium text-[#374151]">
                        <SfIphoneIcon className="h-2.5 w-2" />
                        <span>Desde tu app</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* 2) Pedidos pasados entregados */}
            {visiblePastOrders.map((past, idx) => (
              <div
                key={past.id}
                className={cn(
                  "flex items-start gap-2.5 pt-3",
                  (showActiveOrderInList || idx > 0) && "mt-3 border-t border-slate-100",
                )}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#3c7a63] text-white">
                  <SfCheckmarkSealIcon className="size-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold text-[#111827]">
                    {past.customerName}
                  </p>
                  <p className="truncate text-[9px] text-[#6b7280]">
                    #{past.id} · Creado {past.createdAt}
                  </p>

                  <div className="mt-1 flex items-center justify-between text-[10px]">
                    <span className="text-[#6b7280]">Efectivo</span>
                    <span className="tabular text-[11.5px] font-bold text-[#111827]">
                      {past.totalLabel}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-1 text-[9.5px] text-[#374151]">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <SfPinCircleFilledIcon className="size-3.5 shrink-0" />
                      <span className="truncate">{past.address}</span>
                    </div>
                    <ChevronRight size={12} className="shrink-0 text-[#9ca3af]" />
                  </div>

                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e2f1ea] px-2 py-0.5 text-[8.5px] font-bold text-[#1f6e4e]">
                      <span aria-hidden className="size-1.5 rounded-full bg-[#1f6e4e]" />
                      <span>Entregado</span>
                    </span>
                    <SfUserCircleFilledIcon className="size-3.5 shrink-0" />
                    <span className="truncate text-[9px] text-[#374151]">
                      {past.courier}
                    </span>
                  </div>

                  <div className="mt-1.5 space-y-1 text-[9px] text-[#6b7280]">
                    <div className="flex items-center gap-1.5">
                      <SfBanknoteIcon className="h-3 w-3.5 shrink-0" />
                      <span>Paga exacto</span>
                    </div>
                    <div className="pt-0.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e6e8ee] px-2 py-0.5 text-[8px] font-medium text-[#374151]">
                        <SfIphoneIcon className="h-2.5 w-2" />
                        <span>Desde tu app</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------------- NOTIFICACIÓN FLOTANTE Y MENÚ INFERIOR CON ANIMACIÓN CONTINUA DE ACOMODO ---------------- */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-25 bg-gradient-to-t from-[#f4f5f8] via-[#f4f5f8]/90 to-transparent px-2.5 pb-4 pt-3">
        {/* Notificación flotante que acompaña suavemente la altura del menú inferior */}
        <div
          className={cn(
            "transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
            bottomCompact ? "mb-1.5" : "mb-1.5",
          )}
        >
          <AnimatePresence>
            {activeToastText && !toastDismissed && !confirmSheetOpen && !rejectSheetOpen ? (
              <motion.div
                key={activeToastText}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="pointer-events-auto flex items-start gap-2 rounded-[18px] bg-white/95 p-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.10)] ring-1 ring-black/[0.06] backdrop-blur-md"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-[#415cd4] text-white">
                  <SfCubeFilledIcon className="size-4" />
                </span>
                <p className="min-w-0 flex-1 text-[9.5px] font-medium leading-snug text-[#111827]">
                  {activeToastText}
                </p>
                <button
                  type="button"
                  aria-label="Cerrar notificación"
                  onClick={() => setToastDismissed(true)}
                  className="rounded-full p-0.5 text-[#6b7280] hover:bg-black/5 hover:text-[#111827]"
                >
                  <X size={12} />
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Contenedor de 2 piezas persistentes que se comprimen y deslizan a su nueva posición (sin acciones de clic) */}
        <div
          className={cn(
            "relative w-full transition-[height] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
            bottomCompact ? "h-[40px]" : "h-[86px]",
          )}
        >
          {/* PIEZA 1: Pastilla de Sucursal activa (arriba a todo lo ancho → se comprime y desliza abajo a la derecha) */}
          <div
            style={{
              left: bottomCompact ? "46px" : "0px",
              bottom: bottomCompact ? "0px" : "48px",
              height: bottomCompact ? "40px" : "38px",
            }}
            className=" absolute right-0 z-20 flex items-center justify-between rounded-full bg-white/95 px-3.5 shadow-[0_4px_14px_rgba(0,0,0,0.09)] ring-1 ring-black/[0.07] backdrop-blur-md transition-[left,bottom,height] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <SfStorefrontIcon className="size-4 shrink-0 text-[#415cd4]" />
              <div className="min-w-0 leading-tight">
                <p
                  className={cn(
                    "overflow-hidden text-[7.5px] text-[#6b7280] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    bottomCompact ? "max-h-0 opacity-0" : "max-h-3 opacity-100",
                  )}
                >
                  Sucursal activa
                </p>
                <p className="truncate text-[10px] font-bold text-[#111827]">
                  {restaurant.theme.brand} {restaurant.branch}
                </p>
              </div>
            </div>
            <ChevronsUpDown size={13} className="shrink-0 text-[#4b5563]" />
          </div>

          {/* PIEZA 2: Menú inferior (barra de 5 pestañas → se comprime hacia la izquierda dejando solo el botón circular de Pedidos) */}
          <div
            style={{
              width: bottomCompact ? "40px" : "100%",
              height: bottomCompact ? "40px" : "42px",
            }}
            className="absolute bottom-0 left-0 z-10 flex items-center overflow-hidden rounded-full bg-white/95 p-1 shadow-[0_6px_18px_rgba(0,0,0,0.10)] ring-1 ring-black/[0.07] backdrop-blur-md transition-[width,height] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
          >
            {/* Tab 1: Inicio */}
            <div
              className={cn(
                "flex flex-col items-center justify-center overflow-hidden text-[#111827] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
                bottomCompact
                  ? "max-w-0 flex-none opacity-0"
                  : "max-w-[60px] flex-1 py-0.5 opacity-100",
              )}
            >
              <SfGridFilledIcon className="size-3.5 shrink-0" />
              <span className="mt-0.5 whitespace-nowrap text-[7.5px] font-medium">
                Inicio
              </span>
            </div>

            {/* Tab 2: Pedidos (queda centrado en el círculo de 40px cuando el menú se comprime a la izquierda) */}
            <div
              className={cn(
                "relative flex flex-col items-center justify-center rounded-full text-[#415cd4] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
                bottomCompact
                  ? "size-8 flex-none bg-transparent"
                  : "h-full flex-1 bg-[#e6e8ee] py-0.5",
              )}
            >
              <SfCubeFilledIcon
                className={cn(
                  "shrink-0 transition-all duration-300",
                  bottomCompact ? "size-[19px]" : "size-4",
                )}
              />
              <span
                className={cn(
                  "overflow-hidden whitespace-nowrap text-[7.5px] font-bold transition-all duration-300",
                  bottomCompact ? "mt-0 max-h-0 opacity-0" : "mt-0.5 max-h-3 opacity-100",
                )}
              >
                Pedidos
              </span>
              {status === "nuevo" ? (
                <span
                  className={cn(
                    "tabular absolute grid size-3.5 place-items-center rounded-full bg-[#e11d48] text-[7.5px] font-bold text-white transition-all duration-300",
                    bottomCompact ? "-right-0.5 -top-0.5" : "right-2 top-0.5",
                  )}
                >
                  1
                </span>
              ) : null}
            </div>

            {/* Tab 3: Menú */}
            <div
              className={cn(
                "flex flex-col items-center justify-center overflow-hidden text-[#111827] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
                bottomCompact
                  ? "max-w-0 flex-none opacity-0"
                  : "max-w-[60px] flex-1 py-0.5 opacity-100",
              )}
            >
              <SfBookFilledIcon className="size-3.5 shrink-0" />
              <span className="mt-0.5 whitespace-nowrap text-[7.5px] font-medium">
                Menú
              </span>
            </div>

            {/* Tab 4: Monitoreo en vivo */}
            <div
              className={cn(
                "flex flex-col items-center justify-center overflow-hidden text-[#111827] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
                bottomCompact
                  ? "max-w-0 flex-none opacity-0"
                  : "max-w-[68px] flex-1 py-0.5 opacity-100",
              )}
            >
              <SfRadioWavesIcon className="size-3.5 shrink-0" />
              <span className="mt-0.5 truncate whitespace-nowrap text-[7px] font-medium">
                Monitoreo
              </span>
            </div>

            {/* Tab 5: Más */}
            <div
              className={cn(
                "flex flex-col items-center justify-center overflow-hidden text-[#111827] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
                bottomCompact
                  ? "max-w-0 flex-none opacity-0"
                  : "max-w-[54px] flex-1 py-0.5 opacity-100",
              )}
            >
              <MoreHorizontal size={14} strokeWidth={2.3} className="shrink-0" />
              <span className="mt-0.5 whitespace-nowrap text-[7.5px] font-medium">
                Más
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------- HOJA DESLIZABLE "CONFIRMAR #261127-..." (IMG_0197 a la mitad → sube conservando esquinas redondeadas y encabezado traslúcido desenfocado como en IMG_0199) ---------------- */}
      <AnimatePresence>
        {confirmSheetOpen && activeOrder ? (
          <motion.div
            key="manager-confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 z-35 overflow-hidden bg-black/22"
          >
            {/* Área superior semioscurecida (al tocarla cierra la hoja) */}
            <div
              onClick={() => setConfirmSheetOpen(false)}
              className="absolute inset-0"
            />

            {/* Hoja redondeada que siempre conserva su rounded-t-[26px] (tanto a la mitad como arriba) */}
            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "absolute inset-x-0 bottom-0 z-20 flex flex-col overflow-hidden rounded-t-[26px] bg-[#f4f5f8] shadow-[0_-10px_30px_rgba(0,0,0,0.18)] ring-1 ring-black/[0.08] transition-[top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                confirmSheetExpanded ? "top-[38px]" : "top-[236px]",
              )}
            >
              {/* Encabezado fijo semitransparente con desenfoque (el contenido pasa por detrás como en IMG_0199.PNG) */}
              <div
                style={{
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
                className="pointer-events-auto absolute inset-x-0 top-0 z-20 rounded-t-[26px] border-b border-black/[0.05] bg-[#f4f5f8]/65 px-3 pb-2 pt-2"
              >
                <div className="flex justify-center">
                  <div aria-hidden className="h-1 w-9 rounded-full bg-black/25" />
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label="Cerrar"
                    onClick={() => setConfirmSheetOpen(false)}
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-white/95 text-[#111827] shadow-2xs ring-1 ring-black/[0.07]"
                  >
                    <X size={15} strokeWidth={2.2} />
                  </button>

                  <p className="truncate text-[11.5px] font-bold text-[#111827]">
                    Confirmar #{activeOrder.id.slice(0, 7)}...
                  </p>

                  <div className="relative shrink-0">
                    <NextStepPill direction="up" />
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmSheetOpen(false);
                        onAdvance();
                      }}
                      className="rounded-full bg-white/95 px-3 py-1.5 text-[10.5px] font-bold text-[#111827] shadow-2xs ring-1 ring-black/[0.08] transition-transform active:scale-95"
                    >
                      Confirmar
                    </button>
                  </div>
                </div>
              </div>

              {/* Cuerpo scrollable de la hoja (pasa por detrás del encabezado traslúcido desenfocado) */}
              <div
                onPointerDown={startDragScroll}
                onClickCapture={preventClickAfterDrag}
                onScroll={(e) => {
                  const top = e.currentTarget.scrollTop;
                  if (top > 4 && !confirmSheetExpanded) {
                    setConfirmSheetExpanded(true);
                  } else if (top <= 0 && confirmSheetExpanded) {
                    setConfirmSheetExpanded(false);
                  }
                }}
                className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3 pb-8 pt-[64px] active:cursor-grabbing"
              >
                <h5 className="text-[11.5px] font-bold text-[#111827]">
                  Tiempo de preparación
                </h5>

                <div className="mt-2 rounded-[18px] bg-white p-2.5 shadow-2xs ring-1 ring-black/[0.04]">
                  <div className="flex flex-wrap gap-1.5">
                    {PREP_TIMES.map((time) => {
                      const isSelected = selectedPrepTime === time;
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSelectedPrepTime(time)}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-[9.5px] transition-all",
                            isSelected
                              ? "bg-[#e9ecf8] font-bold text-[#415cd4]"
                              : "bg-[#e6e8ee]/80 font-medium text-[#374151]",
                          )}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>

                  {selectedPrepTime === "Otro" ? (
                    <div className="mt-2 flex w-[135px] items-center justify-between rounded-[13px] border border-slate-200 bg-white px-3 py-1.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={customPrepMinutes}
                        onChange={(e) =>
                          setCustomPrepMinutes(e.target.value.replace(/[^0-9]/g, ""))
                        }
                        placeholder="45"
                        className="w-full bg-transparent text-[10.5px] font-medium text-[#111827] focus:outline-none"
                      />
                      <span className="ml-1.5 text-[9.5px] text-[#6b7280]">minutos</span>
                    </div>
                  ) : null}
                </div>

                <p className="mt-1.5 text-[9px] text-[#374151]">
                  En cuánto estará listo para que lo recojan.
                </p>

                {/* Comanda · 2 productos */}
                <h5 className="mt-3.5 text-[11.5px] font-bold text-[#111827]">
                  Comanda · {activeOrder.items.length} productos
                </h5>

                <div className="mt-2 rounded-[18px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
                  <div className="divide-y divide-slate-100">
                    {activeOrder.items.map((item) => {
                      const prod = resolveProduct(item.id);
                      return (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-2 py-2 first:pt-0"
                        >
                          <div className="flex min-w-0 items-start gap-2">
                            <div
                              className="relative size-8 shrink-0 overflow-hidden rounded-[8px]"
                              style={{ backgroundColor: prod.photoColor }}
                            >
                              <ProductThumb
                                src={prod.image}
                                alt={prod.name}
                                className="size-full rounded-[8px]"
                                sizes="40px"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[10.5px] font-bold text-[#111827]">
                                {item.qty} × {item.name}
                              </p>
                              <p className="text-[8.5px] text-[#6b7280]">
                                Precio base {formatMXN(item.price)}.00
                              </p>
                              <p className="text-[8.5px] text-[#6b7280]">
                                Tamaño: Chica
                              </p>
                            </div>
                          </div>
                          <span className="tabular shrink-0 text-[10px] font-medium text-[#111827]">
                            {formatMXN(item.price * item.qty)}.00
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-2 divide-y divide-slate-100 border-t border-slate-100 text-[10px]">
                    <div className="flex justify-between py-1.5">
                      <span className="text-[#111827]">Productos</span>
                      <span className="tabular text-[#111827]">
                        {formatMXN(productsSubtotal)}.00
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-[#111827]">Envío</span>
                      <span className="tabular text-[#111827]">
                        {formatMXN(shippingCost)}.00
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 font-bold text-[#111827]">
                      <span>Total</span>
                      <span className="tabular">{formatMXN(totalWithShipping)}.00</span>
                    </div>
                    <div className="flex items-center gap-2 pt-2 text-[#111827]">
                      <SfBanknoteIcon className="h-3.5 w-4 shrink-0" />
                      <span>Paga exacto</span>
                    </div>
                  </div>
                </div>

                {/* ¿Quién lo reparte? (IMG_0199.PNG) */}
                <h5 className="mt-3.5 text-[11.5px] font-bold text-[#111827]">
                  ¿Quién lo reparte?
                </h5>

                <div className="mt-2 space-y-1.5 px-1">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-[#111827]">
                    <UserCheck size={13} className="shrink-0 text-[#111827]" />
                    <span>Asignar a repartidor</span>
                  </div>
                  <div className="flex items-start gap-2 text-[9px] leading-snug text-[#6b7280]">
                    <Info size={12} className="mt-0.5 shrink-0 text-[#6b7280]" />
                    <p>
                      Esta sucursal no permite el reparto por fuera: el pedido lo lleva un
                      repartidor propio. Se cambia en «Reglas de pedidos y pagos».
                    </p>
                  </div>
                  <p className="pt-1 text-[9px] text-[#111827]">
                    Pasa a la cocina. Elige en cuánto estará listo.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- HOJA DESLIZABLE "RECHAZAR EL PEDIDO #261127-..." (CAPTURAS 12.06.47 y 12.07.45) ---------------- */}
      <AnimatePresence>
        {rejectSheetOpen && activeOrder ? (
          <motion.div
            key="manager-reject-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 z-35 overflow-hidden bg-black/22"
          >
            <div
              onClick={() => setRejectSheetOpen(false)}
              className="absolute inset-0"
            />

            <motion.div
              initial={{ y: 60 }}
              animate={{ y: 0 }}
              exit={{ y: 60 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 bottom-0 top-[38px] z-20 flex flex-col overflow-hidden rounded-t-[26px] bg-[#f4f5f8] shadow-[0_-10px_30px_rgba(0,0,0,0.18)] ring-1 ring-black/[0.08]"
            >
              {/* Encabezado de la hoja de rechazo: [X] Rechazar el pedido #261127-... [✓] (+ ● Cambios sin guardar en 12.07.45) */}
              <div
                style={{
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
                className="pointer-events-auto shrink-0 rounded-t-[26px] border-b border-black/[0.05] bg-[#f4f5f8]/75 px-3 pb-2.5 pt-2"
              >
                <div className="flex justify-center">
                  <div aria-hidden className="h-1 w-9 rounded-full bg-black/25" />
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label="Cerrar"
                    onClick={() => setRejectSheetOpen(false)}
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-[#111827] shadow-2xs ring-1 ring-black/[0.07]"
                  >
                    <X size={15} strokeWidth={2.2} />
                  </button>

                  <p className="truncate text-[11px] font-bold text-[#111827]">
                    Rechazar el pedido #{activeOrder.id.slice(0, 6)}...
                  </p>

                  <button
                    type="button"
                    disabled={!selectedRejectReason}
                    aria-label="Confirmar rechazo"
                    onClick={() => {
                      if (!selectedRejectReason) return;
                      const finalReason =
                        selectedRejectReason === "Otro motivo"
                          ? customRejectText.trim() || "Se nos acabó la milanesa"
                          : selectedRejectReason;
                      setRejectSheetOpen(false);
                      sim.reject(finalReason);
                    }}
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full transition-all",
                      selectedRejectReason
                        ? "bg-[#415cd4] text-white shadow-xs active:scale-95"
                        : "cursor-not-allowed bg-[#c7c9d1] text-white/95",
                    )}
                  >
                    <Check size={15} strokeWidth={2.4} />
                  </button>
                </div>

                {selectedRejectReason ? (
                  <div className="mt-1.5 flex items-center justify-end gap-1.5 pr-1">
                    <span aria-hidden className="size-2 rounded-full bg-[#e67e22]" />
                    <span className="text-[9px] text-[#6b7280]">Cambios sin guardar</span>
                  </div>
                ) : null}
              </div>

              {/* Cuerpo de la hoja de rechazo */}
              <div
                onPointerDown={startDragScroll}
                onClickCapture={preventClickAfterDrag}
                className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3 pb-8 pt-3 active:cursor-grabbing"
              >
                <div className="flex items-center gap-2.5 rounded-[18px] bg-white p-3 shadow-2xs ring-1 ring-black/[0.04]">
                  <Info size={15} className="shrink-0 text-[#4b5563]" />
                  <p className="text-[9.5px] leading-snug text-[#4b5563]">
                    El cliente lee el motivo. Si pagó con tarjeta, se le devuelve el dinero
                    automáticamente.
                  </p>
                </div>

                <h5 className="mt-4 text-[11.5px] font-bold text-[#111827]">
                  ¿Por qué lo rechazas?
                </h5>

                <div className="mt-2 divide-y divide-slate-100 rounded-[18px] bg-white px-3 shadow-2xs ring-1 ring-black/[0.04]">
                  {REJECT_REASONS.map((reason) => {
                    const isSelected = selectedRejectReason === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setSelectedRejectReason(reason)}
                        className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-[10.5px] text-[#111827]"
                      >
                        <span className="leading-snug">{reason}</span>
                        {isSelected ? (
                          <Check size={14} strokeWidth={2.4} className="shrink-0 text-[#415cd4]" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {selectedRejectReason === "Otro motivo" ? (
                  <div className="mt-2.5 rounded-[16px] bg-white p-2.5 shadow-2xs ring-1 ring-black/[0.04]">
                    <p className="text-[9px] font-semibold text-[#111827]">
                      Cuéntale al cliente qué pasó{" "}
                      <span className="text-rose-600">*</span>
                    </p>
                    <input
                      type="text"
                      value={customRejectText}
                      onChange={(e) => setCustomRejectText(e.target.value)}
                      placeholder="Se nos acabó la milanesa"
                      className="mt-1 w-full bg-transparent text-[10px] text-[#111827] placeholder:text-[#9ca3af] focus:outline-none"
                    />
                  </div>
                ) : null}

                <p className="mt-1.5 px-1 text-[9px] text-[#111827]">
                  Tu cliente lee el motivo tal cual.
                </p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
