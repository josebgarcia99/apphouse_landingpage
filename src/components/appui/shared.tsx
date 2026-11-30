"use client";

import { BatteryFull, Minus, MousePointerClick, Plus, Signal, Wifi } from "lucide-react";
import { motion } from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { SmartImage } from "@/components/ui/SmartImage";
import { STATUS_META, type OrderStatus } from "@/data/orders";
import type { AppTheme } from "@/data/sectors";
import { cn } from "@/lib/utils";

/** Convierte la identidad de una app de ejemplo en variables CSS. */
export function themeVars(theme: AppTheme): CSSProperties {
  return {
    "--app-bg": theme.bg,
    "--app-surface": theme.surface,
    "--app-text": theme.text,
    "--app-muted": theme.muted,
    "--app-line": theme.line,
    "--app-primary": theme.primary,
    "--app-on-primary": theme.onPrimary,
    "--app-header": theme.header,
    "--app-on-header": theme.onHeader,
  } as CSSProperties;
}

/** Identidad de las herramientas propias de Apphouse (gestión y repartidores). */
export const apphouseTheme: AppTheme = {
  brand: "Apphouse",
  tagline: "Gestión",
  monogram: "A",
  bg: "#0d1211",
  surface: "#171e1d",
  text: "#f7f5f0",
  muted: "#9aa39e",
  line: "rgba(247,245,240,0.09)",
  primary: "#43d7bd",
  onPrimary: "#08100f",
  header: "#0d1211",
  onHeader: "#f7f5f0",
};

export function StatusBar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("flex h-[40px] items-end justify-between px-6 pb-1.5 text-[11px] font-semibold", className)}
    >
      <span className="tabular">9:41</span>
      <span className="flex items-center gap-1">
        <Signal size={11} strokeWidth={2.6} />
        <Wifi size={11} strokeWidth={2.6} />
        <BatteryFull size={15} strokeWidth={2} />
      </span>
    </div>
  );
}

type ProductThumbProps = { src: string; alt?: string; className?: string; sizes?: string };

/** Fotografía de producto con respaldo si el archivo no existe. */
export function ProductThumb({ src, alt = "", className, sizes = "96px" }: ProductThumbProps) {
  return (
    <span className={cn("pointer-events-none relative block shrink-0 overflow-hidden bg-[var(--app-line)]", className)}>
      <SmartImage
        src={src}
        alt={alt}
        sizes={sizes}
        quality={60}
        fallbackClassName="bg-[linear-gradient(135deg,var(--app-line),transparent)]"
      />
    </span>
  );
}

type QtyControlProps = {
  qty: number;
  name: string;
  onAdd: () => void;
  onRemove: () => void;
  size?: "sm" | "md";
};

/** Botón «+» que se convierte en selector de cantidad al agregar el producto. */
export function QtyControl({ qty, name, onAdd, onRemove, size = "md" }: QtyControlProps) {
  const dimension = size === "sm" ? "size-6" : "size-7";
  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Agregar ${name}`}
        className={cn(
          dimension,
          "grid shrink-0 place-items-center rounded-full bg-[var(--app-primary)] text-[var(--app-on-primary)] transition-transform duration-200 hover:scale-110 active:scale-95",
        )}
      >
        <Plus size={14} strokeWidth={2.8} />
      </button>
    );
  }
  return (
    <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--app-line)] p-0.5">
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar una unidad de ${name}`}
        className={cn(dimension, "grid place-items-center rounded-full text-[var(--app-text)] transition-colors hover:bg-[var(--app-line)]")}
      >
        <Minus size={12} strokeWidth={2.8} />
      </button>
      <span aria-live="polite" className="tabular min-w-3.5 text-center text-[11px] font-bold">
        {qty}
      </span>
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Agregar otra unidad de ${name}`}
        className={cn(dimension, "grid place-items-center rounded-full bg-[var(--app-primary)] text-[var(--app-on-primary)]")}
      >
        <Plus size={12} strokeWidth={2.8} />
      </button>
    </span>
  );
}

const pillTones = {
  light: {
    new: "bg-terra/18 text-terra-700",
    active: "bg-teal/15 text-teal-700",
    done: "bg-sage/20 text-sage-700",
    bad: "bg-[#c2413a]/12 text-[#9b2c25]",
  },
  dark: {
    new: "bg-terra/20 text-terra",
    active: "bg-aqua/15 text-aqua",
    done: "bg-white/10 text-stone",
    bad: "bg-[#e5675f]/15 text-[#f29b94]",
  },
} as const;

type StatusPillProps = { status: OrderStatus; surface?: "light" | "dark"; className?: string };

export function StatusPill({ status, surface = "light", className }: StatusPillProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold",
        pillTones[surface][meta.tone],
        className,
      )}
    >
      {meta.tone === "new" ? <span aria-hidden className="size-1.5 rounded-full bg-current" /> : null}
      {meta.label}
    </span>
  );
}

const StepHintScopeContext = createContext<boolean>(true);

/**
 * Controla si las pastillas "Siguiente paso" dentro de un dispositivo deben mostrarse
 * (por ejemplo, entre App y Panel Web solo se muestra en el dispositivo activo al frente).
 */
export function StepHintScope({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <StepHintScopeContext.Provider value={active}>
      {children}
    </StepHintScopeContext.Provider>
  );
}

type NextStepPillProps = {
  /** Dirección hacia donde apunta la flechita centrada ("down" = pastilla arriba del botón, "up" = debajo). */
  direction?: "down" | "up";
  label?: string;
  className?: string;
};

/**
 * Pastilla flotante animada ("Siguiente paso") del mismo tamaño y diseño que "¡Pruébala aquí!".
 * Se proyecta mediante portal en la capa superior de la sección para que la flechita quede
 * siempre centrada respecto al botón aunque la pastilla sobresalga del borde del celular.
 */
export function NextStepPill({
  direction = "down",
  label = "Siguiente paso",
  className,
}: NextStepPillProps) {
  const isScopeActive = useContext(StepHintScopeContext);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPortalRoot(document.getElementById("tools-step-pill-layer"));
  }, []);

  useEffect(() => {
    if (!isScopeActive || !portalRoot) return;
    let rafId = 0;

    const syncPosition = () => {
      const anchor = anchorRef.current;
      const wrapper = wrapperRef.current;
      if (anchor && wrapper) {
        const rects = anchor.getClientRects();
        if (rects.length === 0) {
          wrapper.style.display = "none";
        } else {
          const anchorRect = anchor.getBoundingClientRect();
          const layerRect = portalRoot.getBoundingClientRect();
          const screenEl = anchor.closest("[data-device-screen]");
          let verticallyVisible = true;
          if (screenEl) {
            const sRect = screenEl.getBoundingClientRect();
            verticallyVisible =
              anchorRect.top >= sRect.top + 16 && anchorRect.bottom <= sRect.bottom - 6;
          }

          const x = Math.round(anchorRect.left - layerRect.left);
          const y = Math.round(
            anchorRect.top - layerRect.top + (direction === "up" ? 7 : -7),
          );

          wrapper.style.display = "block";
          wrapper.style.left = `${x}px`;
          wrapper.style.top = `${y}px`;
          wrapper.style.opacity = verticallyVisible ? "1" : "0";
        }
      }
      rafId = window.requestAnimationFrame(syncPosition);
    };

    syncPosition();
    return () => window.cancelAnimationFrame(rafId);
  }, [isScopeActive, portalRoot, direction]);

  if (!isScopeActive) return null;

  return (
    <>
      <span
        ref={anchorRef}
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-1/2 h-0 w-0",
          direction === "up" ? "bottom-0" : "top-0",
          className,
        )}
      />
      {portalRoot
        ? createPortal(
            <div
              ref={wrapperRef}
              style={{
                display: "none",
                position: "absolute",
                transform:
                  direction === "up"
                    ? "translate(-50%, 0%)"
                    : "translate(-50%, -100%)",
              }}
              className="pointer-events-none z-40 select-none transition-opacity duration-150"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{
                  opacity: 1,
                  y: direction === "up" ? [0, 6, 0] : [0, -6, 0],
                  scale: [1, 1.04, 1],
                }}
                transition={{
                  opacity: { duration: 0.18 },
                  y: { duration: 1.7, repeat: Infinity, ease: "easeInOut" },
                  scale: { duration: 1.7, repeat: Infinity, ease: "easeInOut" },
                }}
                className={cn(
                  "relative inline-flex items-center",
                  direction === "down" ? "flex-col" : "flex-col-reverse",
                )}
              >
                <div className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#2dd4bf]/75 bg-white px-4 py-2 text-[0.82rem] font-bold text-[#1e56a0] shadow-[0_10px_24px_rgba(15,23,42,0.28),0_0_16px_rgba(45,212,191,0.45)]">
                  <MousePointerClick size={16} className="shrink-0 text-[#1995ad]" />
                  <span>{label}</span>
                </div>

                <span
                  aria-hidden
                  className={cn(
                    "z-20 size-3 self-center rotate-45 bg-white",
                    direction === "down"
                      ? "-mt-[7px] border-b border-r border-[#2dd4bf]/75"
                      : "-mb-[7px] border-l border-t border-[#2dd4bf]/75",
                  )}
                />
              </motion.div>
            </div>,
            portalRoot,
          )
        : null}
    </>
  );
}
