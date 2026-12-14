"use client";

import { Lock } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useContainDeviceWheel } from "./PhoneFrame";

type BrowserFrameProps = {
  children: ReactNode;
  label: string;
  /** Texto ilustrativo de la barra de direcciones. */
  address?: string;
  className?: string;
};

/** Ventana de escritorio para el panel administrativo. */
export function BrowserFrame({
  children,
  label,
  address = "Panel de establecimientos / pedidos",
  className,
}: BrowserFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  useContainDeviceWheel(frameRef);

  return (
    <div
      ref={frameRef}
      role="group"
      aria-label={label}
      className={cn(
        "flex flex-col overflow-hidden rounded-[18px] bg-[#1b1433] shadow-[0_0_0_1px_rgba(246,242,249,0.12),0_32px_60px_-28px_rgba(27,20,51,0.75)] overscroll-contain",
        className,
      )}
    >
      <div aria-hidden className="flex h-9 shrink-0 items-center gap-3 px-3.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#f62566]" />
          <span className="size-2.5 rounded-full bg-[#fbd304]" />
          <span className="size-2.5 rounded-full bg-[#6c25c7]" />
        </span>
        <span className="mx-auto flex h-[22px] min-w-0 max-w-[70%] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#6c25c7]/35 px-3 text-[10.5px] text-[#f6f2f9]/80">
          <Lock size={9} />
          <span className="truncate">{address}</span>
        </span>
        <span className="w-[42px]" />
      </div>
      <div
        data-device-screen
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        {children}
      </div>
    </div>
  );
}
