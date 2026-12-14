import { cn } from "@/lib/utils";

/**
 * Iconografía colorida de Ponte al Pedo usando EXCLUSIVAMENTE los 5 colores del manual:
 * #1b1433, #6c25c7, #f62566, #fbd304, #f6f2f9.
 */

export type HeroSlideIconId = "marca" | "catalogo" | "panel" | "cero-comision";

const HERO_ICON_SRC: Record<HeroSlideIconId, string> = {
  marca: "/media/icons/obtienes-1.svg",
  catalogo: "/media/icons/obtienes-2.svg",
  panel: "/media/icons/obtienes-3.svg",
  "cero-comision": "/media/icons/obtienes-4.svg",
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
      src={`/media/icons/obtienes-${index}.svg`}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      className={cn("size-24 shrink-0 object-contain", className)}
    />
  );
}

export function PilarIcon({ index, className }: { index: 1 | 2 | 3 | 4; className?: string }) {
  const bg = index === 1 ? "#6c25c7" : index === 2 ? "#f62566" : index === 3 ? "#1b1433" : "#6c25c7";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 56 56"
      aria-hidden
      className={cn("size-14 shrink-0", className)}
    >
      <rect x="7" y="7" width="46" height="46" rx="14" fill="#1b1433" />
      <rect x="3" y="3" width="46" height="46" rx="14" fill={bg} stroke="#1b1433" strokeWidth="2.6" />

      {index === 1 ? (
        <g>
          <path d="M14 18h24M14 26h24M14 34h24" stroke="#f6f2f9" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="21" cy="18" r="4" fill="#fbd304" stroke="#1b1433" strokeWidth="2.2" />
          <circle cx="31" cy="26" r="4" fill="#f62566" stroke="#1b1433" strokeWidth="2.2" />
          <circle cx="23" cy="34" r="4" fill="#fbd304" stroke="#1b1433" strokeWidth="2.2" />
        </g>
      ) : null}

      {index === 2 ? (
        <g>
          <rect x="13" y="19" width="26" height="14" rx="4" fill="#fbd304" stroke="#1b1433" strokeWidth="2.5" />
          <circle cx="26" cy="26" r="6" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.3" />
          <path d="M23.5 26l1.8 1.8 3.5-3.6" stroke="#1b1433" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      ) : null}

      {index === 3 ? (
        <g>
          <rect x="13" y="25" width="5.5" height="12" rx="1.5" fill="#f62566" />
          <rect x="21" y="19" width="5.5" height="18" rx="1.5" fill="#fbd304" />
          <rect x="29" y="14" width="5.5" height="23" rx="1.5" fill="#6c25c7" />
          <circle cx="33" cy="31" r="6" fill="#fbd304" stroke="#f6f2f9" strokeWidth="2.2" />
        </g>
      ) : null}

      {index === 4 ? (
        <g>
          <polygon
            points="26,11 30.2,21 41,21.5 32.8,28.4 35.4,39 26,33.2 16.6,39 19.2,28.4 11,21.5 21.8,21"
            fill="#fbd304"
            stroke="#1b1433"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="26" r="3.5" fill="#f62566" />
        </g>
      ) : null}
    </svg>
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
