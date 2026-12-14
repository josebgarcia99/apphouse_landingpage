import { cn } from "@/lib/utils";

/**
 * Iconografía colorida de Ponte al Pedo usando EXCLUSIVAMENTE los 5 colores del manual:
 * #1b1433, #6c25c7, #f62566, #fbd304, #f6f2f9.
 */

export type HeroSlideIconId = "marca" | "catalogo" | "panel" | "cero-comision";

const HERO_ICON_SRC: Record<HeroSlideIconId, string> = {
  marca: "/media/icons/obtienes-1.svg?v=3",
  catalogo: "/media/icons/obtienes-2.svg?v=3",
  panel: "/media/icons/obtienes-3.svg?v=3",
  "cero-comision": "/media/icons/obtienes-4.svg?v=3",
};

export function HeroSlideIcon({ id, className }: { id: HeroSlideIconId; className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={HERO_ICON_SRC[id]}
      alt=""
      aria-hidden
      decoding="async"
      className={cn("size-15 shrink-0 object-contain", className)}
    />
  );
}

export function ObtienesIcon({ index, className }: { index: 1 | 2 | 3 | 4 | 5; className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={`/media/icons/obtienes-${index}.svg?v=3`}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      className={cn("size-24 shrink-0 object-contain", className)}
    />
  );
}

export function PilarIcon({ index, className }: { index: 1 | 2 | 3 | 4; className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={`/media/icons/pilar-${index}.svg`}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      className={cn("size-18 shrink-0 object-contain sm:size-20", className)}
    />
  );
}

export function LuchaCheckBadge({
  tone = "yellow",
  className,
}: {
  tone?: "yellow" | "pink" | "purple";
  className?: string;
}) {
  const bg = tone === "pink" ? "#f62566" : tone === "purple" ? "#6c25c7" : "#fbd304";
  const stroke = tone === "yellow" ? "#1b1433" : "#f6f2f9";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 28 28"
      aria-hidden
      className={cn("size-6 shrink-0", className)}
    >
      <rect x="2" y="2" width="24" height="24" rx="7" fill={bg} stroke="#1b1433" strokeWidth="2.2" />
      <path
        d="M8.5 14.3l3.6 3.6 7.4-7.8"
        fill="none"
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
