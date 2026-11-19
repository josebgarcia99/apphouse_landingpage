import { MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";

type DemoBadgeProps = {
  children?: string;
  tone?: "dark" | "light";
  interactive?: boolean;
  className?: string;
};

/**
 * Insignia con indicador animado de pulso y destello suave para señalar que
 * una sección o control es interactivo (clickeable).
 */
export function DemoBadge({
  children = "Sección interactiva · Haz clic para probar",
  tone = "light",
  interactive = true,
  className,
}: DemoBadgeProps) {
  return (
    <span
      className={cn(
        "shimmer-subtle inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.1em] shadow-xs",
        tone === "dark"
          ? "border border-[#2dd4bf]/35 bg-[#0f172a]/90 text-[#2dd4bf]"
          : "border border-[#1995ad]/35 bg-[#f0fdfa] text-[#1e56a0]",
        className,
      )}
    >
      <span className="relative flex size-2.5 shrink-0">
        <span
          aria-hidden
          className="motion-ambient absolute inset-0 animate-pulse-ring rounded-full bg-[#2dd4bf]"
        />
        <span aria-hidden className="relative size-2.5 rounded-full bg-[#1995ad]" />
      </span>
      <span>{children}</span>
      {interactive ? <MousePointerClick size={13} className="shrink-0 text-[#1995ad]" aria-hidden /> : null}
    </span>
  );
}
