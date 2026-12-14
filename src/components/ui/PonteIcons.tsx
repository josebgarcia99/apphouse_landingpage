import { cn } from "@/lib/utils";

/**
 * Iconografía colorida de Ponte al Pedo usando EXCLUSIVAMENTE los 5 colores del manual:
 * #1b1433, #6c25c7, #f62566, #fbd304, #f6f2f9.
 */

export type HeroSlideIconId = "marca" | "catalogo" | "panel" | "cero-comision";

export function HeroSlideIcon({ id, className }: { id: HeroSlideIconId; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 56 56"
      aria-hidden
      className={cn("size-12 shrink-0", className)}
    >
      <rect x="4" y="4" width="48" height="48" rx="14" fill="#6c25c7" stroke="#fbd304" strokeWidth="2.5" />

      {id === "marca" ? (
        <g>
          <rect x="17" y="13" width="22" height="31" rx="4" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.6" />
          <path d="M14 14h28l-3 7H17l-3-7Z" fill="#f62566" stroke="#1b1433" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M21 14v7M28 14v7M35 14v7" stroke="#fbd304" strokeWidth="2.4" />
          <polygon points="28,25 30,30 35,30 31,33 32.5,38 28,35 23.5,38 25,33 21,30 26,30" fill="#fbd304" stroke="#1b1433" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      ) : null}

      {id === "catalogo" ? (
        <g>
          <rect x="14" y="13" width="24" height="30" rx="4" fill="#fbd304" stroke="#1b1433" strokeWidth="2.6" />
          <rect x="18" y="18" width="16" height="8" rx="2" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.2" />
          <path d="M19 32h14M19 37h9" stroke="#1b1433" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="38" cy="36" r="7" fill="#f62566" stroke="#1b1433" strokeWidth="2.4" />
          <path d="M38 33v6M35 36h6" stroke="#f6f2f9" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      ) : null}

      {id === "panel" ? (
        <g>
          <rect x="12" y="14" width="32" height="23" rx="4" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.6" />
          <rect x="17" y="25" width="5" height="8" rx="1" fill="#f62566" />
          <rect x="25.5" y="21" width="5" height="12" rx="1" fill="#6c25c7" />
          <rect x="34" y="18" width="5" height="15" rx="1" fill="#fbd304" stroke="#1b1433" strokeWidth="1.5" />
          <path d="M22 42h12M28 37v5" stroke="#fbd304" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      ) : null}

      {id === "cero-comision" ? (
        <g>
          <circle cx="28" cy="28" r="15" fill="#fbd304" stroke="#1b1433" strokeWidth="2.6" />
          <circle cx="28" cy="28" r="10.5" fill="#f62566" stroke="#1b1433" strokeWidth="2" />
          <text
            x="28"
            y="32"
            textAnchor="middle"
            fill="#f6f2f9"
            fontSize="11"
            fontWeight="900"
            fontFamily="sans-serif"
          >
            0%
          </text>
        </g>
      ) : null}
    </svg>
  );
}

export function ObtienesIcon({ index, className }: { index: 1 | 2 | 3 | 4 | 5; className?: string }) {
  const badgeBg =
    index === 1
      ? "#fbd304"
      : index === 2
        ? "#f62566"
        : index === 3
          ? "#6c25c7"
          : index === 4
            ? "#fbd304"
            : "#f62566";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 56 56"
      aria-hidden
      className={cn("size-13 shrink-0", className)}
    >
      <rect x="7" y="7" width="46" height="46" rx="14" fill="#1b1433" />
      <rect x="3" y="3" width="46" height="46" rx="14" fill={badgeBg} stroke="#1b1433" strokeWidth="2.6" />

      {index === 1 ? (
        <g>
          <rect x="16" y="11" width="20" height="30" rx="4" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.5" />
          <path d="M13 12h26l-2.5 6.5h-21L13 12Z" fill="#f62566" stroke="#1b1433" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="26" cy="28" r="5.5" fill="#6c25c7" stroke="#1b1433" strokeWidth="2" />
          <circle cx="26" cy="28" r="2" fill="#fbd304" />
          <path d="M23 36.5h6" stroke="#1b1433" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      ) : null}

      {index === 2 ? (
        <g>
          <rect x="12" y="12" width="26" height="28" rx="4" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.5" />
          <rect x="16" y="16" width="18" height="8" rx="2" fill="#fbd304" stroke="#1b1433" strokeWidth="2" />
          <path d="M16 29h12M16 34h8" stroke="#1b1433" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="36" cy="34" r="7" fill="#6c25c7" stroke="#1b1433" strokeWidth="2.3" />
          <path d="M34 34l1.8 1.8 3.4-3.6" stroke="#fbd304" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      ) : null}

      {index === 3 ? (
        <g>
          <circle cx="26" cy="24" r="11" fill="#fbd304" stroke="#1b1433" strokeWidth="2.5" />
          <path d="M19 23c2-2.5 5-2.5 7 0M26 23c2-2.5 5-2.5 7 0" stroke="#1b1433" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <rect x="18" y="21" width="16" height="6" rx="3" fill="#f62566" stroke="#1b1433" strokeWidth="2" />
          <circle cx="22" cy="24" r="1.5" fill="#f6f2f9" />
          <circle cx="30" cy="24" r="1.5" fill="#f6f2f9" />
          <rect x="14" y="34" width="24" height="7" rx="3.5" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.3" />
        </g>
      ) : null}

      {index === 4 ? (
        <g>
          <rect x="12" y="27" width="7" height="13" rx="2" fill="#f6f2f9" stroke="#1b1433" strokeWidth="2.3" />
          <rect x="22.5" y="21" width="7" height="19" rx="2" fill="#6c25c7" stroke="#1b1433" strokeWidth="2.3" />
          <rect x="33" y="14" width="7" height="26" rx="2" fill="#f62566" stroke="#1b1433" strokeWidth="2.3" />
          <circle cx="18" cy="17" r="5" fill="#f62566" stroke="#1b1433" strokeWidth="2" />
        </g>
      ) : null}

      {index === 5 ? (
        <g>
          <path
            d="M13 15h26a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H24l-7 5v-5h-4a4 4 0 0 1-4-4V19a4 4 0 0 1 4-4Z"
            fill="#f6f2f9"
            stroke="#1b1433"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polygon
            points="27,18 21,27 26,27 24,34 32,24 27,24"
            fill="#fbd304"
            stroke="#1b1433"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      ) : null}
    </svg>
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
