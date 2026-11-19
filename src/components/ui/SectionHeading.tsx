import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type SectionHeadingProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
  marker?: "aqua" | "terra";
};

/**
 * Encabezado de sección: antetítulo limpio sin recuadro redondeado (como en
 * apphouse.tupide.mx), titular y subtítulo.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  tone = "light",
  align = "center",
  className,
}: SectionHeadingProps) {
  const onDark = tone === "dark";
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-4xl", className)}>
      <Reveal>
        <p
          className={cn(
            "eyebrow",
            onDark ? "text-[#2dd4bf]" : "text-[#1995ad]",
          )}
        >
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={0.04}>
        <h2 id={id} className={cn("h-section mt-2.5", onDark ? "text-white" : "text-[#0f172a]")}>
          {title}
        </h2>
      </Reveal>
      {subtitle ? (
        <Reveal delay={0.08}>
          <p
            className={cn(
              "lede mt-3.5 max-w-2xl",
              align === "center" && "mx-auto",
              onDark ? "text-slate-300" : "text-[#475569]",
            )}
          >
            {subtitle}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
