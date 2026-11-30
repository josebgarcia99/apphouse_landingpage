"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { Button } from "@/components/ui/Button";
import { SmartImage } from "@/components/ui/SmartImage";
import type { ResolvedHeroScene } from "@/lib/media.server";
import { cn } from "@/lib/utils";

const HERO_SLIDES = [
  {
    png: "/media/brand/home_01.png",
    icon: "/media/brand/home_01.svg",
    caption: "Tu marca y tu identidad en una app propia con tu logo y colores.",
    durationMs: 6000,
  },
  {
    png: "/media/brand/home_02.png",
    icon: "/media/brand/home_02.svg",
    caption: "Catálogo digital autogestionable y recepción directa de pedidos.",
    durationMs: 6000,
  },
  {
    png: "/media/brand/home_03.png",
    icon: "/media/brand/home_03.svg",
    caption: "Panel administrativo, reportes y estadísticas en un solo lugar.",
    durationMs: 6000,
  },
  {
    png: "/media/brand/home_04.png",
    icon: "/media/brand/home_04.svg",
    caption: "Soporte tecnológico incluido y 0% de comisión sobre tus ventas.",
    durationMs: 6000,
  },
] as const;

function subscribeMobile(callback: () => void) {
  const query = window.matchMedia("(max-width: 767px)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const useIsMobile = () =>
  useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia("(max-width: 767px)").matches,
    () => false,
  );

function subscribeVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}
const useTabVisible = () =>
  useSyncExternalStore(
    subscribeVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );

type HeroProps = { scenes: ResolvedHeroScene[] };

/**
 * Sección 1 · Portada (Hero):
 * Usa propiedades `transform` y `opacity` explícitas con curvas suaves `ease-in-out`
 * (`cubic-bezier(0.4, 0, 0.2, 1)`) para que tanto el inicio como el final de cada
 * transición sean fluidos y progresivos.
 */
export function Hero({ scenes }: HeroProps) {
  const { reduced } = useMotionPref();
  const isMobile = useIsMobile();
  const tabVisible = useTabVisible();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  const slidesCount = HERO_SLIDES.length;
  const heroScenes = scenes.slice(0, slidesCount);

  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [cycle, setCycle] = useState(0);
  const [inView, setInView] = useState(true);
  const [seen, setSeen] = useState<boolean[]>(() => heroScenes.map((_, index) => index <= 1));
  const [videoFailed, setVideoFailed] = useState<Record<number, boolean>>({});

  const playing = inView && tabVisible && !reduced;
  const currentSlide = HERO_SLIDES[active] ?? HERO_SLIDES[0];

  const goTo = (target: number) => {
    const index = (target + slidesCount) % slidesCount;
    if (index === active) return;
    const upcoming = (index + 1) % slidesCount;
    setPrevious(active);
    setActive(index);
    setCycle((value) => value + 1);
    setSeen((state) => state.map((value, i) => value || i === index || i === upcoming));
  };

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.2,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === active && playing) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [active, playing, cycle]);

  const videoFor = (index: number): string | null => {
    const item = heroScenes[index];
    if (!item || reduced || videoFailed[index]) return null;
    return (isMobile && item.videoMobile) || item.video;
  };

  const renderCaptions = (centered = false) => (
    <div className="grid min-h-[76px] items-center py-1" aria-live="off">
      {HERO_SLIDES.map((item, index) => {
        const isActive = index === active;
        const isPrev = index === previous;

        const slideStyle: CSSProperties = isActive
          ? {
              opacity: 1,
              transform: "translate3d(0px, 0px, 0px)",
              filter: "blur(0px)",
              transition:
                "opacity 850ms cubic-bezier(0.4, 0, 0.2, 1) 120ms, transform 950ms cubic-bezier(0.4, 0, 0.2, 1) 120ms, filter 750ms ease-in-out 120ms",
            }
          : isPrev
            ? {
                opacity: 0,
                transform: "translate3d(-16px, 0px, 0px)",
                filter: "blur(4px)",
                transition:
                  "opacity 600ms cubic-bezier(0.4, 0, 0.2, 1), transform 700ms cubic-bezier(0.4, 0, 0.2, 1), filter 600ms ease-in-out",
              }
            : {
                opacity: 0,
                transform: "translate3d(20px, 0px, 0px)",
                filter: "blur(5px)",
                transition: "none",
              };

        const iconStyle: CSSProperties = isActive
          ? {
              transform: "translate3d(0px, 0px, 0px) scale(1)",
              transition: "transform 850ms cubic-bezier(0.34, 1.4, 0.64, 1) 100ms",
            }
          : {
              transform: "translate3d(0px, 6px, 0px) scale(0.84)",
              transition: "transform 500ms ease-in-out",
            };

        return (
          <div
            key={item.png}
            aria-hidden={!isActive}
            style={slideStyle}
            className={cn(
              "col-start-1 row-start-1 flex w-full items-center gap-4 will-change-[transform,opacity,filter]",
              centered && "justify-center",
              isActive ? "z-10" : "pointer-events-none z-0",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.icon}
              alt=""
              width={48}
              height={48}
              style={iconStyle}
              className="size-11 shrink-0 object-contain brightness-125"
            />
            <p className="h-card max-w-lg text-[1.08rem] font-semibold leading-snug text-white sm:text-[1.22rem] xl:text-[1.32rem]">
              {item.caption}
            </p>
          </div>
        );
      })}
    </div>
  );

  return (
    <section
      id="inicio"
      ref={sectionRef}
      aria-labelledby="hero-titulo"
      className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden bg-[#0a0f1a] text-white"
    >
      {/* ---------- Fondos de los tipos de negocio ---------- */}
      <div className="absolute inset-0">
        {heroScenes.map((item, index) => {
          const isActive = index === active;
          const animated = isActive || index === previous;
          const video = isActive || index === previous ? videoFor(index) : null;
          const position = {
            "--pos-m": item.focal.mobile,
            "--pos-d": item.focal.desktop,
            filter: item.grade,
          } as CSSProperties;
          return (
            <div
              key={item.id}
              aria-hidden={!isActive}
              style={{
                opacity: isActive ? 1 : 0,
                transition: "opacity 1400ms cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              className="absolute inset-0"
            >
              {seen[index] ? (
                <div
                  className={cn(
                    "motion-ambient absolute inset-0",
                    animated && !video && (item.drift === "a" ? "animate-kenburns-a" : "animate-kenburns-b"),
                  )}
                  style={{ animationPlayState: playing ? "running" : "paused" }}
                >
                  <SmartImage
                    src={item.poster}
                    alt={isActive ? item.alt : ""}
                    sizes="100vw"
                    preload={index === 0}
                    eager
                    className="[object-position:var(--pos-m)] md:[object-position:var(--pos-d)]"
                    style={position}
                  />
                  {video ? (
                    <video
                      ref={(element) => {
                        videoRefs.current[index] = element;
                      }}
                      key={video}
                      src={video}
                      poster={item.poster ?? undefined}
                      muted
                      loop
                      playsInline
                      preload="auto"
                      aria-hidden
                      tabIndex={-1}
                      onError={() => setVideoFailed((state) => ({ ...state, [index]: true }))}
                      className="absolute inset-0 h-full w-full object-cover [object-position:var(--pos-m)] md:[object-position:var(--pos-d)]"
                      style={position}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* ---------- Velos oscuros para legibilidad y contraste ---------- */}
      <div
        aria-hidden
        className="absolute inset-0 z-[1] bg-[linear-gradient(to_top,rgba(10,15,26,0.88)_0%,rgba(10,15,26,0.5)_38%,rgba(10,15,26,0.2)_72%,rgba(10,15,26,0.45)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 z-[1] bg-[linear-gradient(to_right,rgba(10,15,26,0.82)_0%,rgba(10,15,26,0.38)_52%,rgba(10,15,26,0.1)_100%)]"
      />

      {/* ---------- Contenido principal ---------- */}
      <div className="container-x relative z-10 my-auto pt-22 pb-4 lg:pt-24">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Columna izquierda */}
          <div className="flex flex-col lg:col-span-5">
            <div className="inline-flex self-start items-center gap-2.5 rounded-full border border-[#2dd4bf]/50 bg-[#0f172a]/70 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#2dd4bf] backdrop-blur-md">
              <span aria-hidden className="size-2 rounded-full bg-[#2dd4bf]" />
              Abre las puertas de tu sucursal digital
            </div>

            <h1
              id="hero-titulo"
              className="h-display mt-5 text-[clamp(2.35rem,4.4vw,4rem)] font-bold leading-[1.06] text-white"
            >
              <span className="font-normal">Tu negocio merece su</span>{" "}
              <span className="bg-[linear-gradient(135deg,#60a5fa_0%,#2dd4bf_100%)] bg-clip-text text-transparent">
                propio canal de pedidos.
              </span>
            </h1>

            <p className="lede mt-4 max-w-xl text-white/85">
              Una aplicación con tu marca, tus productos y un canal directo para recibir pedidos de
              tus clientes, sin intermediarios.
            </p>

            {/* En escritorio (lg+), el icono + frase que cambia va aquí */}
            <div className="mt-6 hidden lg:block">{renderCaptions(false)}</div>

            {/* Botones de acción */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5 lg:mt-7">
              <Button href="#establecimientos" variant="light" size="lg">
                Explorar la experiencia
              </Button>
              <Button
                href="#planes"
                variant="outline-light"
                size="lg"
                icon="none"
                className="border-white/35 bg-white/10 text-white backdrop-blur-md hover:border-[#2dd4bf] hover:bg-white/20 hover:text-white"
              >
                Ver paquete y precio
              </Button>
            </div>
          </div>

          {/* Columna derecha: Carrusel superpuesto de PNGs con transición ease-in-out real */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-7">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(45,212,191,0.22),transparent)] blur-2xl"
            />

            {/* En versión vertical / móvil (< lg), el icono y texto que cambia va unido directamente arriba del PNG */}
            <div className="mb-3 w-full max-w-md lg:hidden">{renderCaptions(true)}</div>

            <div
              aria-label="Vista previa del panel administrativo y de tu app personalizada"
              className="relative z-10 h-[44vh] max-h-[490px] min-h-[300px] w-full sm:h-[48vh] lg:h-[66vh] lg:max-h-[660px]"
            >
              {HERO_SLIDES.map((item, index) => {
                const pos =
                  index === active
                    ? "activa"
                    : (index - active + slidesCount) % slidesCount === slidesCount - 1
                      ? "previa"
                      : "siguiente";

                const pngSlideStyle: CSSProperties =
                  pos === "activa"
                    ? {
                        opacity: 1,
                        transform: "translate3d(0px, 0px, 0px) scale(1)",
                        transition:
                          "opacity 900ms cubic-bezier(0.4, 0, 0.2, 1), transform 1100ms cubic-bezier(0.4, 0, 0.2, 1)",
                      }
                    : pos === "previa"
                      ? {
                          opacity: 0,
                          transform: "translate3d(-32px, 8px, 0px) scale(0.95)",
                          transition:
                            "opacity 750ms cubic-bezier(0.4, 0, 0.2, 1), transform 950ms cubic-bezier(0.4, 0, 0.2, 1)",
                        }
                      : {
                          opacity: 0,
                          transform: "translate3d(32px, 8px, 0px) scale(0.95)",
                          transition:
                            "opacity 750ms cubic-bezier(0.4, 0, 0.2, 1), transform 950ms cubic-bezier(0.4, 0, 0.2, 1)",
                        };

                return (
                  <div
                    key={item.png}
                    aria-hidden={index !== active}
                    style={pngSlideStyle}
                    className={cn(
                      "absolute inset-0 flex items-center justify-center will-change-[transform,opacity]",
                      pos === "activa" ? "pointer-events-auto z-20" : "pointer-events-none z-10",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.png}
                      alt={item.caption}
                      className="h-full w-auto max-w-full object-contain drop-shadow-[0_32px_60px_rgba(0,0,0,0.8)]"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Indicador inferior estilo apphouse.tupide.mx ---------- */}
      <div className="container-x relative z-10 shrink-0 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
        <div
          role="tablist"
          aria-label="Diapositivas de la portada"
          className="flex items-center justify-center gap-2.5"
        >
          {heroScenes.map((item, index) => {
            const isActive = index === active;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Diapositiva ${index + 1}: ${HERO_SLIDES[index].caption}`}
                onClick={() => goTo(index)}
                className={cn(
                  "relative h-2.5 rounded-full transition-[width,background-color,transform] duration-500 ease-in-out hover:scale-115",
                  isActive
                    ? "w-9 overflow-hidden bg-[#2dd4bf]/25 shadow-[0_0_14px_rgba(45,212,191,0.4)]"
                    : "w-2.5 bg-white/35 hover:bg-white/65",
                )}
              >
                {isActive ? (
                  <span
                    key={cycle}
                    className="scene-progress absolute inset-0 w-full rounded-full bg-[linear-gradient(90deg,#1995ad_0%,#2dd4bf_100%)] will-change-transform"
                    style={{
                      animationDuration: `${currentSlide.durationMs}ms`,
                      animationPlayState: playing ? "running" : "paused",
                    }}
                    onAnimationEnd={() => goTo(index + 1)}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
