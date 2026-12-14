import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "yellow" | "pink" | "purple" | "dark" | "light" | "accent" | "outline-light" | "outline-dark";
type Size = "md" | "lg";
type Icon = "arrow" | "external" | "play" | "none";

/**
 * Botones planos usando EXCLUSIVAMENTE los 5 colores oficiales:
 * #1b1433, #6c25c7, #f62566, #fbd304, #f6f2f9.
 */
const variants: Record<Variant, string> = {
  yellow:
    "border-2 border-[#1b1433] bg-[#fbd304] text-[#1b1433] shadow-[3px_3px_0px_#1b1433] hover:-translate-y-0.5 hover:bg-[#f6f2f9]",
  pink:
    "border-2 border-[#1b1433] bg-[#f62566] text-[#f6f2f9] shadow-[3px_3px_0px_#1b1433] hover:-translate-y-0.5 hover:bg-[#fbd304] hover:text-[#1b1433]",
  purple:
    "border-2 border-[#1b1433] bg-[#6c25c7] text-[#f6f2f9] shadow-[3px_3px_0px_#1b1433] hover:-translate-y-0.5 hover:bg-[#fbd304] hover:text-[#1b1433]",
  dark:
    "border-2 border-[#1b1433] bg-[#1b1433] text-[#fbd304] shadow-[3px_3px_0px_#f62566] hover:-translate-y-0.5 hover:bg-[#6c25c7] hover:text-[#f6f2f9]",
  light:
    "border-2 border-[#1b1433] bg-[#fbd304] text-[#1b1433] shadow-[3px_3px_0px_#f62566] hover:-translate-y-0.5 hover:bg-[#f6f2f9]",
  accent:
    "border-2 border-[#1b1433] bg-[#f62566] text-[#f6f2f9] shadow-[3px_3px_0px_#1b1433] hover:-translate-y-0.5 hover:bg-[#fbd304] hover:text-[#1b1433]",
  "outline-light":
    "border-2 border-[#f6f2f9] bg-transparent text-[#f6f2f9] hover:-translate-y-0.5 hover:border-[#fbd304] hover:bg-[#fbd304] hover:text-[#1b1433]",
  "outline-dark":
    "border-2 border-[#1b1433] bg-[#f6f2f9] text-[#1b1433] shadow-[3px_3px_0px_#1b1433] hover:-translate-y-0.5 hover:bg-[#fbd304]",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 text-[0.9rem]",
  lg: "min-h-13 px-6 text-[0.98rem]",
};

type CommonProps = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  icon?: Icon;
  className?: string;
};

type ButtonProps = CommonProps &
  (
    | { href: string; external?: boolean; onClick?: never; type?: never; disabled?: never }
    | {
        href?: never;
        external?: never;
        onClick?: () => void;
        type?: "button" | "submit";
        disabled?: boolean;
      }
  );

const iconMap = { arrow: ArrowRight, external: ArrowUpRight, play: Play } as const;

export function Button({
  children,
  variant = "yellow",
  size = "lg",
  icon = "arrow",
  className,
  ...rest
}: ButtonProps) {
  const classes = cn(
    "group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-bold tracking-[-0.01em]",
    "transition-all duration-200 active:translate-y-0 active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-45",
    variants[variant],
    sizes[size],
    className,
  );

  const IconComponent = icon === "none" ? null : iconMap[icon];

  const content = (
    <>
      <span className="relative z-10">{children}</span>
      {IconComponent ? (
        <IconComponent
          aria-hidden
          size={17}
          strokeWidth={2.6}
          className={cn(
            "relative z-10 shrink-0 transition-transform duration-200",
            icon === "play" ? "group-hover:scale-110" : "group-hover:translate-x-1",
          )}
        />
      ) : null}
    </>
  );

  if ("href" in rest && rest.href) {
    return (
      <a
        href={rest.href}
        className={classes}
        {...(rest.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={rest.type ?? "button"}
      onClick={rest.onClick}
      disabled={rest.disabled}
      className={classes}
    >
      {content}
    </button>
  );
}
