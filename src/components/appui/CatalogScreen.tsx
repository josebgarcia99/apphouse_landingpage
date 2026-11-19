"use client";

import { ChevronDown, Minus, Plus, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";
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
};

const IOS_FONT_STYLE: CSSProperties = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  letterSpacing: "-0.012em",
};

/**
 * Simulación interactiva fiel a las capturas reales de la app cliente de Apphouse.
 */
export function CatalogScreen({ sector, onAdd, onInteract }: CatalogScreenProps) {
  const { theme, products, categories, userName, branch, sizes } = sector;

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [detailQty, setDetailQty] = useState(1);
  const [orderSummary, setOrderSummary] = useState<{ count: number; total: number }>({
    count: 0,
    total: 0,
  });

  useEffect(() => {
    setSelectedCategory(null);
    setSelectedProduct(null);
    setSizeIndex(0);
    setDetailQty(1);
    setOrderSummary({ count: 0, total: 0 });
  }, [sector.id]);

  const openProduct = (product: Product) => {
    onInteract?.();
    setSelectedProduct(product);
    setSizeIndex(0);
    setDetailQty(1);
  };

  const activeSize = sizes[sizeIndex] ?? sizes[0] ?? { id: "base", label: "Chica", extra: 0 };
  const detailUnitPrice = selectedProduct ? selectedProduct.price + activeSize.extra : 0;
  const detailTotal = detailUnitPrice * detailQty;

  const handleConfirmAdd = () => {
    if (!selectedProduct) return;
    setOrderSummary((prev) => ({
      count: prev.count + detailQty,
      total: prev.total + detailTotal,
    }));
    for (let i = 0; i < detailQty; i++) {
      onAdd(selectedProduct.id);
    }
    setSelectedProduct(null);
  };

  // 3. En Destacados dejamos únicamente 2 tarjetas
  const featuredProducts = products.slice(0, 2);
  const filteredProducts = selectedCategory
    ? products.filter((item) => item.category === selectedCategory)
    : products;

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden bg-[#eff1f4] text-[#111827] select-none"
      style={{ ...themeVars(theme), ...IOS_FONT_STYLE }}
    >
      {/* ---------------- VISTA PRINCIPAL ---------------- */}
      <StatusBar className="shrink-0 text-[#111827]" />

      <div
        tabIndex={0}
        role="group"
        aria-label={`Catálogo interactivo de ${theme.brand}`}
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-[114px]"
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
                  onInteract?.();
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
              <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-3.5">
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

      {/* 4. Recuadro flotante "Ver pedido" + Menú inferior con los íconos exactos de las capturas */}
      <div className="pointer-events-none absolute inset-x-2.5 bottom-3.5 z-20 flex flex-col gap-1.5">
        <AnimatePresence>
          {orderSummary.count > 0 ? (
            <motion.div
              key="ver-pedido-bar"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-auto flex cursor-default items-center justify-between rounded-full bg-white/95 px-3.5 py-2 shadow-[0_4px_16px_rgba(0,0,0,0.10)] ring-1 ring-black/[0.06] backdrop-blur-md"
            >
              <span className="flex items-center gap-2 text-[11.5px] font-bold text-[#111827]">
                <VerPedidoBagIcon color={theme.primary} />
                <span>Ver pedido</span>
              </span>
              <span className="tabular text-[11.5px] font-bold text-[#111827]">
                {orderSummary.count} · {formatMXN(orderSummary.total)}
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Menú inferior demostrativo (Inicio, Promociones, Pedidos, Cuenta) */}
        <div className="pointer-events-auto grid cursor-default grid-cols-4 items-center rounded-full bg-white/92 p-1 shadow-[0_6px_20px_rgba(0,0,0,0.10)] ring-1 ring-black/[0.06] backdrop-blur-md">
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
            className="absolute inset-0 z-30 flex flex-col text-[#141210]"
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

            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3.5 pb-20 pt-0.5">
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
