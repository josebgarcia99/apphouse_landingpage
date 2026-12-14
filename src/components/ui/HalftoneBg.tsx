import { cn } from "@/lib/utils";

type HalftoneBgProps = {
  variant: "corner" | "wave" | "grunge";
  className?: string;
};

/**
 * Patrones de fondo (semitono de 198.eps / 279.eps y rayas grunge de
 * diagonal_stripe_with_grunge_detailed_background.eps) mezclados en modo
 * multiplicar (`mix-blend-multiply`) sobre fondos de color en plasta.
 */
export function HalftoneBg({ variant, className }: HalftoneBgProps) {
  const src =
    variant === "corner"
      ? "/media/backgrounds/halftone-corner.svg"
      : variant === "grunge"
        ? "/media/backgrounds/diagonal-grunge.png"
        : "/media/backgrounds/halftone-wave.svg";

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 h-full w-full select-none object-cover mix-blend-multiply",
        className,
      )}
    />
  );
}
