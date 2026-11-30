"use client";

import {
  Banknote,
  Bike,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Home,
  KeyRound,
  LifeBuoy,
  MapPin,
  MessageCircle,
  Phone,
  Star,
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
import { SmartImage } from "@/components/ui/SmartImage";
import { STATUS_FLOW, type Order } from "@/data/orders";
import { restaurant, type AppTheme } from "@/data/sectors";
import { useOrderSim } from "@/lib/order-sim";
import { cn, formatMXN } from "@/lib/utils";
import { NextStepPill, ProductThumb, StatusBar, themeVars } from "./shared";

const IOS_FONT_STYLE: CSSProperties = {
  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", var(--font-figtree), sans-serif',
  letterSpacing: "-0.015em",
};

const PROGRESS_STEPS = [
  { id: "nuevo", label: "Recibido", shortLabel: "Recibido" },
  { id: "preparando", label: "Preparando", shortLabel: "Preparando" },
  { id: "en_camino", label: "En camino", shortLabel: "En camino" },
  { id: "llegando", label: "Llegando", shortLabel: "Llegando" },
  { id: "entregado", label: "Entregado", shortLabel: "Entregado" },
] as const;

export function mapProgress(status: Order["status"]): number {
  if (status === "entregado") return 1;
  if (status === "llegando") return 0.92;
  if (status === "en_camino") return 0.62;
  return 0;
}

/**
 * Mapa vectorial único de la ciudad (sistema de coordenadas 0..520 × 0..460).
 * Al usar exactamente el mismo plano urbano con distintos `viewBox` (zoom tienda,
 * vista amplia de ruta y zoom casa), los acercamientos se perciben como el mismo lugar.
 *
 * Coordenadas clave del mundo:
 * - Establecimiento (Store): (390, 170)
 * - Puente / mitad de ruta (Bike en camino): (284, 234)
 * - Glorieta residencial: (198, 286)
 * - Casa del cliente (Home): (170, 300)
 */
function UnifiedCityMapSvg({
  viewBox,
  showRoute = false,
  routeColor = "#d96b43",
}: {
  viewBox: string;
  showRoute?: boolean;
  routeColor?: string;
}) {
  return (
    <svg viewBox={viewBox} className="h-full w-full" fill="none">
      {/* Fondo base de manzanas urbanas */}
      <rect x="0" y="0" width="520" height="460" fill="#e6ebf2" />

      {/* Parques y áreas verdes (visibles tanto de lejos como en los acercamientos) */}
      {/* Parque comercial junto al establecimiento */}
      <rect x="400" y="178" width="64" height="48" rx="8" fill="#d7ebdf" />
      <circle cx="416" cy="196" r="6" fill="#bedcc9" />
      <circle cx="434" cy="208" r="7.5" fill="#bedcc9" />
      <circle cx="448" cy="192" r="5.5" fill="#bedcc9" />
      <rect x="330" y="108" width="48" height="36" rx="7" fill="#dceee3" />
      <circle cx="348" cy="126" r="5.5" fill="#c2decb" />
      <circle cx="364" cy="122" r="4.5" fill="#c2decb" />

      {/* Parque vecinal junto a la casa del cliente */}
      <rect x="114" y="242" width="52" height="38" rx="8" fill="#d7ebdf" />
      <circle cx="130" cy="258" r="6" fill="#bedcc9" />
      <circle cx="148" cy="264" r="7" fill="#bedcc9" />
      <path d="M90 342 Q145 334 184 368 L235 420 L90 420 Z" fill="#dceee3" />

      {/* Parque ribereño central */}
      <path d="M258 120 Q282 118 292 162 L272 208 Q252 172 258 120 Z" fill="#dceee3" />

      {/* Huellas sutiles de edificaciones y lotes en ambas zonas */}
      <g fill="#dae1ec">
        {/* Zona del establecimiento */}
        <rect x="342" y="152" width="34" height="24" rx="3.5" />
        <rect x="398" y="128" width="42" height="28" rx="3.5" />
        <rect x="340" y="192" width="38" height="28" rx="3.5" />
        <rect x="452" y="128" width="36" height="30" rx="3.5" />
        {/* Zona intermedia */}
        <rect x="222" y="176" width="34" height="24" rx="3.5" />
        <rect x="308" y="248" width="38" height="26" rx="3.5" />
        <rect x="234" y="302" width="36" height="26" rx="3.5" />
        {/* Zona residencial de la casa */}
        <rect x="134" y="294" width="26" height="22" rx="3" />
        <rect x="152" y="312" width="28" height="20" rx="3" />
        <rect x="210" y="298" width="30" height="22" rx="3" />
        <rect x="208" y="248" width="32" height="24" rx="3" />
        <rect x="122" y="322" width="24" height="18" rx="3" />
      </g>

      {/* Río que cruza la ciudad entre la zona del restaurante y la zona de la casa */}
      <path
        d="M276 -10 C292 85 304 165 284 234 C266 298 286 368 296 470"
        stroke="#cbe7f2"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M276 -10 C292 85 304 165 284 234 C266 298 286 368 296 470"
        stroke="#9ed5e7"
        strokeWidth="7.5"
        strokeLinecap="round"
      />

      {/* Retícula continua de calles locales (bordes + interior blanco) */}
      <g stroke="#d2dbe7" strokeWidth="6.2" strokeLinecap="round">
        {/* Verticales */}
        <path d="M126 60 L126 420" />
        <path d="M170 60 L170 420" />
        <path d="M222 60 L222 420" />
        <path d="M332 60 L332 420" />
        <path d="M390 60 L390 420" />
        <path d="M448 60 L448 420" />
        {/* Horizontales */}
        <path d="M70 118 L490 118" />
        <path d="M70 170 L490 170" />
        <path d="M70 226 L490 226" />
        <path d="M70 286 L490 286" />
        <path d="M70 340 L490 340" />
      </g>
      <g stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round">
        {/* Verticales */}
        <path d="M126 60 L126 420" />
        <path d="M170 60 L170 420" />
        <path d="M222 60 L222 420" />
        <path d="M332 60 L332 420" />
        <path d="M390 60 L390 420" />
        <path d="M448 60 L448 420" />
        {/* Horizontales */}
        <path d="M70 118 L490 118" />
        <path d="M70 170 L490 170" />
        <path d="M70 226 L490 226" />
        <path d="M70 286 L490 286" />
        <path d="M70 340 L490 340" />
      </g>

      {/* Avenida diagonal principal que conecta ambas zonas + avenida transversal */}
      <path d="M72 361 L492 109" stroke="#bdcad9" strokeWidth="12.5" strokeLinecap="round" />
      <path d="M390 50 L390 420" stroke="#c5d1df" strokeWidth="9.5" strokeLinecap="round" />
      <path d="M72 361 L492 109" stroke="#ffffff" strokeWidth="9.2" strokeLinecap="round" />
      <path d="M390 50 L390 420" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />

      {/* Glorieta residencial característica cerca de la casa del cliente (198, 286) */}
      <circle cx="198" cy="286" r="12.5" fill="#ffffff" stroke="#c5d1df" strokeWidth="1.2" />
      <circle cx="198" cy="286" r="5" fill="#c3dfd0" />

      {/* Camellón verde sobre la avenida diagonal */}
      <path
        d="M86 352.6 L184 294 M212 277.5 L376 178.5 M404 161.6 L482 115"
        stroke="#c6e1d2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Línea de ruta del pedido sobre las mismas avenidas */}
      {showRoute ? (
        <path
          d="M390 170 L284 234 L198 286 L170 300"
          stroke={routeColor}
          strokeWidth="3.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
}

type TrackingScreenProps = {
  theme: AppTheme;
  order: Order;
  /** Permite reiniciar el recorrido cuando el pedido terminó. */
  onNewOrder?: () => void;
};

/**
 * App del cliente en la Sección 3 ("¿Cómo funciona?"):
 * Recorrido de seguimiento en vivo desde "Pedido recibido" hasta "¡Tu pedido llegó!"
 * fiel a las capturas reales (9.45.34 a.m. → 10.00.38 a.m.).
 */
export function TrackingScreen({ theme, order, onNewOrder }: TrackingScreenProps) {
  const { kitchenReady, rejectReason } = useOrderSim();
  const [chatOpen, setChatOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [hasOpenedReceipt, setHasOpenedReceipt] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>("");
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);
  const [sharedCopied, setSharedCopied] = useState<boolean>(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const receiptScrollRef = useRef<HTMLDivElement | null>(null);

  const status = order.status;
  const rejected = status === "rechazado";
  const delivered = status === "entregado";
  const position = Math.max(0, STATUS_FLOW.indexOf(status));

  // Al cambiar de etapa desde la barra superior o desde otro dispositivo, ajustamos scroll suavemente
  useEffect(() => {
    setChatOpen(false);
    setReceiptOpen(false);
    setHasOpenedReceipt(false);
    setRating(0);
    setReviewText("");
    setReviewSubmitted(false);
    setSharedCopied(false);
    if (status === "entregado") {
      const timer = setTimeout(() => {
        scrollContainerRef.current?.scrollTo({ top: 44, behavior: "smooth" });
      }, 220);
      return () => clearTimeout(timer);
    }
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [status]);

  // Soporte para arrastrar con el mouse (drag-to-scroll) igual que en la Sección 2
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
    if (target.closest("button, textarea, input")) return;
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

  const productsSubtotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingCost = 25;
  const totalWithShipping = productsSubtotal + shippingCost;

  const resolveProduct = (id: string) =>
    restaurant.products.find((p) => p.id === id) ?? restaurant.products[0];

  // Bloque reutilizable: Código de entrega (2 3 4 3)
  const deliveryCodeCard = (
    <div className="mt-3.5 rounded-[18px] bg-[#e6e8ee]/85 p-3">
      <div className="flex items-center gap-1.5">
        <KeyRound
          size={13}
          strokeWidth={2.2}
          style={{ color: theme.primary }}
          className="shrink-0"
        />
        <span className="text-[11px] font-bold text-[#111827]">
          Código de entrega
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        {["2", "3", "4", "3"].map((digit, idx) => (
          <span
            key={idx}
            className="tabular grid h-9 w-11 place-items-center rounded-[13px] bg-white text-[15px] font-extrabold text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.08]"
          >
            {digit}
          </span>
        ))}
      </div>

      <p className="mt-2.5 text-[10px] leading-snug text-[#111827]/85">
        Dile este código a tu repartidor cuando recibas tu pedido.
      </p>
    </div>
  );

  // Bloque reutilizable: Barra de 5 etapas (Recibido · Preparando · En camino · Llegando · Entregado)
  const fiveStageProgressBar = (
    <div className="mt-3.5 grid grid-cols-5 gap-1.5">
      {PROGRESS_STEPS.map((step, index) => {
        const lit = !rejected && index <= position;
        const activeLabel = !rejected && index === position;
        // En la etapa 1 ("Recibido"), truncamos "Preparan..." como en la captura 9.45.34
        // Y cuando en la etapa 2 ya se marcó listo en cocina, la 2.ª barra dice "Listo" (9.49.44)
        const displayLabel =
          index === 1 && position === 0
            ? "Preparan..."
            : index === 1 && status === "preparando" && kitchenReady
              ? "Listo"
              : step.shortLabel;
        return (
          <div key={step.id} className="min-w-0">
            <div
              style={lit ? { backgroundColor: theme.primary } : undefined}
              className={cn(
                "h-1 rounded-full transition-colors duration-300",
                !lit && "bg-black/[0.12]",
              )}
            />
            <p
              style={activeLabel ? { color: theme.primary } : undefined}
              className={cn(
                "mt-1 truncate text-[8.5px]",
                activeLabel ? "font-bold" : "font-normal text-[#6b7280]",
              )}
            >
              {displayLabel}
            </p>
          </div>
        );
      })}
    </div>
  );

  // Bloque reutilizable: Tarjeta del repartidor (Sebastián Hernández) en En camino y Llegando
  const courierCard = (
    <div className="mt-3.5 rounded-[18px] bg-[#e6e8ee]/85 p-3">
      <div className="flex items-center gap-2.5">
        <span
          style={{ color: theme.primary }}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-white shadow-2xs"
        >
          <Bike size={17} strokeWidth={2.1} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-bold text-[#111827]">
            {order.courier}
          </p>
          <p className="truncate text-[9.5px] text-[#6b7280]">
            Tu repartidor
          </p>
        </div>

        <span
          aria-hidden
          style={{ color: theme.primary }}
          className="grid size-8 shrink-0 place-items-center rounded-full bg-white/75"
        >
          <Phone size={13} strokeWidth={2.2} />
        </span>

        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          aria-pressed={chatOpen}
          aria-label="Abrir mensaje con el repartidor"
          style={{ backgroundColor: theme.primary }}
          className="grid size-8 shrink-0 place-items-center rounded-full text-white shadow-2xs transition-transform active:scale-95"
        >
          <MessageCircle size={13} strokeWidth={2.3} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {chatOpen ? (
          <motion.div
            key="courier-chat-bubble"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 rounded-[13px] bg-white px-3 py-2 text-[9.5px] leading-snug text-[#111827] shadow-2xs ring-1 ring-black/[0.05]">
              <p className="font-semibold" style={{ color: theme.primary }}>
                {order.courier}:
              </p>
              <p className="mt-0.5 text-[#374151]">
                {status === "llegando"
                  ? "«¡Hola! Ya estoy afuera de tu domicilio con tu pedido de Brasa Norte.»"
                  : "«¡Hola! Ya llevo tu pedido de Brasa Norte en camino, llego en un minuto.»"}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden bg-[#eef1f5] text-[#111827] select-none"
      style={{ ...themeVars(theme), ...IOS_FONT_STYLE }}
    >
      {/* Mapa urbano superior de fondo: mismo plano de ciudad con 3 encuadres estáticos */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[270px] overflow-hidden bg-[#e6ebf2]"
      >
        {status === "nuevo" || status === "preparando" || rejected ? (
          /* ================ MAPA 1: ZOOM CERCANO CON EL ESTABLECIMIENTO CENTRADO ================ */
          <div className="relative h-full w-full">
            <UnifiedCityMapSvg viewBox="324.5 101 131 135" />

            {/* Pin del establecimiento exactamente centrado en el área visible del mapa */}
            <div className="absolute left-1/2 top-[138px] -translate-x-1/2 -translate-y-1/2">
              <div className="grid size-9 place-items-center rounded-[12px] bg-[#121826] text-white shadow-[0_5px_14px_rgba(0,0,0,0.28)] ring-2 ring-white">
                <Store size={16} strokeWidth={2.1} />
              </div>
            </div>
          </div>
        ) : status === "en_camino" ? (
          /* ================ MAPA 2: VISTA LEJANA DEL MISMO MAPA (TIENDA + RUTA + CASA) ================ */
          <div className="relative h-full w-full">
            <UnifiedCityMapSvg
              viewBox="109.7 55.6 340.6 351"
              showRoute
              routeColor={theme.primary}
            />

            {/* Establecimiento en (390, 170) → (215.6px, 88px) */}
            <div className="absolute left-[216px] top-[88px] -translate-x-1/2 -translate-y-1/2">
              <div className="grid size-7 place-items-center rounded-[9px] bg-[#121826] text-white shadow-[0_4px_10px_rgba(0,0,0,0.24)] ring-2 ring-white">
                <Store size={13} strokeWidth={2.1} />
              </div>
            </div>

            {/* Casa del cliente en (170, 300) → (46.4px, 188px) */}
            <div
              style={{ borderColor: theme.primary, color: theme.primary }}
              className="absolute left-[46px] top-[188px] grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[2.5px] bg-white shadow-md"
            >
              <Home size={11} strokeWidth={2.4} />
            </div>

            {/* Repartidor cruzando el puente a mitad de camino en (284, 234) → (134px, 137px) */}
            <div
              style={{ backgroundColor: theme.primary }}
              className="absolute left-[134px] top-[137px] grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-[0_4px_10px_rgba(0,0,0,0.28)] ring-2 ring-white"
            >
              <Bike size={14} strokeWidth={2.3} />
            </div>
          </div>
        ) : (
          /* ================ MAPA 3: ZOOM CERCANO A LA CASA SOBRE EL MISMO MAPA ================ */
          <div className="relative h-full w-full">
            <UnifiedCityMapSvg
              viewBox="111.5 227 131 135"
              showRoute={!delivered}
              routeColor={theme.primary}
            />

            {!delivered ? (
              <>
                {/* Casa del cliente en (170, 300) → (117px, 146px) */}
                <div
                  style={{ borderColor: theme.primary, color: theme.primary }}
                  className="absolute left-[117px] top-[146px] grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[2.5px] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.20)]"
                >
                  <Home size={14} strokeWidth={2.4} />
                </div>

                {/* Repartidor llegando frente al domicilio desde la glorieta en (186, 291) → (149px, 128px) */}
                <div
                  style={{ backgroundColor: theme.primary }}
                  className="absolute left-[149px] top-[128px] grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-[0_4px_10px_rgba(0,0,0,0.28)] ring-2 ring-white"
                >
                  <Bike size={14} strokeWidth={2.3} />
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>

      {/* StatusBar fija arriba */}
      <StatusBar className="pointer-events-none absolute inset-x-0 top-0 z-30 text-[#111827]" />

      {/* Contenedor con scroll que inicia exactamente en mt-[38px] */}
      <div
        ref={scrollContainerRef}
        onPointerDown={startDragScroll}
        onClickCapture={preventClickAfterDrag}
        className="no-scrollbar relative z-20 mt-[38px] min-h-0 flex-1 cursor-grab overflow-y-auto active:cursor-grabbing"
      >
        {delivered ? (
          /* En "Entregado" (10.00.38 a.m.) la tarjeta blanca ya está arriba dejando solo una franja del mapa */
          <div className="h-[14px]" />
        ) : (
          /* Espacio del mapa (172px): la barra interior es sticky hasta que la tarjeta blanca llega y la empuja hacia arriba */
          <div className="relative z-10 h-[172px]">
            <div className="sticky top-0 flex items-center justify-between gap-1.5 px-3 pb-2 pt-0.5">
              <button
                type="button"
                aria-label="Reiniciar recorrido"
                onClick={() => onNewOrder?.()}
                className="grid size-8 shrink-0 place-items-center rounded-full bg-white/92 text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.10)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
              >
                <ChevronLeft size={16} strokeWidth={2.3} />
              </button>

              <span className="truncate rounded-full bg-white/92 px-3 py-1.5 text-[9.5px] font-semibold text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05]">
                Pedido {order.id}
              </span>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/92 px-2.5 py-1.5 text-[10px] font-bold text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05]">
                <LifeBuoy size={12} strokeWidth={2.2} />
                <span>Ayuda</span>
              </span>
            </div>
          </div>
        )}

        {/* Tarjeta inferior deslizable */}
        <div className="relative z-20 min-h-full rounded-t-[24px] bg-[#f4f5f8] px-3.5 pb-7 shadow-[0_-6px_24px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05]">
          {/* Barrita superior horizontal sola (sin fondo detrás) que queda posada abajo del borde superior cuando subes la pestaña */}
          <div className="pointer-events-none sticky top-0 z-30 flex justify-center pb-1.5 pt-2.5">
            <div aria-hidden className="h-1 w-9 rounded-full bg-black/25" />
          </div>

          {delivered ? (
            /* ---------------- ETAPA 5: "¡TU PEDIDO LLEGÓ!" (CAPTURA 10.00.38 a.m.) ---------------- */
            <div>
              <div className="flex flex-col items-center pt-2 text-center">
                <div
                  style={{
                    backgroundColor: `${theme.primary}1c`,
                    color: theme.primary,
                  }}
                  className="grid size-[58px] place-items-center rounded-full"
                >
                  <Check size={26} strokeWidth={2.2} />
                </div>

                <h4 className="mt-3.5 text-[17px] font-extrabold tracking-tight text-[#111827]">
                  ¡Tu pedido llegó!
                </h4>

                <p className="mt-1 px-2 text-[10.5px] leading-snug text-[#6b7280]">
                  Que lo disfrutes. Gracias por tu pedido en {restaurant.theme.brand}{" "}
                  {restaurant.branch}.
                </p>
              </div>

              {/* Recuadro gris con resumen de productos y total (como en 10.00.38) */}
              <div className="mt-4 rounded-[18px] bg-[#e6e8ee]/85 p-3.5">
                <div className="space-y-2.5">
                  {order.items.map((item) => {
                    const prod = resolveProduct(item.id);
                    return (
                      <div key={item.id} className="flex items-center gap-2.5">
                        <div
                          className="relative size-8 shrink-0 overflow-hidden rounded-[9px]"
                          style={{ backgroundColor: prod.photoColor }}
                        >
                          <ProductThumb
                            src={prod.image}
                            alt={prod.name}
                            className="size-full rounded-[9px]"
                            sizes="40px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10.5px] font-medium text-[#111827]">
                            {item.qty} × {item.name}
                          </p>
                          <p className="truncate text-[9px] text-[#6b7280]">
                            Chica
                          </p>
                        </div>
                        <span className="tabular shrink-0 text-[10.5px] font-semibold text-[#111827]">
                          {formatMXN(item.price * item.qty)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-1.5 border-t border-black/[0.08] pt-2.5 text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Productos</span>
                    <span className="tabular font-semibold text-[#111827]">
                      {formatMXN(productsSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Envío</span>
                    <span className="tabular font-semibold text-[#111827]">
                      {formatMXN(shippingCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-0.5 text-[12px] font-bold">
                    <span className="text-[#111827]">Total</span>
                    <span className="tabular" style={{ color: theme.primary }}>
                      {formatMXN(totalWithShipping)}
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-[9px] text-[#6b7280]">
                  Pagaste en efectivo al recibir · Pedido {order.id}
                </p>
              </div>

              {/* Botones inferiores: Ver el recibo + Volver al inicio (10) */}
              <div className="mt-4 space-y-2">
                <div className="relative">
                  {!receiptOpen && !hasOpenedReceipt ? (
                    <NextStepPill direction="down" />
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setHasOpenedReceipt(true);
                      setReceiptOpen(true);
                      requestAnimationFrame(() => {
                        receiptScrollRef.current?.scrollTo({ top: 0 });
                      });
                    }}
                    style={{ backgroundColor: theme.primary }}
                    className="flex h-10 w-full items-center justify-center rounded-[14px] text-[11.5px] font-semibold text-white shadow-xs transition-transform active:scale-[0.98]"
                  >
                    Ver el recibo
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onNewOrder?.()}
                  style={{
                    backgroundColor: `${theme.primary}18`,
                    color: theme.primary,
                  }}
                  className="flex h-10 w-full items-center justify-center rounded-[14px] text-[11.5px] font-semibold transition-transform active:scale-[0.98]"
                >
                  Volver al inicio (10)
                </button>
              </div>
            </div>
          ) : (
            /* ---------------- ETAPAS 1 A 4 + RECHAZADO (CAPTURA 11.05.13 a.m.) ---------------- */
            <div>
              {/* Encabezado: Estado del pedido / Entrega estimada / Pedido finalizado */}
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-medium text-[#6b7280]">
                  {rejected
                    ? "Pedido finalizado"
                    : position >= 2
                      ? "Entrega estimada"
                      : "Estado del pedido"}
                </span>

                {rejected ? (
                  <span className="inline-flex items-center rounded-full bg-[#f5e1e3] px-2.5 py-0.5 text-[9.5px] font-semibold text-[#b42318]">
                    Rechazado
                  </span>
                ) : (
                  <span
                    style={{ color: theme.primary }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.05] px-2.5 py-0.5 text-[9.5px] font-semibold"
                  >
                    <span
                      aria-hidden
                      style={{ backgroundColor: theme.primary }}
                      className="size-1.5 rounded-full"
                    />
                    <span>En vivo</span>
                  </span>
                )}
              </div>

              {/* Estado Rechazado fiel a la captura 11.05.13 a.m..png */}
              {rejected ? (
                <>
                  <h4 className="mt-1 text-[16.5px] font-extrabold leading-tight tracking-tight text-[#111827]">
                    No pudimos tomar tu pedido
                  </h4>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#6b7280]">
                    {restaurant.theme.brand} {restaurant.branch} no pudo tomar tu pedido esta vez
                  </p>

                  <div className="mt-3.5 flex items-center gap-2.5 rounded-[18px] bg-[#efe1e4] p-3">
                    <span
                      aria-hidden
                      className="grid size-4 shrink-0 place-items-center rounded-full bg-[#b42318] text-[9.5px] font-bold text-white"
                    >
                      i
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10.5px] font-bold leading-snug text-[#b42318]">
                        El establecimiento no pudo tomar tu pedido
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#4b5563]">
                        {rejectReason}
                      </p>
                    </div>
                  </div>
                </>
              ) : null}

              {/* Título y subtítulos dinámicos por etapa */}
              {status === "nuevo" ? (
                <>
                  <h4 className="mt-1 text-[17px] font-extrabold leading-tight tracking-tight text-[#111827]">
                    Pedido recibido
                  </h4>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#6b7280]">
                    {restaurant.theme.brand} {restaurant.branch} está revisando tu pedido y lo
                    confirmará en un momento
                  </p>
                  {fiveStageProgressBar}
                  {deliveryCodeCard}
                </>
              ) : null}

              {status === "preparando" && !kitchenReady ? (
                <>
                  <h4 className="mt-1 text-[16.5px] font-extrabold leading-tight tracking-tight text-[#111827]">
                    Estamos preparando tu pedido
                  </h4>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#6b7280]">
                    En cuanto esté listo sale a tu dirección
                  </p>
                  <p className="mt-1.5 text-[10.5px] font-bold text-[#111827]">
                    Llega aprox. a las 10:08 a.m.
                  </p>
                  {fiveStageProgressBar}
                  {deliveryCodeCard}
                </>
              ) : null}

              {status === "preparando" && kitchenReady ? (
                <>
                  <h4 className="mt-1 text-[17px] font-extrabold leading-tight tracking-tight text-[#111827]">
                    Tu pedido está listo
                  </h4>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#6b7280]">
                    {order.courier} está por recogerlo
                  </p>
                  <p className="mt-1.5 text-[10.5px] font-bold text-[#111827]">
                    Llega aprox. a las 9:55 a.m.
                  </p>
                  {fiveStageProgressBar}
                  {courierCard}
                  {deliveryCodeCard}
                </>
              ) : null}

              {status === "en_camino" ? (
                <>
                  <h4 className="mt-1 text-[17px] font-extrabold leading-tight tracking-tight text-[#111827]">
                    Llega en ~5 min
                  </h4>
                  <p className="mt-1 text-[11px] font-bold text-[#111827]">
                    Tu pedido va en camino
                  </p>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#6b7280]">
                    {order.courier} ya va hacia tu dirección · a 750 m de tu dirección
                  </p>
                  <p className="mt-1.5 text-[10.5px] font-bold text-[#111827]">
                    Llega aprox. a las 9:58 a.m.
                  </p>
                  {deliveryCodeCard}
                  {fiveStageProgressBar}
                  {courierCard}
                </>
              ) : null}

              {status === "llegando" ? (
                <>
                  <h4 className="mt-1 text-[17px] font-extrabold leading-tight tracking-tight text-[#111827]">
                    Tu repartidor llegó
                  </h4>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#6b7280]">
                    Ya llegó tu repartidor; puedes salir a recibir tu pedido.
                  </p>
                  {deliveryCodeCard}
                  {fiveStageProgressBar}
                  {courierCard}
                </>
              ) : null}

              {/* Tu pedido */}
              <div className="mt-4">
                <h5 className="text-[11.5px] font-bold text-[#111827]">
                  Tu pedido
                </h5>

                <div className="mt-2.5 space-y-2.5">
                  {order.items.map((item) => {
                    const prod = resolveProduct(item.id);
                    return (
                      <div key={item.id} className="flex items-center gap-2.5">
                        <div
                          className="relative size-8 shrink-0 overflow-hidden rounded-[10px]"
                          style={{ backgroundColor: prod.photoColor }}
                        >
                          <ProductThumb
                            src={prod.image}
                            alt={prod.name}
                            className="size-full rounded-[10px]"
                            sizes="40px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10.5px] font-medium text-[#111827]">
                            {item.qty} × {item.name}
                          </p>
                          <p className="truncate text-[9px] text-[#6b7280]">
                            Chica
                          </p>
                        </div>
                        <span className="tabular shrink-0 text-[10.5px] font-semibold text-[#111827]">
                          {formatMXN(item.price * item.qty)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Desglose de importes */}
                <div className="mt-3 space-y-1.5 border-t border-black/[0.08] pt-2.5 text-[10.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Productos</span>
                    <span className="tabular font-semibold text-[#111827]">
                      {formatMXN(productsSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Envío</span>
                    <span className="tabular font-semibold text-[#111827]">
                      {formatMXN(shippingCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[12.5px] font-bold">
                    <span className="text-[#111827]">Total</span>
                    <span className="tabular" style={{ color: theme.primary }}>
                      {formatMXN(totalWithShipping)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Entrega */}
              <div className="mt-4">
                <h5 className="text-[11.5px] font-bold text-[#111827]">
                  Entrega
                </h5>
                <div className="mt-2 rounded-[16px] bg-[#e6e8ee]/85 px-3 py-2.5">
                  <div className="flex items-start gap-2">
                    <MapPin
                      size={13}
                      strokeWidth={2.2}
                      style={{ color: theme.primary }}
                      className="mt-0.5 shrink-0"
                    />
                    <p className="text-[9.5px] leading-snug text-[#4b5563]">
                      {order.customer.address}
                    </p>
                  </div>

                  <div className="my-2 border-t border-black/[0.07]" />

                  <div className="flex items-center gap-2">
                    <Banknote
                      size={13}
                      strokeWidth={2}
                      style={{ color: theme.primary }}
                      className="shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[9.5px] text-[#6b7280]">
                        Pago en efectivo al recibir
                      </p>
                      <p className="text-[10px] font-bold text-[#111827]">
                        Pago exacto
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ayuda con este pedido */}
              <div className="mt-4">
                <h5 className="text-[11.5px] font-bold text-[#111827]">
                  Ayuda con este pedido
                </h5>
                <div className="mt-2 flex items-center gap-2.5 rounded-[16px] bg-[#e6e8ee]/85 px-3 py-2.5">
                  <LifeBuoy
                    size={15}
                    strokeWidth={2.1}
                    style={{ color: theme.primary }}
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10.5px] font-bold text-[#111827]">
                      Reportar un problema
                    </p>
                    <p className="text-[9px] text-[#6b7280]">
                      Producto faltante, cobro o entrega
                    </p>
                  </div>
                  <ChevronRight size={13} className="shrink-0 text-[#9ca3af]" />
                </div>
              </div>

              {/* Pie de fecha y número de pedido */}
              <p className="mt-4 pb-2 text-center text-[8.5px] text-[#9ca3af]">
                Pedido {order.id} · 27 de noviembre, {order.placedAt}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ---------------- PANTALLA MODAL COMPLETA: "RECIBO" (CAPTURAS 10.57.03 → 10.58.25) ---------------- */}
      <AnimatePresence>
        {receiptOpen ? (
          <motion.div
            key="client-receipt-sheet"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-[#eef0f6] text-[#111827]"
          >
            {/* Encabezado fijo de Recibo con StatusBar y botón cerrar */}
            <div className="shrink-0 border-b border-black/[0.06] bg-[#e4e6ef]">
              <StatusBar className="text-[#111827]" />
              <div className="relative flex h-10 items-center justify-center px-3 pb-1.5">
                <span className="text-[12.5px] font-bold tracking-tight text-[#111827]">
                  Recibo
                </span>
                <button
                  type="button"
                  aria-label="Cerrar recibo"
                  onClick={() => setReceiptOpen(false)}
                  className="absolute right-3 grid size-8 place-items-center rounded-full bg-white/95 text-[#111827] shadow-[0_1px_4px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
                >
                  <X size={15} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            {/* Contenido desplazable del recibo */}
            <div
              ref={receiptScrollRef}
              onPointerDown={startDragScroll}
              onClickCapture={preventClickAfterDrag}
              className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3 pb-6 pt-3 active:cursor-grabbing"
            >
              {/* Ticket blanco con borde inferior dentado */}
              <div className="drop-shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                <div className="overflow-hidden rounded-t-[18px] bg-white">
                  {/* Mapa superior del trayecto entregado (mismo mapa de ciudad) */}
                  <div className="relative h-[116px] w-full overflow-hidden bg-[#e6ebf2]">
                    <UnifiedCityMapSvg
                      viewBox="85 138 390 190"
                      showRoute
                      routeColor={theme.primary}
                    />

                    {/* Pin tienda en (390, 170) → (78.2%, 16.8%) */}
                    <div className="absolute left-[78.2%] top-[16.8%] grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[9px] bg-[#121826] text-white shadow-[0_4px_10px_rgba(0,0,0,0.22)] ring-2 ring-white">
                      <Store size={13} strokeWidth={2.1} />
                    </div>

                    {/* Pin de casa en (170, 300) → (21.8%, 85.3%) */}
                    <div
                      style={{ borderColor: theme.primary, color: theme.primary }}
                      className="absolute left-[21.8%] top-[85.3%] grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 bg-white shadow-[0_3px_8px_rgba(0,0,0,0.18)]"
                    >
                      <Home size={11} strokeWidth={2.4} />
                    </div>
                  </div>

                  {/* Identidad del establecimiento y folio */}
                  <div className="px-3.5 pb-3 pt-3 text-center">
                    <div className="relative mx-auto grid size-9 place-items-center overflow-hidden rounded-full bg-[#f8f5f2] ring-1 ring-black/[0.06]">
                      {theme.logo ? (
                        <SmartImage
                          src={theme.logo}
                          alt={restaurant.theme.brand}
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : (
                        <span
                          style={{ color: theme.primary }}
                          className="text-[11px] font-extrabold"
                        >
                          {theme.monogram}
                        </span>
                      )}
                    </div>

                    <h4 className="mt-2 text-[13.5px] font-bold leading-tight text-[#111827]">
                      {restaurant.theme.brand} {restaurant.branch}
                    </h4>
                    <p className="mt-0.5 text-[9px] text-[#6b7280]">
                      27 de noviembre · {order.placedAt}
                    </p>
                    <p className="mt-1 text-[10.5px] font-bold text-[#111827]">
                      Pedido {order.id}
                    </p>

                    <div className="mt-2 flex">
                      <span className="inline-flex items-center rounded-full bg-[#e6f2ea] px-2.5 py-0.5 text-[9px] font-semibold text-[#1e6f3d]">
                        Entregado
                      </span>
                    </div>
                  </div>

                  <div className="mx-3.5 border-t border-dashed border-[#d5d9e2]" />

                  {/* Lista de productos del recibo */}
                  <div className="space-y-2.5 px-3.5 py-3">
                    {order.items.map((item) => {
                      const prod = resolveProduct(item.id);
                      return (
                        <div key={item.id} className="flex items-center gap-2.5">
                          <div
                            className="relative size-8 shrink-0 overflow-hidden rounded-[9px]"
                            style={{ backgroundColor: prod.photoColor }}
                          >
                            <ProductThumb
                              src={prod.image}
                              alt={prod.name}
                              className="size-full rounded-[9px]"
                              sizes="40px"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[10.5px] font-semibold text-[#111827]">
                              {item.qty} × {item.name}
                            </p>
                            <p className="truncate text-[8.5px] text-[#6b7280]">
                              Chica
                            </p>
                          </div>
                          <span className="tabular shrink-0 text-[10.5px] font-semibold text-[#111827]">
                            {formatMXN(item.price * item.qty)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mx-3.5 border-t border-dashed border-[#d5d9e2]" />

                  {/* Desglose de importes y método de pago */}
                  <div className="px-3.5 py-3">
                    <div className="space-y-1.5 text-[10px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#6b7280]">Productos</span>
                        <span className="tabular font-semibold text-[#111827]">
                          {formatMXN(productsSubtotal)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#6b7280]">Envío</span>
                        <span className="tabular font-semibold text-[#111827]">
                          {formatMXN(shippingCost)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1 text-[13px] font-extrabold">
                        <span className="text-[#111827]">Total</span>
                        <span className="tabular" style={{ color: theme.primary }}>
                          {formatMXN(totalWithShipping)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2 text-[9px] text-[#4b5563]">
                      Efectivo al recibir
                    </p>
                  </div>

                  <div className="mx-3.5 border-t border-dashed border-[#d5d9e2]" />

                  {/* Dirección, confirmación GPS y repartidor */}
                  <div className="space-y-2 px-3.5 py-3 text-[9px] leading-snug text-[#4b5563]">
                    <div className="flex items-start gap-2">
                      <MapPin size={12} strokeWidth={2} className="mt-0.5 shrink-0 text-[#4b5563]" />
                      <span>{order.customer.address}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CircleCheck size={12} strokeWidth={2} className="mt-0.5 shrink-0 text-[#4b5563]" />
                      <span>El punto verde es donde tu repartidor marcó la entrega</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bike size={12} strokeWidth={2} className="shrink-0 text-[#4b5563]" />
                      <span>Repartidor: {order.courier}</span>
                    </div>
                  </div>
                </div>

                {/* Borde dentado inferior del ticket (zigzag blanco) */}
                <svg
                  aria-hidden
                  viewBox="0 0 240 8"
                  preserveAspectRatio="none"
                  className="-mt-px block h-2 w-full"
                >
                  <polygon
                    fill="#ffffff"
                    points="0,0 240,0 240,1 232,8 224,1 216,8 208,1 200,8 192,1 184,8 176,1 168,8 160,1 152,8 144,1 136,8 128,1 120,8 112,1 104,8 96,1 88,8 80,1 72,8 64,1 56,8 48,1 40,8 32,1 24,8 16,1 8,8 0,1"
                  />
                </svg>
              </div>

              {/* Tarjeta de calificación al repartidor (10.57.20 → 10.58.08 → 10.58.25) */}
              <div className="mt-3 rounded-[18px] bg-white p-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                {reviewSubmitted ? (
                  <div>
                    <p className="text-[11px] font-extrabold text-[#111827]">
                      Gracias por tu calificación
                    </p>
                    <div className="mt-2.5 flex items-center justify-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= rating;
                        return (
                          <Star
                            key={star}
                            size={18}
                            strokeWidth={1.8}
                            className={
                              active
                                ? "fill-[#855814] text-[#855814]"
                                : "fill-none text-[#9ca3af]"
                            }
                          />
                        );
                      })}
                    </div>
                    {reviewText.trim() ? (
                      <p className="mt-2 text-center text-[9.5px] text-[#6b7280]">
                        «{reviewText.trim()}»
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <div>
                    <p className="text-center text-[10.5px] font-extrabold leading-snug text-[#111827]">
                      ¿Cómo te fue con {order.courier}?
                    </p>

                    <div
                      role="radiogroup"
                      aria-label={`Calificar a ${order.courier}`}
                      className="mt-2.5 flex items-center justify-center gap-2.5"
                    >
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= rating;
                        return (
                          <button
                            key={star}
                            type="button"
                            aria-label={`${star} ${star === 1 ? "estrella" : "estrellas"}`}
                            aria-pressed={active}
                            onClick={() => setRating(star)}
                            className="p-0.5 transition-transform hover:scale-110 active:scale-95"
                          >
                            <Star
                              size={20}
                              strokeWidth={1.7}
                              className={
                                active
                                  ? "fill-[#855814] text-[#855814]"
                                  : "fill-none text-[#6b7280]"
                              }
                            />
                          </button>
                        );
                      })}
                    </div>

                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value.slice(0, 300))}
                      rows={2}
                      maxLength={300}
                      placeholder="Cuéntanos más (opcional)"
                      className="mt-3 w-full resize-none rounded-[12px] border border-[#cbd0da] bg-[#e6e8ee] px-2.5 py-2 text-[9.5px] text-[#111827] placeholder:text-[#6b7280] focus:border-[#94a3b8] focus:outline-none"
                    />

                    <p className="mt-1 text-right text-[8.5px] tabular text-[#6b7280]">
                      {reviewText.length}/300
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        if (rating === 0) setRating(5);
                        setReviewSubmitted(true);
                      }}
                      style={{ backgroundColor: theme.primary }}
                      className="mt-2 flex h-9 w-full items-center justify-center rounded-[12px] text-[10.5px] font-semibold text-white shadow-2xs transition-transform active:scale-[0.98]"
                    >
                      Enviar
                    </button>
                  </div>
                )}
              </div>

              {/* Botones inferiores del recibo (10.58.25 a.m.) */}
              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setReceiptOpen(false);
                    onNewOrder?.();
                  }}
                  style={{ backgroundColor: theme.primary }}
                  className="flex h-10 w-full items-center justify-center rounded-[13px] text-[11px] font-semibold text-white shadow-xs transition-transform active:scale-[0.98]"
                >
                  Volver a pedir
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSharedCopied(true);
                    setTimeout(() => setSharedCopied(false), 2000);
                  }}
                  style={{
                    borderColor: theme.primary,
                    color: theme.primary,
                  }}
                  className="flex h-10 w-full items-center justify-center rounded-[13px] border-[1.5px] bg-white/85 text-[11px] font-semibold transition-transform active:scale-[0.98]"
                >
                  {sharedCopied ? "¡Recibo listo para compartir!" : "Compartir recibo"}
                </button>
              </div>

              {/* Tarjeta inferior de ayuda (10.58.25 a.m.) */}
              <div className="mt-2.5 flex items-center gap-2.5 rounded-[15px] border border-black/[0.06] bg-white px-3 py-2.5 shadow-2xs">
                <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-[#e6e8ee]">
                  <CircleHelp size={13} strokeWidth={2.1} style={{ color: theme.primary }} />
                </span>
                <span className="min-w-0 flex-1 text-[10px] font-bold text-[#111827]">
                  ¿Algo salió mal con este pedido?
                </span>
                <ChevronRight size={13} className="shrink-0 text-[#6b7280]" />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
