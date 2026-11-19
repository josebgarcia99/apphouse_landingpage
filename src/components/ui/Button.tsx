import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "light" | "dark" | "accent" | "outline-light" | "outline-dark";
type Size = "md" | "lg";
type Icon = "arrow" | "external" | "play" | "none";

const variants: Record<Variant, string> = {
  light:
    "brand-gradient-bg shimmer-surface text-white shadow-[0_10px_25px_-6px_rgba(25,149,173,0.45)] hover:shadow-[0_14px_30px_-6px_rgba(25,149,173,0.6)] hover:-translate-y-0.5",
  dark:
    "brand-gradient-bg shimmer-surface text-white shadow-[0_10px_25px_-6px_rgba(25,149,173,0.45)] hover:shadow-[0_14px_30px_-6px_rgba(25,149,173,0.6)] hover:-translate-y-0.5",
  accent:
    "brand-gradient-bg shimmer-surface text-white shadow-[0_10px_25px_-6px_rgba(25,149,173,0.45)] hover:shadow-[0_14px_30px_-6px_rgba(25,149,173,0.6)] hover:-translate-y-0.5",
  "outline-light":
    "border border-slate-300 bg-white text-slate-900 shadow-xs hover:border-[#1995ad] hover:text-[#1e56a0] hover:-translate-y-0.5",
  "outline-dark":
    "border border-slate-300 bg-white text-slate-900 shadow-xs hover:border-[#1995ad] hover:text-[#1e56a0] hover:-translate-y-0.5",
};

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 text-[0.88rem]",
  lg: "min-h-13 px-6 text-[0.96rem]",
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

/** Botón principal con degradado oficial Apphouse, reflejo interactivo e icono limpio sin recuadro. */
export function Button({
  children,
  variant = "light",
  size = "lg",
  icon = "arrow",
  className,
  ...rest
}: ButtonProps) {
  const classes = cn(
    "group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold tracking-[-0.01em]",
    "transition-all duration-300 ease-expo active:scale-[0.98]",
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
          size={16}
          strokeWidth={2.4}
          className={cn(
            "relative z-10 shrink-0 transition-transform duration-300 ease-expo",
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
