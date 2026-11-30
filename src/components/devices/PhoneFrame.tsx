"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type PhoneFrameProps = {
  children: ReactNode;
  /** Nombre accesible del dispositivo, p. ej. "Aplicación para clientes". */
  label: string;
  className?: string;
  /** Factor de escala del dispositivo completo (1 = 280 px de ancho). Admite una variable CSS. */
  zoom?: number | string;
};

/**
 * Intercepta la rueda del ratón sobre cualquier zona del dispositivo para que
 * NUNCA mueva la página principal y siempre desplace únicamente el contenido
 * activo dentro de la simulación.
 */
export function useContainDeviceWheel(frameRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const frameEl = frameRef.current;
    if (!frameEl) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const factor = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 300 : 1;
      const dx = e.deltaX * factor;
      const dy = e.deltaY * factor;

      const target = e.target as HTMLElement | null;

      // 1. Si hay desplazamiento horizontal sobre un carrusel horizontal
      if (Math.abs(dx) > Math.abs(dy) && target) {
        const hEl = target.closest<HTMLElement>("[data-hscroll], .overflow-x-auto");
        if (hEl && frameEl.contains(hEl)) {
          hEl.scrollLeft += dx;
          return;
        }
      }

      // 2. Buscar contenedor vertical desplazable ancestro del cursor
      let vEl: HTMLElement | null = null;
      let node = target;
      while (node && node !== frameEl) {
        const style = window.getComputedStyle(node);
        if (
          (style.overflowY === "auto" || style.overflowY === "scroll") &&
          node.scrollHeight > node.clientHeight
        ) {
          vEl = node;
          break;
        }
        node = node.parentElement;
      }

      // 3. Si el cursor está sobre una barra fija, mapa o borde sin scroll propio,
      // redirigimos el scroll al contenedor activo (el último .overflow-y-auto montado)
      if (!vEl) {
        const candidates = Array.from(
          frameEl.querySelectorAll<HTMLElement>(".overflow-y-auto"),
        );
        for (let i = candidates.length - 1; i >= 0; i--) {
          const candidate = candidates[i];
          if (candidate.scrollHeight > candidate.clientHeight) {
            vEl = candidate;
            break;
          }
        }
        // Si aún no hay overflow pero existe un contenedor .overflow-y-auto, lo tomamos
        if (!vEl && candidates.length > 0) {
          vEl = candidates[candidates.length - 1];
        }
      }

      if (vEl && dy !== 0) {
        vEl.scrollTop += dy;
      }
    };

    frameEl.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => {
      frameEl.removeEventListener("wheel", onWheel, { capture: true });
    };
  }, [frameRef]);
}

/**
 * Teléfono dibujado con CSS. Las pantallas se diseñan para 262 × 572 px;
 * `zoom` escala todo el dispositivo sin alterar esas medidas internas.
 */
export function PhoneFrame({ children, label, className, zoom }: PhoneFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  useContainDeviceWheel(frameRef);

  return (
    <div
      ref={frameRef}
      role="group"
      aria-label={label}
      className={cn("relative w-[280px] shrink-0 overscroll-contain", className)}
      style={zoom ? { zoom } : undefined}
    >
      {/* Botones laterales */}
      <span aria-hidden className="absolute -left-[2px] top-[104px] h-7 w-[3px] rounded-l bg-[#2a2f2e]" />
      <span aria-hidden className="absolute -left-[2px] top-[146px] h-12 w-[3px] rounded-l bg-[#2a2f2e]" />
      <span aria-hidden className="absolute -right-[2px] top-[132px] h-16 w-[3px] rounded-r bg-[#2a2f2e]" />

      <div className="relative h-[590px] rounded-[46px] bg-[#0c0f0f] p-[9px] shadow-[0_0_0_1px_rgba(255,255,255,0.1),inset_0_0_0_2px_rgba(255,255,255,0.05),0_40px_70px_-30px_rgba(0,0,0,0.75)]">
        <div
          data-device-screen
          className="relative h-full w-full overflow-hidden rounded-[37px] bg-black"
        >
          {children}
          {/* Isla */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[9px] z-40 h-[21px] w-[78px] -translate-x-1/2 rounded-full bg-black"
          />
          {/* Indicador inferior */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-[6px] left-1/2 z-40 h-1 w-[92px] -translate-x-1/2 rounded-full bg-white/35 mix-blend-difference"
          />
        </div>
      </div>
    </div>
  );
}
