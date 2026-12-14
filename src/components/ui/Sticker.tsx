import { cn } from "@/lib/utils";

type StickerProps = {
  /** Nombre del archivo en /public/media/stickers/ sin extensión (ej. "sticker-16" o "sparkle-1") */
  name: string;
  /** Desfase opcional (0, 1 o 2) para que dos stickers iguales no brinquen al unísono */
  stepOffset?: number;
  className?: string;
};

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) % 997;
  }
  return hash;
}

/**
 * Sticker vectorial extraído de Recurso 2img.svg con animación stop-motion
 * marcada (~4 cuadros por segundo sin suavizado usando `steps(1, end)`).
 */
export function Sticker({ name, stepOffset, className }: StickerProps) {
  const isSparkle = name.startsWith("sparkle-");
  const seed = stepOffset !== undefined ? stepOffset : hashSeed(name);
  // 3 posiciones de giro en 1.5s (0.5s por cuadro), desfasados por sticker
  const delay = -((Math.abs(seed) % 3) * 0.5);

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none select-none", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/media/stickers/${name}.svg`}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        style={{ animationDelay: `${delay}s` }}
        className={cn(
          "motion-ambient block h-auto w-full object-contain will-change-transform",
          isSparkle ? "animate-sparkle-wiggle" : "animate-sticker-wiggle",
        )}
      />
    </div>
  );
}
