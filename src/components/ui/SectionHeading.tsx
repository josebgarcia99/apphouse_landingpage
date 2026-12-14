import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type SectionTheme = "on-dark" | "on-purple" | "on-pink" | "on-yellow" | "on-light";

type SectionHeadingProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  theme?: SectionTheme;
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
};

const THEME_STYLES: Record<
  SectionTheme,
  { eyebrow: string; title: string; subtitle: string }
> = {
  "on-dark": {
    eyebrow: "bg-[#f62566] text-[#f6f2f9] border-2 border-[#fbd304]",
    title: "text-[#f6f2f9]",
    subtitle: "text-[#f6f2f9]/90",
  },
  "on-purple": {
    eyebrow: "bg-[#fbd304] text-[#1b1433] border-2 border-[#1b1433] shadow-[3px_3px_0px_#1b1433]",
    title: "text-[#f6f2f9]",
    subtitle: "text-[#f6f2f9]/92",
  },
  "on-pink": {
    eyebrow: "bg-[#fbd304] text-[#1b1433] border-2 border-[#1b1433] shadow-[3px_3px_0px_#1b1433]",
    title: "text-[#f6f2f9]",
    subtitle: "text-[#f6f2f9]/92",
  },
  "on-yellow": {
    eyebrow: "bg-[#1b1433] text-[#fbd304] border-2 border-[#1b1433] shadow-[3px_3px_0px_#f62566]",
    title: "text-[#1b1433]",
    subtitle: "text-[#1b1433]/85",
  },
  "on-light": {
    eyebrow: "bg-[#6c25c7] text-[#fbd304] border-2 border-[#1b1433] shadow-[3px_3px_0px_#1b1433]",
    title: "text-[#1b1433]",
    subtitle: "text-[#1b1433]/80",
  },
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  theme,
  tone = "light",
  align = "center",
  className,
}: SectionHeadingProps) {
  const resolvedTheme: SectionTheme =
    theme ?? (tone === "dark" ? "on-dark" : "on-light");
  const styles = THEME_STYLES[resolvedTheme];

  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-4xl", className)}>
      <Reveal>
        <span
          className={cn(
            "eyebrow font-display inline-block rounded-lg px-3.5 py-1.5 font-extrabold uppercase tracking-[0.08em]",
            styles.eyebrow,
          )}
        >
          {eyebrow}
        </span>
      </Reveal>
      <Reveal delay={0.04}>
        <h2
          id={id}
          className={cn(
            "h-section font-gin mt-3.5 font-normal uppercase tracking-[0.03em]",
            styles.title,
          )}
        >
          {title}
        </h2>
      </Reveal>
      {subtitle ? (
        <Reveal delay={0.08}>
          <p
            className={cn(
              "lede mt-3.5 max-w-2xl font-medium",
              align === "center" && "mx-auto",
              styles.subtitle,
            )}
          >
            {subtitle}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
