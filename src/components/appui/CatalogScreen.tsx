"use client";

import {
  Banknote,
  Bike,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  KeyRound,
  LifeBuoy,
  MapPin,
  Minus,
  Plus,
  Search,
  Store,
  Trash2,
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
import type { Product, Sector } from "@/data/sectors";
import type { Cart } from "@/lib/order-sim";
import { cn, formatMXN } from "@/lib/utils";
import { ProductThumb, StatusBar, themeVars } from "./shared";

type CatalogScreenProps = {
  sector: Sector;
  cart: Cart;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onOpenCart?: () => void;
  onInteract?: () => void;
  hasInteracted?: boolean;
};

const IOS_FONT_STYLE: CSSProperties = {
  fontFamily:
    '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", var(--font-figtree), sans-serif',
  letterSpacing: "-0.015em",
};

/**
 * Simulación interactiva fiel a las capturas reales de la app cliente de Apphouse.
 */
export function CatalogScreen({ sector, onAdd, onInteract, hasInteracted = false }: CatalogScreenProps) {
  const { theme, products, categories, userName, branch, sizes } = sector;

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [detailQty, setDetailQty] = useState(1);
  const [isScrolled, setIsScrolled] = useState(false);
  const [viewingOrder, setViewingOrder] = useState(false);
  const [showingAlgoMas, setShowingAlgoMas] = useState(false);
  const [addedInAlgoMas, setAddedInAlgoMas] = useState(false);
  const [algoMasDismissed, setAlgoMasDismissed] = useState(false);
  const [showingFinalizar, setShowingFinalizar] = useState(false);
  const [showingPropina, setShowingPropina] = useState(false);
  const [showingPedidoCreado, setShowingPedidoCreado] = useState(false);
  const [showingRecibido, setShowingRecibido] = useState(false);
  const [tipSelection, setTipSelection] = useState<number | "none" | "custom">("none");
  const [customTipText, setCustomTipText] = useState("");
  const [cashOption, setCashOption] = useState("Pago exacto");
  const [customCashText, setCustomCashText] = useState("");
  const [notesText, setNotesText] = useState("");
  const [orderPlacedToast, setOrderPlacedToast] = useState(false);
  const [orderItems, setOrderItems] = useState<
    Array<{
      key: string;
      product: Product;
      sizeLabel: string;
      unitPrice: number;
      qty: number;
    }>
  >([]);

  const orderSummary = {
    count: orderItems.reduce((sum, item) => sum + item.qty, 0),
    total: orderItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
  };

  const tipAmount =
    tipSelection === "none"
      ? 0
      : tipSelection === "custom"
        ? Math.max(0, Number(customTipText.replace(/[^0-9]/g, "")) || 0)
        : Math.round(orderSummary.total * (tipSelection / 100));
  const finalTotalWithTip = orderSummary.total + 25 + tipAmount;

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const interactedRef = useRef(hasInteracted);
  const peekRafRef = useRef<number>(0);
  const peekRunningRef = useRef(false);

  useEffect(() => {
    if (hasInteracted) {
      interactedRef.current = true;
      if (peekRafRef.current) cancelAnimationFrame(peekRafRef.current);
      peekRunningRef.current = false;
    }
  }, [hasInteracted]);

  const markInteracted = () => {
    interactedRef.current = true;
    if (peekRafRef.current) cancelAnimationFrame(peekRafRef.current);
    peekRunningRef.current = false;
    onInteract?.();
  };

  // Animación "peek" de scroll vertical: baja tantito el contenido y regresa a su posición
  const triggerScrollPeek = () => {
    const el = scrollContainerRef.current;
    if (
      !el ||
      interactedRef.current ||
      peekRunningRef.current ||
      dragStateRef.current.active ||
      el.scrollTop > 6
    ) {
      return;
    }

    peekRunningRef.current = true;
    const start = performance.now();
    const downMs = 480;
    const holdMs = 140;
    const upMs = 520;
    const totalMs = downMs + holdMs + upMs;
    const distance = 58;

    const easeInOutCubic = (x: number) =>
      x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    const step = (now: number) => {
      if (interactedRef.current || dragStateRef.current.active || !scrollContainerRef.current) {
        peekRunningRef.current = false;
        return;
      }
      const elapsed = now - start;
      if (elapsed >= totalMs) {
        scrollContainerRef.current.scrollTop = 0;
        peekRunningRef.current = false;
        return;
      }

      let offset = 0;
      if (elapsed < downMs) {
        offset = easeInOutCubic(elapsed / downMs) * distance;
      } else if (elapsed < downMs + holdMs) {
        offset = distance;
      } else {
        const upProgress = (elapsed - downMs - holdMs) / upMs;
        offset = (1 - easeInOutCubic(upProgress)) * distance;
      }

      scrollContainerRef.current.scrollTop = offset;
      peekRafRef.current = requestAnimationFrame(step);
    };

    peekRafRef.current = requestAnimationFrame(step);
  };

  // Disparar el "peek" al pasar por la sección (IntersectionObserver) y repetir suavemente mientras no interactúe
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || interactedRef.current) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const clearTimers = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
      timeoutId = null;
      intervalId = null;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && !interactedRef.current) {
          clearTimers();
          timeoutId = setTimeout(() => {
            triggerScrollPeek();
          }, 550);
          intervalId = setInterval(() => {
            if (interactedRef.current) {
              clearTimers();
              return;
            }
            triggerScrollPeek();
          }, 6000);
        } else {
          clearTimers();
        }
      },
      { threshold: 0.45 },
    );

    observer.observe(el);
    return () => {
      clearTimers();
      observer.disconnect();
      if (peekRafRef.current) cancelAnimationFrame(peekRafRef.current);
    };
  }, [sector.id]);

  useEffect(() => {
    setSelectedCategory(null);
    setSelectedProduct(null);
    setSizeIndex(0);
    setDetailQty(1);
    setIsScrolled(false);
    setViewingOrder(false);
    setShowingAlgoMas(false);
    setAddedInAlgoMas(false);
    setAlgoMasDismissed(false);
    setShowingFinalizar(false);
    setShowingPropina(false);
    setShowingPedidoCreado(false);
    setShowingRecibido(false);
    setTipSelection("none");
    setCustomTipText("");
    setCashOption("Pago exacto");
    setCustomCashText("");
    setNotesText("");
    setOrderPlacedToast(false);
    setOrderItems([]);
  }, [sector.id]);

  // Transición automática de "¡Pedido creado!" (IMG_0190) → "Pedido recibido" después de ~2.3 segundos
  useEffect(() => {
    if (!showingPedidoCreado) return;
    const timer = setTimeout(() => {
      setShowingRecibido(true);
      setShowingPedidoCreado(false);
    }, 2300);
    return () => clearTimeout(timer);
  }, [showingPedidoCreado]);

  const openProduct = (product: Product) => {
    markInteracted();
    setSelectedProduct(product);
    setSizeIndex(0);
    setDetailQty(1);
  };

  const activeSize = sizes[sizeIndex] ?? sizes[0] ?? { id: "base", label: "Chica", extra: 0 };
  const detailUnitPrice = selectedProduct ? selectedProduct.price + activeSize.extra : 0;
  const detailTotal = detailUnitPrice * detailQty;

  const handleConfirmAdd = () => {
    if (!selectedProduct) return;
    const itemKey = `${selectedProduct.id}-${activeSize.id}`;
    setOrderItems((prev) => {
      const existing = prev.find((it) => it.key === itemKey);
      if (existing) {
        return prev.map((it) =>
          it.key === itemKey ? { ...it, qty: it.qty + detailQty } : it,
        );
      }
      return [
        ...prev,
        {
          key: itemKey,
          product: selectedProduct,
          sizeLabel: activeSize.label,
          unitPrice: detailUnitPrice,
          qty: detailQty,
        },
      ];
    });
    for (let i = 0; i < detailQty; i++) {
      onAdd(selectedProduct.id);
    }
    if (showingAlgoMas) {
      setAddedInAlgoMas(true);
    }
    setSelectedProduct(null);
  };

  const removeOrderItem = (itemKey: string) => {
    setOrderItems((prev) => {
      const next = prev.filter((it) => it.key !== itemKey);
      if (next.length === 0) setViewingOrder(false);
      return next;
    });
  };

  const quickAddSuggestion = (product: Product) => {
    const baseSize = sizes[0] ?? { id: "base", label: "Chica", extra: 0 };
    const itemKey = `${product.id}-${baseSize.id}`;
    setOrderItems((prev) => {
      const existing = prev.find((it) => it.key === itemKey);
      if (existing) {
        return prev.map((it) => (it.key === itemKey ? { ...it, qty: it.qty + 1 } : it));
      }
      return [
        ...prev,
        {
          key: itemKey,
          product,
          sizeLabel: baseSize.label,
          unitPrice: product.price + baseSize.extra,
          qty: 1,
        },
      ];
    });
    onAdd(product.id);
  };

  const changeOrderItemQty = (itemKey: string, delta: number) => {
    setOrderItems((prev) => {
      const next = prev
        .map((it) => (it.key === itemKey ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0);
      if (next.length === 0) setViewingOrder(false);
      return next;
    });
  };

  // 3. En Destacados dejamos únicamente 2 tarjetas
  const featuredProducts = products.slice(0, 2);
  const filteredProducts = selectedCategory
    ? products.filter((item) => item.category === selectedCategory)
    : products;

  // Soporte para hacer scroll dejando presionado el clic (arrastrar vertical y horizontalmente)
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startTop: number;
    startLeft: number;
    vEl: HTMLElement | null;
    hEl: HTMLElement | null;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startTop: 0,
    startLeft: 0,
    vEl: null,
    hEl: null,
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st.active) return;
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      if (!st.moved && Math.hypot(dx, dy) > 5) {
        st.moved = true;
        markInteracted();
      }
      if (st.moved) {
        if (st.vEl) st.vEl.scrollTop = st.startTop - dy;
        if (st.hEl) st.hEl.scrollLeft = st.startLeft - dx;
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
  }, [onInteract]);

  const startDragScroll = (e: ReactPointerEvent<HTMLElement>, vContainer?: HTMLElement | null) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    const hEl = target.closest("[data-hscroll]") as HTMLElement | null;
    const vEl = vContainer ?? (e.currentTarget as HTMLElement);
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startTop: vEl ? vEl.scrollTop : 0,
      startLeft: hEl ? hEl.scrollLeft : 0,
      vEl,
      hEl,
    };
  };

  const preventClickAfterDrag = (e: ReactMouseEvent<HTMLElement>) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.moved = false;
    }
  };

  return (
    <div
      onPointerEnter={() => triggerScrollPeek()}
      className="relative flex h-full flex-col overflow-hidden bg-[#eff1f4] text-[#111827] select-none"
      style={{ ...themeVars(theme), ...IOS_FONT_STYLE }}
    >
      {/* ---------------- VISTA PRINCIPAL ---------------- */}
      <StatusBar
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-20 text-[#111827]",
          isScrolled ? "bg-transparent" : "bg-[#eff1f4]",
        )}
      />

      {/* Capa de desenfoque progresivo directa (sin padre con opacity < 1, para que Chrome/Edge anime el blur desde el milisegundo 0) */}
      <div
        aria-hidden
        style={{
          background: isScrolled
            ? "linear-gradient(to bottom, rgba(239,241,244,0.45) 0%, rgba(239,241,244,0.25) 55%, rgba(239,241,244,0) 100%)"
            : "linear-gradient(to bottom, rgba(239,241,244,0) 0%, rgba(239,241,244,0) 100%)",
          backdropFilter: isScrolled ? "blur(4.5px)" : "blur(0px)",
          WebkitBackdropFilter: isScrolled ? "blur(4.5px)" : "blur(0px)",
          maskImage: "linear-gradient(to bottom, #000000 58%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000000 58%, rgba(0,0,0,0) 100%)",
          transition: "backdrop-filter 150ms ease-out, -webkit-backdrop-filter 150ms ease-out",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 z-14 h-[126px]"
      />

      {/* Cabecera flotante al hacer scroll hacia abajo (Buscador + Secciones horizontales) */}
      <div
        aria-hidden={!isScrolled}
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-15 pb-4 pt-[40px] transition-opacity duration-150 ease-out",
          isScrolled ? "opacity-100" : "opacity-0",
        )}
      >
        {/* Buscador fijo */}
        <div
          className={cn(
            "relative z-10 px-3.5 transition-transform duration-150 ease-out",
            isScrolled ? "pointer-events-auto translate-y-0" : "pointer-events-none -translate-y-1.5",
          )}
        >
          <div className="flex h-8 items-center gap-2 rounded-full bg-white px-3 text-[11px] text-[#6b7280] shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <Search size={12} strokeWidth={2.2} className="shrink-0 text-[#6b7280]" />
            <span className="truncate">
              Buscar en {theme.brand} {branch}
            </span>
          </div>
        </div>

        {/* Secciones en formato pastilla horizontal (IMG_0151) */}
        <div
          data-hscroll
          onPointerDown={(e) => startDragScroll(e, null)}
          onClickCapture={preventClickAfterDrag}
          className={cn(
            "no-scrollbar relative z-10 flex cursor-grab items-center gap-1.5 overflow-x-auto px-3.5 pt-2 transition-transform duration-150 ease-out active:cursor-grabbing",
            isScrolled ? "pointer-events-auto translate-y-0" : "pointer-events-none -translate-y-1.5",
          )}
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const catProduct = products.find((p) => p.category === cat) ?? products[0];
            return (
              <button
                key={`sticky-${cat}`}
                type="button"
                tabIndex={isScrolled ? 0 : -1}
                aria-pressed={active}
                onClick={() => {
                  markInteracted();
                  setSelectedCategory((prev) => (prev === cat ? null : cat));
                }}
                style={active ? { backgroundColor: theme.primary } : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-[10.5px] font-bold shadow-[0_2px_6px_rgba(0,0,0,0.08)] transition-all duration-200",
                  active ? "text-white" : "bg-white text-[#111827]",
                )}
              >
                <ProductThumb
                  src={catProduct.image}
                  alt={cat}
                  className="size-[21px] rounded-full ring-1 ring-black/[0.06]"
                  sizes="32px"
                />
                <span className="whitespace-nowrap">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        tabIndex={0}
        role="group"
        aria-label={`Catálogo interactivo de ${theme.brand}`}
        onPointerDown={(e) => {
          if (peekRafRef.current) cancelAnimationFrame(peekRafRef.current);
          peekRunningRef.current = false;
          startDragScroll(e);
        }}
        onWheel={() => {
          markInteracted();
        }}
        onClickCapture={preventClickAfterDrag}
        onScroll={(event) => {
          const top = event.currentTarget.scrollTop;
          const nextScrolled = top > 158;
          if (nextScrolled !== isScrolled) setIsScrolled(nextScrolled);
        }}
        className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto pb-[114px] pt-[38px] active:cursor-grabbing"
      >
        {/* 2. Barra superior: Entregar en · Casa / Pedir en · {Sucursal} */}
        <div className="flex items-center justify-between gap-2 px-3.5 pt-1 text-[10.5px]">
          <div className="flex shrink-0 items-center gap-0.5">
            <span className="text-[#6b7280]">Entregar en · </span>
            <span className="font-semibold text-[#111827]">Casa</span>
            <ChevronDown size={11} className="text-[#6b7280]" />
          </div>
          <div className="min-w-0 truncate text-right">
            <span className="text-[#6b7280]">Pedir en · </span>
            <span className="font-semibold text-[#111827]">{branch}</span>
          </div>
        </div>

        {/* Saludo Hola, {Nombre} + Horario abierto hasta 6:00 pm en envolvente verde */}
        <div className="flex items-center justify-between gap-2 px-3.5 pt-2.5">
          <p className="text-[15.5px] font-bold leading-tight text-[#111827]">
            Hola, {userName}
          </p>
          <span className="shrink-0 rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[9.5px] font-semibold text-[#15803d]">
            Abierto hasta 6:00 pm
          </span>
        </div>

        {/* Buscador demostrativo: Buscar en {Negocio} {Sucursal} */}
        <div className="px-3.5 pt-2">
          <div className="flex h-8 items-center gap-2 rounded-full bg-white px-3 text-[11px] text-[#6b7280] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <Search size={12} strokeWidth={2.2} className="shrink-0 text-[#6b7280]" />
            <span className="truncate">
              Buscar en {theme.brand} {branch}
            </span>
          </div>
        </div>

        {/* 1. Secciones con imagen circular SIN contorno blanco y envolvente cuadrado con esquinas redondeadas */}
        <div
          data-hscroll
          role="group"
          aria-label="Secciones del catálogo"
          className="no-scrollbar flex items-start gap-2.5 overflow-x-auto px-3.5 pt-3"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const catProduct = products.find((p) => p.category === cat) ?? products[0];
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  markInteracted();
                  setSelectedCategory((prev) => (prev === cat ? null : cat));
                }}
                style={active ? { backgroundColor: theme.primary } : undefined}
                className={cn(
                  "flex shrink-0 flex-col items-center rounded-[15px] px-2 pb-2 pt-1.5 transition-all duration-200",
                  active ? "text-white shadow-xs" : "text-[#111827] hover:bg-black/[0.04]",
                )}
              >
                <ProductThumb
                  src={catProduct.image}
                  alt={cat}
                  className="size-[42px] rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.10)]"
                  sizes="56px"
                />
                <span
                  className={cn(
                    "mt-1.5 max-w-[54px] truncate text-[9.5px] leading-tight",
                    active ? "font-semibold text-white" : "font-normal text-[#111827]",
                  )}
                >
                  {cat}
                </span>
              </button>
            );
          })}
        </div>

        {/* Vista filtrada por categoría vs Vista principal */}
        {selectedCategory ? (
          <div className="px-3.5 pt-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#6b7280]">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "producto" : "productos"}
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="inline-flex items-center gap-1 rounded-full bg-black/[0.06] px-2.5 py-1 text-[10px] font-semibold text-[#111827] transition-colors hover:bg-black/[0.1]"
              >
                <X size={10} strokeWidth={2.5} />
                <span>Ver todo</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 rounded-[18px] bg-white px-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
              {filteredProducts.map((product) => (
                <ProductListRow
                  key={product.id}
                  product={product}
                  brandColor={theme.primary}
                  onSelect={() => openProduct(product)}
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* 3. Destacados (2 tarjetas) */}
            <div className="pt-3.5">
              <h4 className="px-3.5 pb-2 text-[15.5px] font-bold text-[#111827]">
                Destacados
              </h4>
              <div data-hscroll className="no-scrollbar flex gap-2.5 overflow-x-auto px-3.5">
                {featuredProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => openProduct(product)}
                    style={{ backgroundColor: product.photoColor }}
                    className="group w-[192px] shrink-0 overflow-hidden rounded-[20px] text-left shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-transform active:scale-[0.99]"
                  >
                    <div className="relative h-[136px] w-full">
                      <ProductThumb
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full"
                        sizes="220px"
                      />
                      <span
                        style={{ backgroundColor: product.photoColor }}
                        className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.05em] text-[#181411] shadow-2xs"
                      >
                        Destacado
                      </span>
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-12"
                        style={{
                          background: `linear-gradient(to bottom, rgba(0,0,0,0) 0%, ${product.photoColor} 95%)`,
                        }}
                      />
                    </div>

                    <div className="px-3 pb-2.5 pt-0.5 text-[#181411]">
                      <p className="text-[8px] font-semibold uppercase tracking-[0.06em] text-[#181411]/75">
                        {product.category}
                      </p>
                      <p className="truncate text-[15px] font-bold leading-tight text-[#141210]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-[#181411]/80">
                        {product.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between border-t border-black/10 pt-2">
                        <span className="tabular text-[12px] font-bold text-[#141210]">
                          {formatMXN(product.price)}
                        </span>
                        <span className="rounded-full bg-white/30 px-3 py-1 text-[10px] font-semibold text-[#141210] transition-colors group-hover:bg-white/45">
                          Agregar
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Lista de secciones y productos hacia abajo */}
            {categories.map((cat) => {
              const catItems = products.filter((item) => item.category === cat);
              if (catItems.length === 0) return null;
              return (
                <div key={cat} className="px-3.5 pt-4">
                  <h4 className="mb-2 text-[15.5px] font-bold text-[#111827]">{cat}</h4>
                  <div className="divide-y divide-slate-100 rounded-[18px] bg-white px-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                    {catItems.map((product) => (
                      <ProductListRow
                        key={product.id}
                        product={product}
                        brandColor={theme.primary}
                        onSelect={() => openProduct(product)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* 4. Recuadro flotante "Ver pedido" (con acción para abrir Tu pedido) + Menú inferior */}
      <div className="pointer-events-none absolute inset-x-2.5 bottom-3.5 z-20 flex flex-col gap-1.5">
        <AnimatePresence>
          {orderSummary.count > 0 ? (
            <motion.button
              key="ver-pedido-bar"
              type="button"
              onClick={() => {
                markInteracted();
                setOrderPlacedToast(false);
                setViewingOrder(true);
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-auto flex w-full cursor-pointer items-center justify-between rounded-full bg-white/74 px-3.5 py-2 text-left shadow-[0_4px_16px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] backdrop-blur-[6.5px] transition-transform hover:bg-white/85 active:scale-[0.98]"
            >
              <span className="flex items-center gap-2 text-[11.5px] font-bold text-[#111827]">
                <VerPedidoBagIcon color={theme.primary} />
                <span>Ver pedido</span>
              </span>
              <span className="tabular text-[11.5px] font-bold text-[#111827]">
                {orderSummary.count} · {formatMXN(orderSummary.total)}
              </span>
            </motion.button>
          ) : null}
        </AnimatePresence>

        {/* Menú inferior demostrativo (Inicio, Promociones, Pedidos, Cuenta) */}
        <div className="pointer-events-auto grid cursor-default grid-cols-4 items-center rounded-full bg-white/72 p-1 shadow-[0_6px_20px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] backdrop-blur-[6.5px]">
          <div className="flex flex-col items-center justify-center rounded-full bg-black/[0.07] py-1">
            <InicioHouseIcon color={theme.primary} />
            <span className="mt-0.5 text-[8px] font-semibold" style={{ color: theme.primary }}>
              Inicio
            </span>
          </div>
          <div className="flex flex-col items-center justify-center py-1 text-[#111827]">
            <PromocionesTagIcon />
            <span className="mt-0.5 text-[7.5px] font-medium">Promociones</span>
          </div>
          <div className="flex flex-col items-center justify-center py-1 text-[#111827]">
            <PedidosBagIcon />
            <span className="mt-0.5 text-[8px] font-medium">Pedidos</span>
          </div>
          <div className="flex flex-col items-center justify-center py-1 text-[#111827]">
            <span className="grid size-[15px] place-items-center rounded-full border-[1.4px] border-[#111827] text-[8.5px] font-bold leading-none">
              {userName.charAt(0)}
            </span>
            <span className="mt-0.5 text-[8px] font-medium">Cuenta</span>
          </div>
        </div>
      </div>

      {/* ---------------- PANTALLA DE PRODUCTO COMPLETO ---------------- */}
      <AnimatePresence>
        {selectedProduct ? (
          <motion.div
            key={selectedProduct.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ backgroundColor: selectedProduct.photoColor }}
            className="absolute inset-0 z-40 flex flex-col text-[#141210]"
          >
            <div className="relative h-[182px] w-full shrink-0">
              <ProductThumb
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="h-full w-full"
                sizes="280px"
              />
              <div className="absolute inset-x-0 top-0 z-10">
                <StatusBar className="text-[#111827] drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)]" />
              </div>

              <button
                type="button"
                aria-label="Cerrar producto"
                onClick={() => setSelectedProduct(null)}
                style={{ backgroundColor: selectedProduct.photoColor }}
                className="absolute right-3 top-10 z-20 grid size-7 place-items-center rounded-full text-[#141210] opacity-90 shadow-xs transition-transform hover:opacity-100 active:scale-95"
              >
                <X size={14} strokeWidth={2.2} />
              </button>

              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
                style={{
                  background: `linear-gradient(to bottom, rgba(0,0,0,0) 0%, ${selectedProduct.photoColor} 96%)`,
                }}
              />
            </div>

            <div
              onPointerDown={(e) => startDragScroll(e)}
              onClickCapture={preventClickAfterDrag}
              className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3.5 pb-20 pt-0.5 active:cursor-grabbing"
            >
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.06em] text-[#141210]/75">
                {selectedProduct.category}
              </p>
              <h3 className="text-[19px] font-bold leading-tight text-[#141210]">
                {selectedProduct.name}
              </h3>
              <p className="tabular mt-0.5 text-[13px] font-semibold text-[#141210]">
                {formatMXN(selectedProduct.price)}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-[#141210]/85">
                {selectedProduct.description}
              </p>

              <div className="mt-4 mb-2 flex items-baseline justify-between">
                <span className="text-[13px] font-bold text-[#141210]">Tamaño</span>
                <span className="text-[10px] font-normal text-[#141210]/75">Elige 1</span>
              </div>

              <div className="divide-y divide-black/[0.06] overflow-hidden rounded-[15px] bg-black/[0.08]">
                {sizes.map((sz, idx) => {
                  const active = idx === sizeIndex;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setSizeIndex(idx)}
                      className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-black/[0.04]"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="grid size-4 place-items-center rounded-full border-[1.5px] border-[#141210]">
                          {active ? (
                            <span className="size-2 rounded-full bg-[#141210]" />
                          ) : null}
                        </span>
                        <span className="text-[11.5px] font-medium text-[#141210]">
                          {sz.label}
                        </span>
                      </span>
                      {sz.extra > 0 ? (
                        <span className="tabular text-[11.5px] font-semibold text-[#141210]">
                          +{formatMXN(sz.extra)}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              style={{ backgroundColor: selectedProduct.photoColor }}
              className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-black/[0.08] px-3 pb-4 pt-2.5"
            >
              <div className="flex items-center gap-2 rounded-full bg-black/[0.08] p-1">
                <button
                  type="button"
                  aria-label="Disminuir cantidad"
                  disabled={detailQty <= 1}
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  className="grid size-6 place-items-center rounded-full bg-white/25 text-[#141210] transition-opacity disabled:opacity-40"
                >
                  <Minus size={12} strokeWidth={2.2} />
                </button>
                <span className="tabular min-w-3.5 text-center text-[12px] font-semibold text-[#141210]">
                  {detailQty}
                </span>
                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  onClick={() => setDetailQty((q) => q + 1)}
                  className="grid size-6 place-items-center rounded-full bg-white/35 text-[#141210]"
                >
                  <Plus size={12} strokeWidth={2.2} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="flex h-9 flex-1 items-center justify-center rounded-full bg-[#14171a] px-3 text-[12px] font-medium text-[#ebd9c8] shadow-md transition-transform active:scale-[0.98]"
              >
                <span className="tabular">Agregar · {formatMXN(detailTotal)}</span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- PANTALLA DE "TU PEDIDO" (FIEL A CAPTURAS 9.36.44 y 9.37.57) ---------------- */}
      <AnimatePresence>
        {viewingOrder ? (
          <motion.div
            key="tu-pedido-screen"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-30 flex flex-col bg-[#eff1f4] text-[#111827]"
          >
            <StatusBar className="shrink-0 text-[#111827]" />

            {/* Botón circular X arriba a la derecha */}
            <div className="flex justify-end px-3.5 pt-0.5">
              <button
                type="button"
                aria-label="Cerrar Tu pedido"
                onClick={() => setViewingOrder(false)}
                className="grid size-8 place-items-center rounded-full bg-white/85 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
              >
                <X size={15} strokeWidth={2.2} />
              </button>
            </div>

            <div
              onPointerDown={(e) => startDragScroll(e)}
              onClickCapture={preventClickAfterDrag}
              className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3.5 pb-20 pt-0.5 active:cursor-grabbing"
            >
              <h3 className="text-[21px] font-bold leading-tight text-[#111827]">
                Tu pedido
              </h3>

              {/* Contador de productos + Tarjeta blanca de productos en el pedido */}
              <p className="mt-3 mb-1.5 px-1 text-[11px] font-medium text-[#6b7280]">
                {orderSummary.count}{" "}
                {orderSummary.count === 1 ? "producto" : "productos"}
              </p>

              <div className="divide-y divide-slate-100 rounded-[18px] bg-white px-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                {orderItems.map((item) => (
                  <div key={item.key} className="flex items-center gap-3 py-3">
                    <ProductThumb
                      src={item.product.image}
                      alt={item.product.name}
                      className="size-[42px] shrink-0 rounded-[10px]"
                      sizes="56px"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-bold leading-snug text-[#111827]">
                        {item.product.name}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#6b7280]">
                        <span>{item.sizeLabel} · </span>
                        <button
                          type="button"
                          onClick={() => {
                            setViewingOrder(false);
                            openProduct(item.product);
                          }}
                          style={{ color: theme.primary }}
                          className="font-semibold"
                        >
                          Editar
                        </button>
                      </p>

                      <div className="mt-2 flex items-center justify-between">
                        {/* Cápsula de cantidad - 1 + */}
                        <div className="inline-flex items-center gap-2.5 rounded-full bg-[#e6e8ee] p-1">
                          <button
                            type="button"
                            aria-label="Restar unidad"
                            onClick={() => changeOrderItemQty(item.key, -1)}
                            style={{ color: theme.primary }}
                            className="grid size-6 place-items-center rounded-full bg-white/75 shadow-2xs transition-transform active:scale-95"
                          >
                            <Minus size={11} strokeWidth={2.4} />
                          </button>
                          <span className="tabular min-w-3 text-center text-[11.5px] font-bold text-[#111827]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="Sumar unidad"
                            onClick={() => changeOrderItemQty(item.key, 1)}
                            style={{ color: theme.primary }}
                            className="grid size-6 place-items-center rounded-full bg-white shadow-2xs transition-transform active:scale-95"
                          >
                            <Plus size={11} strokeWidth={2.4} />
                          </button>
                        </div>

                        {/* Ícono de bote de basura rojo */}
                        <button
                          type="button"
                          aria-label={`Eliminar ${item.product.name}`}
                          onClick={() => removeOrderItem(item.key)}
                          className="p-1 text-[#dc2626] transition-opacity hover:opacity-80"
                        >
                          <Trash2 size={14} strokeWidth={2} />
                        </button>
                      </div>

                      <p className="tabular mt-1.5 text-[12px] font-bold text-[#111827]">
                        {formatMXN(item.unitPrice * item.qty)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sección: Agregar algo más (carrusel horizontal con fotos cuadradas y botón +) */}
              <p className="mt-4 mb-2 px-1 text-[11px] font-medium text-[#6b7280]">
                Agregar algo más
              </p>
              <div
                data-hscroll
                className="no-scrollbar -mx-3.5 flex gap-2.5 overflow-x-auto px-3.5"
              >
                {products
                  .filter((p) => !orderItems.some((it) => it.product.id === p.id))
                  .concat(products)
                  .slice(0, 3)
                  .map((sug, idx) => (
                    <button
                      key={`${sug.id}-${idx}`}
                      type="button"
                      onClick={() => openProduct(sug)}
                      className="w-[106px] shrink-0 text-left"
                    >
                      <div className="relative size-[106px] overflow-hidden rounded-[15px] bg-white shadow-2xs">
                        <ProductThumb
                          src={sug.image}
                          alt={sug.name}
                          className="h-full w-full"
                          sizes="120px"
                        />
                        <span
                          aria-hidden
                          style={{ backgroundColor: theme.primary }}
                          className="absolute bottom-1.5 right-1.5 grid size-[24px] place-items-center rounded-full text-white shadow-xs ring-2 ring-white transition-transform active:scale-90"
                        >
                          <Plus size={13} strokeWidth={2.4} />
                        </span>
                      </div>
                      <p className="mt-1.5 truncate text-[11px] font-bold text-[#111827]">
                        {sug.name}
                      </p>
                      <p className="tabular text-[10.5px] font-medium text-[#6b7280]">
                        {formatMXN(sug.price)}
                      </p>
                    </button>
                  ))}
              </div>

              {/* Sección: Entrega */}
              <p className="mt-4 mb-1.5 px-1 text-[11px] font-medium text-[#6b7280]">
                Entrega
              </p>
              <div className="flex items-center justify-between rounded-full bg-white px-3.5 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <p className="text-[11.5px]">
                  <span className="text-[#6b7280]">Entregar en · </span>
                  <span className="font-bold text-[#111827]">Casa</span>
                </p>
                <ChevronRight size={13} className="text-[#6b7280]" />
              </div>

              {/* Sección: Resumen */}
              <p className="mt-4 mb-1.5 px-1 text-[11px] font-medium text-[#6b7280]">
                Resumen
              </p>
              <div className="divide-y divide-slate-100 rounded-[18px] bg-white px-3.5 text-[11px] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#6b7280]">Productos</span>
                  <span className="tabular font-bold text-[#111827]">
                    {formatMXN(orderSummary.total)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#6b7280]">Envío</span>
                  <span className="tabular font-bold text-[#111827]">
                    {formatMXN(25)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 text-[13px] font-bold text-[#111827]">
                  <span>Total</span>
                  <span className="tabular">{formatMXN(orderSummary.total + 25)}</span>
                </div>
              </div>
            </div>

            {/* Botón inferior: Continuar · $Total */}
            <div className="absolute inset-x-0 bottom-0 z-20 border-t border-black/[0.06] bg-[#eff1f4]/95 px-3.5 pb-4 pt-2.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  if (algoMasDismissed) {
                    setShowingFinalizar(true);
                  } else {
                    setAddedInAlgoMas(false);
                    setShowingAlgoMas(true);
                  }
                }}
                style={{ backgroundColor: theme.primary }}
                className="flex h-10 w-full items-center justify-center rounded-[14px] px-4 text-[12.5px] font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
              >
                <span className="tabular">
                  Continuar · {formatMXN(orderSummary.total + 25)}
                </span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- PANTALLA "¿ALGO MÁS PARA TU PEDIDO?" (CAPTURA 9.41.49) ---------------- */}
      <AnimatePresence>
        {showingAlgoMas ? (
          <motion.div
            key="algo-mas-screen"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-35 flex flex-col bg-[#eff1f4] text-[#111827]"
          >
            <StatusBar className="shrink-0 text-[#111827]" />

            {/* Botón circular regresar (<) arriba a la izquierda */}
            <div className="px-3.5 pt-0.5">
              <button
                type="button"
                aria-label="Volver a Tu pedido"
                onClick={() => setShowingAlgoMas(false)}
                className="grid size-8 place-items-center rounded-full bg-white/85 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
              >
                <ChevronLeft size={16} strokeWidth={2.3} />
              </button>
            </div>

            <div
              onPointerDown={(e) => startDragScroll(e)}
              onClickCapture={preventClickAfterDrag}
              className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3.5 pb-20 pt-2.5 active:cursor-grabbing"
            >
              <h3 className="text-[20px] font-bold leading-[1.15] tracking-[-0.02em] text-[#111827]">
                ¿Algo más para tu
                <br />
                pedido?
              </h3>
              <p className="mt-1.5 text-[10.5px] font-medium text-[#111827]">
                Si se te antoja algo más, puedes agregarlo aquí.
              </p>
              <p className="mt-1 text-[10px] font-medium text-[#6b7280]">
                Lo que más se pide en {theme.brand}
              </p>

              {/* Tarjeta blanca con lista de productos sugeridos + etiqueta "Popular" */}
              <div className="mt-3 divide-y divide-slate-100 rounded-[18px] bg-white px-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                {products
                  .filter((p) => !orderItems.some((it) => it.product.id === p.id))
                  .concat(products)
                  .filter((p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx)
                  .slice(0, 4)
                  .map((product) => (
                    <button
                      key={`algomas-${product.id}`}
                      type="button"
                      onClick={() => openProduct(product)}
                      className="flex w-full items-center justify-between gap-2.5 py-3 text-left transition-opacity hover:opacity-90"
                    >
                      <div className="min-w-0 flex-1 pr-1">
                        <p className="truncate text-[12.5px] font-bold leading-snug text-[#111827]">
                          {product.name}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#6b7280]">
                          {product.description}
                        </p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <span className="tabular text-[11.5px] font-bold text-[#111827]">
                            {formatMXN(product.price)}
                          </span>
                          <span className="rounded-full bg-[#e0f2ef] px-2 py-0.5 text-[9px] font-medium text-[#134e4a]">
                            Popular
                          </span>
                        </div>
                      </div>

                      <div className="relative shrink-0">
                        <ProductThumb
                          src={product.image}
                          alt={product.name}
                          className="size-[54px] rounded-[12px]"
                          sizes="72px"
                        />
                        <span
                          aria-hidden
                          style={{ backgroundColor: theme.primary }}
                          className="absolute -bottom-1 -right-1 grid size-[22px] place-items-center rounded-full text-white shadow-xs ring-2 ring-white"
                        >
                          <Plus size={12} strokeWidth={2.2} />
                        </span>
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            {/* Barra inferior con botón "Así está bien" (cambia a "Continuar" si agregó algo) */}
            <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-[20px] bg-white/95 px-3.5 pb-4 pt-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setAlgoMasDismissed(true);
                  setShowingAlgoMas(false);
                  setShowingFinalizar(true);
                }}
                style={{ backgroundColor: theme.primary }}
                className="flex h-10 w-full items-center justify-center rounded-[14px] px-4 text-[12.5px] font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
              >
                <span>{addedInAlgoMas ? "Continuar" : "Así está bien"}</span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- PANTALLA "FINALIZAR COMPRA" (CAPTURAS 9.43.24 y 9.43.12) ---------------- */}
      <AnimatePresence>
        {showingFinalizar ? (
          <motion.div
            key="finalizar-compra-screen"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-36 flex flex-col bg-[#eff1f4] text-[#111827]"
          >
            <StatusBar className="shrink-0 text-[#111827]" />

            {/* Barra superior: Botón circular (<) + Título centrado "Finalizar compra" */}
            <div className="relative flex items-center justify-center px-3.5 pb-2 pt-0.5">
              <button
                type="button"
                aria-label="Volver a ¿Algo más para tu pedido?"
                onClick={() => setShowingFinalizar(false)}
                className="absolute left-3.5 grid size-8 place-items-center rounded-full bg-white/85 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
              >
                <ChevronLeft size={16} strokeWidth={2.3} />
              </button>
              <h3 className="text-[13px] font-bold text-[#111827]">
                Finalizar compra
              </h3>
            </div>

            <div
              onPointerDown={(e) => startDragScroll(e)}
              onClickCapture={preventClickAfterDrag}
              className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3.5 pb-20 pt-1 active:cursor-grabbing"
            >
              {/* Sección: Entrega */}
              <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="text-[12.5px] font-bold text-[#111827]">Entrega</span>
                <span
                  style={{ color: theme.primary }}
                  className="text-[10.5px] font-medium"
                >
                  Cambiar
                </span>
              </div>

              <div className="divide-y divide-slate-100 rounded-[18px] bg-white px-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="flex items-start gap-2.5 py-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#edeff5]">
                    <MapPin size={14} style={{ color: theme.primary }} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-bold text-[#111827]">Casa</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#6b7280]">
                      Calle de los Olivos 214, Col. Jardines del Valle
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 py-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#edeff5]">
                    <Bike size={14} style={{ color: theme.primary }} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-bold text-[#111827]">
                      Hoy · ~20 min
                    </p>
                    <p className="text-[10px] text-[#6b7280]">
                      Entrega a domicilio · 1.4 km
                    </p>
                  </div>
                </div>
              </div>

              {/* Tarjeta: Tu pedido sale de {Negocio} {Sucursal} */}
              <div className="mt-2.5 flex items-center justify-between gap-2.5 rounded-[18px] bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="flex items-start gap-2.5">
                  <Store
                    size={15}
                    style={{ color: theme.primary }}
                    className="mt-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-bold leading-snug text-[#111827]">
                      Tu pedido sale de {theme.brand} {branch}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6b7280]">
                      a 1.4 km · Sucursal {branch}
                    </p>
                  </div>
                </div>
                <span
                  style={{ color: theme.primary }}
                  className="shrink-0 text-[10.5px] font-medium"
                >
                  Cambiar
                </span>
              </div>

              {/* Sección: Tu pedido */}
              <p className="mt-4 mb-1.5 px-1 text-[12.5px] font-bold text-[#111827]">
                Tu pedido
              </p>
              <div className="rounded-[18px] bg-white px-3.5 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="space-y-2.5 py-0.5">
                  {orderItems.map((item) => (
                    <div
                      key={`fin-${item.key}`}
                      className="flex items-center gap-2.5"
                    >
                      <ProductThumb
                        src={item.product.image}
                        alt={item.product.name}
                        className="size-[38px] shrink-0 rounded-[10px]"
                        sizes="48px"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-bold leading-snug text-[#111827]">
                          {item.qty} × {item.product.name}
                        </p>
                        <p className="text-[9.5px] text-[#6b7280]">
                          {item.sizeLabel}
                        </p>
                      </div>
                      <span className="tabular text-[11.5px] font-bold text-[#111827]">
                        {formatMXN(item.unitPrice * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Productos</span>
                    <span className="tabular font-bold text-[#111827]">
                      {formatMXN(orderSummary.total)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Envío</span>
                    <span className="tabular font-bold text-[#111827]">
                      {formatMXN(25)}
                    </span>
                  </div>
                  <p className="text-[9.5px] text-[#6b7280]">
                    Propina: se elige en el siguiente paso
                  </p>
                  <div className="flex items-center justify-between pt-1 text-[13px] font-bold">
                    <span className="text-[#111827]">Total</span>
                    <span className="tabular" style={{ color: theme.primary }}>
                      {formatMXN(orderSummary.total + 25)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sección: Método de pago */}
              <p className="mt-4 mb-1.5 px-1 text-[12.5px] font-bold text-[#111827]">
                Método de pago
              </p>
              <div className="flex items-center justify-between gap-2.5 rounded-[18px] bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[#dcfce7] text-[#15803d]">
                    <Banknote size={15} />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-bold text-[#111827]">
                      Efectivo
                    </p>
                    <p className="text-[10px] text-[#6b7280]">
                      Pagas al recibir tu pedido
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-0.5 text-[10.5px] font-medium">
                  <span style={{ color: theme.primary }}>Cambiar</span>
                  <ChevronRight size={12} className="text-[#6b7280]" />
                </span>
              </div>

              {/* Sección: ¿Con cuánto vas a pagar? */}
              <p className="mt-4 mb-2 px-1 text-[11.5px] font-bold text-[#111827]">
                ¿Con cuánto vas a pagar?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { label: "Pago exacto", amount: null },
                    { label: "$100", amount: 100 },
                    { label: "$200", amount: 200 },
                    { label: "$500", amount: 500 },
                    { label: "Otra cantidad", amount: null },
                  ] as const
                ).map((opt) => {
                  const totalWithShipping = orderSummary.total + 25;
                  const disabled = opt.amount !== null && totalWithShipping > opt.amount;
                  const active = !disabled && cashOption === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        if (!disabled) setCashOption(opt.label);
                      }}
                      style={active ? { backgroundColor: theme.primary } : undefined}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-[10.5px] font-semibold transition-colors",
                        disabled
                          ? "cursor-not-allowed bg-white/55 text-[#6b7280] ring-1 ring-black/[0.04]"
                          : active
                            ? "text-white shadow-2xs"
                            : "bg-white text-[#111827] ring-1 ring-black/[0.06]",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {cashOption === "Otra cantidad" ? (
                <div className="mt-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customCashText}
                    onChange={(e) =>
                      setCustomCashText(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    placeholder="¿Con cuánto?"
                    className="w-full rounded-[15px] bg-white px-3.5 py-2.5 text-[10.5px] text-[#111827] ring-1 ring-black/[0.06] placeholder:text-[#6b7280] focus:outline-none focus:ring-[#111827]/25"
                  />
                </div>
              ) : null}

              {/* Sección: Notas */}
              <p className="mt-4 mb-1.5 px-1 text-[12.5px] font-bold text-[#111827]">
                Notas
              </p>
              <input
                type="text"
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Indicaciones para la entrega o tu pedido"
                className="w-full rounded-[15px] bg-white px-3.5 py-3 text-[10.5px] text-[#111827] ring-1 ring-black/[0.06] placeholder:text-[#6b7280] focus:outline-none focus:ring-[#111827]/25"
              />
            </div>

            {/* Botón fijo inferior: Continuar */}
            <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-[20px] bg-white/95 px-3.5 pb-4 pt-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setShowingPropina(true);
                }}
                style={{ backgroundColor: theme.primary }}
                className="flex h-10 w-full items-center justify-center rounded-[14px] px-4 text-[12.5px] font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
              >
                <span>Continuar</span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- PANTALLA "PROPINA PARA TU REPARTIDOR" (CAPTURA 9.44.08) ---------------- */}
      <AnimatePresence>
        {showingPropina ? (
          <motion.div
            key="propina-screen"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-37 flex flex-col bg-[#eff1f4] text-[#111827]"
          >
            <StatusBar className="shrink-0 text-[#111827]" />

            {/* Barra superior: Botón circular (<) + Título centrado "Propina" */}
            <div className="relative flex items-center justify-center px-3.5 pb-2 pt-0.5">
              <button
                type="button"
                aria-label="Volver a Finalizar compra"
                onClick={() => setShowingPropina(false)}
                className="absolute left-3.5 grid size-8 place-items-center rounded-full bg-white/85 text-[#111827] shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
              >
                <ChevronLeft size={16} strokeWidth={2.3} />
              </button>
              <h3 className="text-[13px] font-bold text-[#111827]">Propina</h3>
            </div>

            <div
              onPointerDown={(e) => startDragScroll(e)}
              onClickCapture={preventClickAfterDrag}
              className="no-scrollbar min-h-0 flex-1 cursor-grab overflow-y-auto px-3.5 pb-20 pt-1.5 active:cursor-grabbing"
            >
              <h4 className="text-[20px] font-bold leading-[1.15] tracking-[-0.02em] text-[#111827]">
                Propina para tu
                <br />
                repartidor
              </h4>
              <p className="mt-1.5 text-[10px] leading-snug text-[#6b7280]">
                El 100 % es para quien lleva tu pedido y es voluntaria. Se calcula
                sobre los {formatMXN(orderSummary.total)} de tus productos, antes de
                descuentos.
              </p>

              {/* Tarjeta ilustrativa del repartidor con corazón */}
              <div className="mt-3 flex h-[108px] items-center justify-center rounded-[18px] bg-[#e5e8f0]">
                <div className="relative grid size-[72px] place-items-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                  <Bike size={32} strokeWidth={2.1} style={{ color: theme.primary }} />
                  <Heart
                    size={14}
                    fill={theme.primary}
                    stroke={theme.primary}
                    className="absolute -right-0.5 top-1"
                  />
                </div>
              </div>

              {/* Encabezado Propina: $0 + Otra cantidad */}
              <div className="mt-3.5 mb-2 flex items-center justify-between px-0.5">
                <span className="tabular text-[12px] font-bold text-[#111827]">
                  Propina: {formatMXN(tipAmount)}
                </span>
                <button
                  type="button"
                  onClick={() => setTipSelection("custom")}
                  style={{ color: theme.primary }}
                  className="text-[10.5px] font-medium"
                >
                  Otra cantidad
                </button>
              </div>

              {/* Pastillas de porcentaje (5%, 10%, 15%, 20% y Sin propina) */}
              <div className="flex flex-wrap gap-1.5">
                {([5, 10, 15, 20] as const).map((pct) => {
                  const active = tipSelection === pct;
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setTipSelection(pct)}
                      style={active ? { backgroundColor: theme.primary } : undefined}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-[10.5px] font-semibold transition-colors",
                        active
                          ? "text-white shadow-2xs"
                          : "bg-white text-[#111827] ring-1 ring-black/[0.06]",
                      )}
                    >
                      {pct} %
                    </button>
                  );
                })}
              </div>

              <div className="mt-1.5">
                <button
                  type="button"
                  onClick={() => setTipSelection("none")}
                  style={
                    tipSelection === "none"
                      ? { backgroundColor: theme.primary }
                      : undefined
                  }
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[10.5px] font-semibold transition-colors",
                    tipSelection === "none"
                      ? "text-white shadow-2xs"
                      : "bg-white text-[#111827] ring-1 ring-black/[0.06]",
                  )}
                >
                  Sin propina
                </button>
              </div>

              {tipSelection === "custom" ? (
                <div className="mt-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customTipText}
                    onChange={(e) =>
                      setCustomTipText(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    placeholder="¿Cuánto quieres dejar?"
                    className="w-full rounded-[15px] bg-white px-3.5 py-2.5 text-[10.5px] text-[#111827] ring-1 ring-black/[0.06] placeholder:text-[#6b7280] focus:outline-none focus:ring-[#111827]/25"
                  />
                </div>
              ) : null}

              {/* Tarjeta blanca: Total */}
              <div className="mt-3.5 flex items-center justify-between rounded-[16px] bg-white px-3.5 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                <span className="text-[12.5px] font-bold text-[#111827]">Total</span>
                <span
                  style={{ color: theme.primary }}
                  className="tabular text-[15px] font-bold"
                >
                  {formatMXN(finalTotalWithTip)}
                </span>
              </div>
            </div>

            {/* Botón fijo inferior: Pedir · $Total al recibir */}
            <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-[20px] bg-white/95 px-3.5 pb-4 pt-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  setShowingPedidoCreado(true);
                }}
                style={{ backgroundColor: theme.primary }}
                className="flex h-10 w-full items-center justify-center rounded-[14px] px-4 text-[12px] font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
              >
                <span className="tabular">
                  Pedir · {formatMXN(finalTotalWithTip)} al recibir
                </span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- PANTALLA "¡PEDIDO CREADO!" (CAPTURA IMG_0190, dura ~2.3 s) ---------------- */}
      <AnimatePresence>
        {showingPedidoCreado ? (
          <motion.div
            key="pedido-creado-screen"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-39 flex flex-col overflow-hidden bg-[#f4f5f8] text-[#111827]"
          >
            <StatusBar className="bg-[#f4f5f8] text-[#111827]" />

            <div className="flex flex-1 flex-col items-center justify-center px-4 pb-8 text-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                style={{ backgroundColor: theme.primary }}
                className="grid size-[60px] place-items-center rounded-[19px] text-white shadow-xs"
              >
                <Check size={28} strokeWidth={2.3} />
              </motion.div>

              <p className="mt-4 text-[17px] font-bold tracking-tight text-[#111827]">
                ¡Pedido creado!
              </p>

              <p className="mt-1.5 text-[10px] font-normal text-[#6b7280]">
                Pedido 261127-0001 · te llevamos al seguimiento
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ---------------- PANTALLA "PEDIDO RECIBIDO" (CAPTURAS 9.45.34 y 9.46.39) ---------------- */}
      <AnimatePresence>
        {showingRecibido ? (
          <motion.div
            key="pedido-recibido-screen"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-38 flex flex-col overflow-hidden bg-[#eef1f5] text-[#111827]"
          >
            {/* Mapa urbano superior de fondo (como en 9.45.34 a.m.) */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[270px] overflow-hidden bg-[#eef1f5]">
              <svg
                viewBox="0 0 262 270"
                className="h-full w-full"
                fill="none"
              >
                {/* Áreas verdes y río */}
                <path
                  d="M0 180 Q60 170 95 215 T195 265 L0 270 Z"
                  fill="#e4efe9"
                />
                <path
                  d="M126 0 C134 55 150 110 158 155 C163 185 130 205 136 270"
                  stroke="#9fd6e6"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {/* Calles secundarias */}
                <g stroke="#d5dce6" strokeWidth="3.5" strokeLinecap="round">
                  <path d="M24 0 L52 110 L20 215" />
                  <path d="M90 0 L95 140" />
                  <path d="M210 0 L185 110 L235 245" />
                  <path d="M0 68 L262 42" />
                  <path d="M0 155 L262 195" />
                  <path d="M75 270 L155 185 L262 215" />
                </g>
                {/* Autopistas principales */}
                <path
                  d="M-10 198 L272 34"
                  stroke="#869ab2"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M-10 198 L272 34"
                  stroke="#b3c2d4"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M152 -10 L248 280"
                  stroke="#b8c4d4"
                  strokeWidth="11"
                  strokeLinecap="round"
                />
                <path
                  d="M152 -10 L248 280"
                  stroke="#dce3ec"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>

              {/* Pin central en el mapa: únicamente el del establecimiento */}
              <div className="absolute left-1/2 top-[132px] -translate-x-1/2 -translate-y-1/2">
                <span className="grid size-9 place-items-center rounded-2xl bg-[#111827] text-white shadow-lg ring-2 ring-white">
                  <Store size={15} />
                </span>
              </div>
            </div>

            {/* StatusBar fija arriba (sobre el mapa) */}
            <StatusBar className="pointer-events-none absolute inset-x-0 top-0 z-30 text-[#111827]" />

            {/* Contenedor con scroll que inicia exactamente en mt-[38px], para que arriba de la pestaña SOLO se vea el mapa */}
            <div
              onPointerDown={(e) => startDragScroll(e)}
              onClickCapture={preventClickAfterDrag}
              className="no-scrollbar relative z-20 mt-[38px] min-h-0 flex-1 cursor-grab overflow-y-auto active:cursor-grabbing"
            >
              {/* Espacio del mapa (172px): la barra interior es sticky hasta que la tarjeta blanca llega y la empuja hacia arriba */}
              <div className="relative z-10 h-[172px]">
                <div className="sticky top-0 flex items-center justify-between gap-1.5 px-3 pb-2 pt-0.5">
                  <button
                    type="button"
                    aria-label="Volver al inicio de la tienda"
                    onClick={() => {
                      setShowingRecibido(false);
                      setShowingPropina(false);
                      setShowingFinalizar(false);
                      setShowingAlgoMas(false);
                      setViewingOrder(false);
                      setAlgoMasDismissed(false);
                      setOrderItems([]);
                    }}
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-white/92 text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.10)] ring-1 ring-black/[0.06] transition-transform active:scale-95"
                  >
                    <ChevronLeft size={16} strokeWidth={2.3} />
                  </button>

                  <span className="truncate rounded-full bg-white/92 px-3 py-1.5 text-[9.5px] font-semibold text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05]">
                    Pedido 261127-0001
                  </span>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/92 px-2.5 py-1.5 text-[10px] font-bold text-[#111827] shadow-[0_2px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05]">
                    <LifeBuoy size={12} strokeWidth={2.2} />
                    <span>Ayuda</span>
                  </span>
                </div>
              </div>

              <div className="relative z-20 min-h-full rounded-t-[24px] bg-[#f4f5f8] px-3.5 pb-7 shadow-[0_-6px_24px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05]">
                {/* Barrita superior horizontal sola (sin fondo detrás) que queda posada abajo del borde superior cuando subes la pestaña */}
                <div className="pointer-events-none sticky top-0 z-30 flex justify-center pb-1.5 pt-2.5">
                  <div
                    aria-hidden
                    className="h-1 w-9 rounded-full bg-black/25"
                  />
                </div>

                {/* Estado del pedido + En vivo */}
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-medium text-[#6b7280]">
                    Estado del pedido
                  </span>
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
                </div>

                <h3 className="mt-1 text-[19px] font-bold leading-tight text-[#111827]">
                  Pedido recibido
                </h3>
                <p className="mt-1 text-[10.5px] leading-snug text-[#6b7280]">
                  {theme.brand} {branch} está revisando tu pedido y lo confirmará en
                  un momento
                </p>

                {/* Barra de 5 etapas: Recibido | Preparando | En camino | Llegando | Entregado */}
                <div className="mt-3 grid grid-cols-5 gap-1">
                  {(
                    [
                      "Recibido",
                      "Preparando",
                      "En camino",
                      "Llegando",
                      "Entregado",
                    ] as const
                  ).map((stepLabel, idx) => {
                    const active = idx === 0;
                    return (
                      <div key={stepLabel}>
                        <span
                          aria-hidden
                          style={active ? { backgroundColor: theme.primary } : undefined}
                          className={cn(
                            "block h-1 rounded-full",
                            !active && "bg-black/10",
                          )}
                        />
                        <span
                          style={active ? { color: theme.primary } : undefined}
                          className={cn(
                            "mt-1 block truncate text-[8.5px]",
                            active ? "font-bold" : "font-medium text-[#6b7280]",
                          )}
                        >
                          {stepLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Recuadro gris: Código de entrega (2 3 4 3) */}
                <div className="mt-3 rounded-[18px] bg-[#e4e6eb] p-3">
                  <div className="flex items-center gap-1.5">
                    <KeyRound size={12} style={{ color: theme.primary }} />
                    <span className="text-[11.5px] font-bold text-[#111827]">
                      Código de entrega
                    </span>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    {["2", "3", "4", "3"].map((digit, idx) => (
                      <span
                        key={idx}
                        className="tabular grid h-7 w-9 place-items-center rounded-full bg-white text-[13px] font-bold text-[#111827] shadow-2xs ring-1 ring-black/[0.06]"
                      >
                        {digit}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[9.5px] leading-snug text-[#111827]">
                    Dile este código a tu repartidor cuando recibas tu pedido.
                  </p>
                </div>

                {/* Sección: Tu pedido (como en 9.46.39 a.m.) */}
                <p className="mt-4 mb-2 text-[12.5px] font-bold text-[#111827]">
                  Tu pedido
                </p>
                <div className="space-y-2.5">
                  {orderItems.map((item) => (
                    <div
                      key={`rec-${item.key}`}
                      className="flex items-center gap-2.5"
                    >
                      <ProductThumb
                        src={item.product.image}
                        alt={item.product.name}
                        className="size-[38px] shrink-0 rounded-[10px]"
                        sizes="48px"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-bold leading-snug text-[#111827]">
                          {item.qty} × {item.product.name}
                        </p>
                        <p className="text-[9.5px] text-[#6b7280]">
                          {item.sizeLabel}
                        </p>
                      </div>
                      <span className="tabular text-[11.5px] font-bold text-[#111827]">
                        {formatMXN(item.unitPrice * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Desglose de cobro */}
                <div className="mt-2.5 space-y-1.5 border-t border-slate-200 pt-2.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Productos</span>
                    <span className="tabular font-bold text-[#111827]">
                      {formatMXN(orderSummary.total)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6b7280]">Envío</span>
                    <span className="tabular font-bold text-[#111827]">
                      {formatMXN(25)}
                    </span>
                  </div>
                  {tipAmount > 0 ? (
                    <div className="flex items-center justify-between">
                      <span className="text-[#6b7280]">Propina</span>
                      <span className="tabular font-bold text-[#111827]">
                        {formatMXN(tipAmount)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between pt-1 text-[13.5px] font-bold">
                    <span className="text-[#111827]">Total</span>
                    <span className="tabular" style={{ color: theme.primary }}>
                      {formatMXN(finalTotalWithTip)}
                    </span>
                  </div>
                </div>

                {/* Sección: Entrega (abajo en 9.46.39 a.m.) */}
                <p className="mt-4 mb-2 text-[12.5px] font-bold text-[#111827]">
                  Entrega
                </p>
                <div className="divide-y divide-black/[0.07] rounded-[18px] bg-[#e4e6eb] px-3">
                  <div className="flex items-start gap-2.5 py-2.5">
                    <MapPin
                      size={14}
                      style={{ color: theme.primary }}
                      className="mt-0.5 shrink-0"
                    />
                    <p className="text-[10.5px] leading-snug text-[#6b7280]">
                      Casa · Calle de los Olivos 214, Col. Jardines del Valle
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 py-2.5">
                    <Banknote
                      size={14}
                      style={{ color: theme.primary }}
                      className="shrink-0"
                    />
                    <div>
                      <p className="text-[10px] text-[#6b7280]">
                        Pago en efectivo al recibir
                      </p>
                      <p className="text-[11px] font-bold text-[#111827]">
                        {cashOption === "Otra cantidad" && customCashText
                          ? formatMXN(Number(customCashText))
                          : cashOption}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bloque final: Ayuda con este pedido + Pie de folio y fecha (8.13.50 a.m.) */}
                <div className="mt-3 flex items-center justify-between gap-2.5 rounded-[18px] bg-[#e4e6eb] p-3">
                  <LifeBuoy
                    size={15}
                    style={{ color: theme.primary }}
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-bold text-[#111827]">
                      Ayuda con este pedido
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#6b7280]">
                      Cancelar, algo salió mal o hablar con la sucursal
                    </p>
                  </div>
                  <ChevronRight size={13} className="shrink-0 text-[#6b7280]" />
                </div>

                <p className="mt-3.5 text-center text-[9.5px] text-[#6b7280]">
                  Pedido 261127-0001 · 27 de noviembre, 8:10 a.m.
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ProductListRow({
  product,
  brandColor,
  onSelect,
}: {
  product: Product;
  brandColor: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full items-center justify-between gap-2.5 py-2.5 text-left transition-opacity hover:opacity-90"
    >
      <div className="min-w-0 flex-1 pr-1">
        <p className="truncate text-[12.5px] font-bold leading-snug text-[#111827]">
          {product.name}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#6b7280]">
          {product.description}
        </p>
        <p className="tabular mt-1.5 text-[11.5px] font-bold text-[#111827]">
          {formatMXN(product.price)}
        </p>
      </div>

      <div className="relative shrink-0">
        <ProductThumb
          src={product.image}
          alt={product.name}
          className="size-[54px] rounded-[12px]"
          sizes="72px"
        />
        <span
          aria-hidden
          style={{ backgroundColor: brandColor }}
          className="absolute -bottom-1 -right-1 grid size-[22px] place-items-center rounded-full text-white shadow-xs ring-2 ring-white"
        >
          <Plus size={12} strokeWidth={2.2} />
        </span>
      </div>
    </button>
  );
}

/* ============================================================================
   ÍCONOS NATIVOS FIELES A LAS CAPTURAS DE LA APP (SF Symbols / iOS)
============================================================================ */

/** Barra de estado iOS idéntica a las capturas (12:27, puntos de señal, Wi-Fi y batería sólida) */
function IosStatusBar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex h-[38px] items-end justify-between px-5 pb-1.5 text-[11px] font-semibold",
        className,
      )}
    >
      <span className="tabular tracking-tight">12:27</span>
      <span className="flex items-center gap-1.5">
        {/* 4 puntos de señal celular estilo iOS */}
        <svg width="13" height="8" viewBox="0 0 13 8" fill="currentColor">
          <circle cx="1.5" cy="6.5" r="1.1" opacity="0.35" />
          <circle cx="4.8" cy="6.5" r="1.1" opacity="0.35" />
          <circle cx="8.1" cy="6.5" r="1.1" opacity="0.35" />
          <circle cx="11.4" cy="6.5" r="1.1" opacity="0.35" />
        </svg>
        {/* Wi-Fi iOS */}
        <svg width="12" height="9" viewBox="0 0 16 12" fill="currentColor">
          <path d="M8 9.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm-3.6-2.1a5.2 5.2 0 0 1 7.2 0l1.2-1.2a6.9 6.9 0 0 0-9.6 0l1.2 1.2Zm-2.5-2.5a8.8 8.8 0 0 1 12.2 0l1.2-1.2a10.5 10.5 0 0 0-14.6 0l1.2 1.2Z" />
        </svg>
        {/* Batería sólida iOS */}
        <svg width="18" height="9" viewBox="0 0 25 12" fill="none">
          <rect
            x="0.75"
            y="0.75"
            width="21"
            height="10.5"
            rx="3"
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          <rect x="2.2" y="2.2" width="14.5" height="7.6" rx="1.8" fill="currentColor" />
          <path d="M23 4.2v3.6a1.8 1.8 0 0 0 0-3.6Z" fill="currentColor" fillOpacity="0.4" />
        </svg>
      </span>
    </div>
  );
}

/** Ícono de bolsa rellena para "Ver pedido" (con asa superior y sonrisa blanca interior) */
function VerPedidoBagIcon({ color }: { color: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M7 6V5a3 3 0 0 1 6 0v1"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="3.5" y="6" width="13" height="11.5" rx="3" fill={color} />
      <path
        d="M7.3 9.5a2.7 2.7 0 0 0 5.4 0"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Ícono de Inicio (casa rellena con alero, chimenea y puerta blanca, idéntico a captura) */
function InicioHouseIcon({ color }: { color: string }) {
  return (
    <svg width="16" height="15" viewBox="0 0 22 20" fill="none" aria-hidden>
      <path
        d="M11 1.8 1.8 9.6a.75.75 0 0 0 .98 1.14L4 9.7v7.5c0 .9.7 1.6 1.6 1.6h3.6v-5.2h3.6v5.2h3.6c.9 0 1.6-.7 1.6-1.6V9.7l1.22 1.04a.75.75 0 0 0 .98-1.14L17.5 7V3.2h-2.3v1.85L11 1.8Z"
        fill={color}
      />
    </svg>
  );
}

/** Ícono de Promociones (etiqueta inclinada hacia arriba-derecha con perforación circular) */
function PromocionesTagIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M10.5 2.5h5.8c.66 0 1.2.54 1.2 1.2v5.8c0 .32-.13.63-.35.85l-7.6 7.6a1.4 1.4 0 0 1-1.98 0L2.45 12.83a1.4 1.4 0 0 1 0-1.98l7.2-7.99c.23-.23.53-.36.85-.36Z"
        stroke="#111827"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="14.2" cy="5.8" r="1.2" fill="#111827" />
    </svg>
  );
}

/** Ícono de Pedidos (bolsa rectangular limpia en línea, sin curva interior) */
function PedidosBagIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M7.2 6V4.8a2.8 2.8 0 0 1 5.6 0V6"
        stroke="#111827"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <rect
        x="4.2"
        y="6"
        width="11.6"
        height="11.2"
        rx="2.2"
        stroke="#111827"
        strokeWidth="1.6"
      />
    </svg>
  );
}
