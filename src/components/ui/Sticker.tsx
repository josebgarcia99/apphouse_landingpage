import { cn } from "@/lib/utils";

type StickerProps = {
  /** Nombre del archivo en /public/media/stickers/ sin extensión (ej. "sticker-16" o "sparkle-1") */
  name: string;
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
export function Sticker({ name, className }: StickerProps) {
  const isSparkle = name.startsWith("sparkle-");
  const seed = hashSeed(name);
  // 4 poses en ~1.0s = 4 fps exactos, desfasados por sticker para que no brinquen al unísono
  const delay = -((seed % 4) * 0.25);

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
        style={{
          animationName: isSparkle ? "sparkle-wiggle" : "sticker-wiggle",
          animationDuration: "1s",
          animationTimingFunction: "steps(1, end)",
          animationDelay: `${delay}s`,
          animationIterationCount: "infinite",
        }}
        className="motion-ambient block h-auto w-full object-contain will-change-transform"
      />
    </div>
  );
}
