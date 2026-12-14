"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Barra de desplazamiento flotante con colores planos oficiales de Ponte al Pedo
 * (cero degradados y cero glows).
 */
export function FloatingScrollbar() {
  const [thumb, setThumb] = useState({ top: 0, height: 0, visible: false });
  const [isDragging, setIsDragging] = useState(false);
  const draggingRef = useRef<{ startY: number; startScroll: number } | null>(null);

  useEffect(() => {
    const getHeaderOffset = () => {
      const header = document.querySelector("header");
      return (header ? Math.round(header.getBoundingClientRect().height) : 76) + 6;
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
      const topOffset = (header ? Math.round(header.getBoundingClientRect().height) : 76) + 6;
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
      className="pointer-events-none fixed inset-y-0 right-1.5 z-[70] w-2.5 bg-transparent"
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
          "pointer-events-auto w-2.5 rounded-full border border-[#1b1433] transition-colors duration-200",
          isDragging
            ? "cursor-grabbing bg-[#fbd304]"
            : "cursor-grab bg-[#f62566] hover:bg-[#fbd304]",
        )}
      />
    </div>
  );
}
