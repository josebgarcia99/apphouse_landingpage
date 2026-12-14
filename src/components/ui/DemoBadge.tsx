import { MousePointerClick } from "lucide-react";
import { cn } from "@/lib/utils";

type DemoBadgeProps = {
  children?: string;
  tone?: "dark" | "light";
  interactive?: boolean;
  className?: string;
};

export function DemoBadge({
  children = "Interactivo · Pícale para probar",
  tone = "light",
  interactive = true,
  className,
}: DemoBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#1b1433] px-3.5 py-1.5 text-[0.74rem] font-extrabold uppercase tracking-[0.08em] shadow-[2px_2px_0px_#1b1433]",
        tone === "dark"
          ? "bg-[#1b1433] text-[#fbd304]"
          : "bg-[#f6f2f9] text-[#1b1433]",
        className,
      )}
    >
      <span className="relative flex size-2.5 shrink-0">
        <span
          aria-hidden
          className="motion-ambient absolute inset-0 animate-pulse-ring rounded-full bg-[#f62566]"
        />
        <span aria-hidden className="relative size-2.5 rounded-full bg-[#f62566]" />
      </span>
      <span>{children}</span>
      {interactive ? <MousePointerClick size={14} className="shrink-0 text-[#f62566]" aria-hidden /> : null}
    </span>
  );
}
