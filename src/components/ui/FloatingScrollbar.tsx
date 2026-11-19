"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Barra de desplazamiento flotante sobre fondo 100% transparente:
 * - En reposo (`0% 0%`): muestra del 0% al 60% del degradado (#1e56a0 -> #1995ad).
 * - En hover o mientras se mantiene presionado el clic (`isDragging`, incluso si el
 *   cursor se aleja de la barra): mantiene el degradado del 40% al 100% (#1995ad -> #2dd4bf)
 *   y el glow luminoso activo.
 */
export function FloatingScrollbar() {
  const [thumb, setThumb] = useState({ top: 0, height: 0, visible: false });
  const [isDragging, setIsDragging] = useState(false);
  const draggingRef = useRef<{ startY: number; startScroll: number } | null>(null);

  useEffect(() => {
    const getHeaderOffset = () => {
      const header = document.querySelector("header");
      return (header ? Math.round(header.getBoundingClientRect().height) : 73) + 6;
    };

    const update = () => {
      const doc = document.documentElement;
      const winH = window.innerHeight;
      const scrollH = doc.scrollHeight;
      if (scrollH <= winH + 2) {
        setThumb((prev) => (prev.visible ? { top: 0, height: 0, visible: false } : prev));
        return;
      }
      const topOffset = getHeaderOffset();
      const bottomPad = 6;
      const trackH = Math.max(80, winH - topOffset - bottomPad);
      const height = Math.max(48, Math.round((winH / scrollH) * trackH));
      const maxScroll = scrollH - winH;
      const maxTop = trackH - height;
      const top = topOffset + Math.round((window.scrollY / maxScroll) * maxTop);
      setThumb({ top, height, visible: true });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(document.body);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = draggingRef.current;
      if (!drag) return;
      const doc = document.documentElement;
      const winH = window.innerHeight;
      const scrollH = doc.scrollHeight;
      const header = document.querySelector("header");
      const topOffset = (header ? Math.round(header.getBoundingClientRect().height) : 73) + 6;
      const bottomPad = 6;
      const trackH = Math.max(80, winH - topOffset - bottomPad);
      const thumbH = Math.max(48, Math.round((winH / scrollH) * trackH));
      const maxTop = Math.max(1, trackH - thumbH);
      const maxScroll = scrollH - winH;
      const deltaY = e.clientY - drag.startY;
      const nextScroll = drag.startScroll + (deltaY / maxTop) * maxScroll;
      window.scrollTo({ top: nextScroll, behavior: "instant" as ScrollBehavior });
    };

    const stopDragging = () => {
      if (!draggingRef.current) return;
      draggingRef.current = null;
      setIsDragging(false);
      document.body.style.userSelect = "";
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    window.addEventListener("blur", stopDragging);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
      window.removeEventListener("blur", stopDragging);
    };
  }, []);

  if (!thumb.visible) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-y-0 right-1.5 z-[70] w-2 bg-transparent"
    >
      <div
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = { startY: e.clientY, startScroll: window.scrollY };
          setIsDragging(true);
          document.body.style.userSelect = "none";
        }}
        style={{
          height: `${thumb.height}px`,
          transform: `translate3d(0, ${thumb.top}px, 0)`,
        }}
        className={cn(
          "pointer-events-auto w-2 rounded-full bg-[linear-gradient(180deg,#1e56a0_0%,#1995ad_50%,#2dd4bf_100%)] bg-[length:100%_166.67%] transition-[background-position,box-shadow,opacity] duration-300 ease-in-out",
          isDragging
            ? "cursor-grabbing bg-[position:0%_100%] opacity-100 shadow-[0_0_16px_2px_rgba(45,212,191,0.75)]"
            : "cursor-grab bg-[position:0%_0%] opacity-90 shadow-[0_2px_8px_rgba(25,149,173,0.35)] hover:bg-[position:0%_100%] hover:opacity-100 hover:shadow-[0_0_16px_2px_rgba(45,212,191,0.75)]",
        )}
      />
    </div>
  );
}
