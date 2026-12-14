"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { Button } from "@/components/ui/Button";
import { LuchadorSpin360 } from "@/components/ui/LuchadorSpin360";
import { HeroSlideIcon, type HeroSlideIconId } from "@/components/ui/PonteIcons";
import { SmartImage } from "@/components/ui/SmartImage";
import { Sticker } from "@/components/ui/Sticker";
import type { ResolvedHeroScene } from "@/lib/media.server";
import { cn } from "@/lib/utils";

const HERO_SLIDES: ReadonlyArray<{
  png: string;
  iconId: HeroSlideIconId;
  caption: string;
  durationMs: number;
}> = [
  {
    png: "/media/brand/home_01.png",
    iconId: "marca",
    caption: "Tu propia app con el nombre, logo y colores de tu changarro.",
    durationMs: 6000,
  },
  {
    png: "/media/brand/home_02.png",
    iconId: "catalogo",
    caption: "Sube tus productos y mueve tus precios al instante, sin pedir permiso.",
    durationMs: 6000,
  },
  {
    png: "/media/brand/home_03.png",
    iconId: "panel",
    caption: "Despacha pedidos desde el cel o la compu y checa tus cuentas claras.",
    durationMs: 6000,
  },
  {
    png: "/media/brand/home_04.png",
    iconId: "cero-comision",
    caption: "0% de comisión sobre tus ventas: tu ganancia se queda en tu bolsa.",
    durationMs: 6000,
  },
];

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
 * Sección 1 · Homebanner con las fotografías/videos originales de negocios de fondo
 * y velo plano #1b1433 (morado oscuro oficial, sin degradados ni figuras extra).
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
              transition:
                "opacity 750ms cubic-bezier(0.4, 0, 0.2, 1) 100ms, transform 850ms cubic-bezier(0.4, 0, 0.2, 1) 100ms",
            }
          : isPrev
            ? {
                opacity: 0,
                transform: "translate3d(-16px, 0px, 0px)",
                transition:
                  "opacity 500ms cubic-bezier(0.4, 0, 0.2, 1), transform 600ms cubic-bezier(0.4, 0, 0.2, 1)",
              }
            : {
                opacity: 0,
                transform: "translate3d(20px, 0px, 0px)",
                transition: "none",
              };

        const iconStyle: CSSProperties = isActive
          ? {
              transform: "translate3d(0px, 0px, 0px) scale(1)",
              transition: "transform 750ms cubic-bezier(0.34, 1.4, 0.64, 1) 80ms",
            }
          : {
              transform: "translate3d(0px, 6px, 0px) scale(0.84)",
              transition: "transform 450ms ease-in-out",
            };

        return (
          <div
            key={item.png}
            aria-hidden={!isActive}
            style={slideStyle}
            className={cn(
              "col-start-1 row-start-1 flex w-full items-center gap-4 will-change-[transform,opacity]",
              centered && "justify-center",
              isActive ? "z-10" : "pointer-events-none z-0",
            )}
          >
            <div style={iconStyle} className="shrink-0">
              <HeroSlideIcon id={item.iconId} />
            </div>
            <p className="h-card max-w-lg text-[1.08rem] font-extrabold leading-snug text-[#f6f2f9] sm:text-[1.2rem] xl:text-[1.28rem]">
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
      className="bg-lucha-dark relative isolate flex min-h-svh flex-col justify-between overflow-hidden border-b-4 border-[#fbd304] text-[#f6f2f9]"
    >
      {/* Estrellitas animadas distribuidas en el hero */}
      <Sticker
        name="sparkle-1"
        stepOffset={0}
        className="absolute left-5 top-24 z-10 hidden w-7 md:block xl:left-10"
      />
      <Sticker
        name="sparkle-2"
        stepOffset={1}
        className="absolute right-[44%] top-24 z-10 hidden w-6 lg:block"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={2}
        className="absolute right-6 top-24 z-10 hidden w-8 md:block xl:right-12"
      />
      <Sticker
        name="sparkle-6"
        stepOffset={1}
        className="absolute bottom-14 left-8 z-10 hidden w-6 lg:block xl:left-14"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={2}
        className="absolute bottom-20 right-10 z-10 hidden w-6 lg:block xl:right-16"
      />

      {/* ---------- Fotografías / videos originales de fondo ---------- */}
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

      {/* ---------- Velo plano #1b1433 (cero degradados, permite ver las fotos con legibilidad) ---------- */}
      <div aria-hidden className="absolute inset-0 z-[1] bg-[#1b1433]/72" />

      {/* ---------- Contenido principal ---------- */}
      <div className="container-x relative z-10 my-auto pb-4 pt-24 lg:pt-28">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Columna izquierda */}
          <div className="flex flex-col lg:col-span-5">
            <div className="inline-flex self-start rounded-xl border-2 border-[#fbd304] bg-[#6c25c7] px-4 py-2.5 shadow-[3px_3px_0px_#fbd304]">
              <p className="font-display text-[0.76rem] font-extrabold uppercase leading-snug tracking-[0.07em] text-[#fbd304] sm:text-[0.82rem]">
                <span className="block">Lánzate desde la tercera cuerda con tu app,</span>
                <span className="mt-0.5 block text-[#f6f2f9]">sin comisiones gandallas.</span>
              </p>
            </div>

            <h1
              id="hero-titulo"
              className="h-display font-gin mt-5 text-[clamp(3rem,5.6vw,5rem)] font-normal uppercase leading-[1.02] tracking-[0.025em]"
            >
              <span className="block text-[#f62566]">Manda a la lona</span>
              <span className="block text-[#fbd304]">a las apps encajosas.</span>
            </h1>

            <p className="lede mt-4 max-w-xl font-medium text-[#f6f2f9]/92">
              Deja de mantener aplicaciones extranjeras que te tumban hasta el 30% de cada pedido.
              Sube tu negocio al ring con tu propia app, tus precios y trato directo con tu barrio.
            </p>

            <div className="mt-6 hidden lg:block">{renderCaptions(false)}</div>

            <div className="mt-6 flex flex-wrap items-center gap-3.5 lg:mt-7">
              <Button href="#establecimientos" variant="yellow" size="lg">
                Ver cómo jala
              </Button>
              <Button href="#planes" variant="pink" size="lg" icon="none">
                Ver cuánto sale
              </Button>
            </div>
          </div>

          {/* Columna derecha: Carrusel superpuesto de PNGs */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-7">
            <div className="mb-3 w-full max-w-md lg:hidden">{renderCaptions(true)}</div>

            <div
              aria-label="Vista previa del panel y de tu propia app"
              className="relative z-10 h-[44vh] max-h-[490px] min-h-[300px] w-full sm:h-[48vh] lg:h-[65vh] lg:max-h-[650px]"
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
                      className="h-full w-auto max-w-full object-contain"
                    />
                  </div>
                );
              })}

              {/* Moto giratoria 360° flotando encima de las capturas */}
              <div className="absolute -bottom-5 -right-2 z-30 sm:right-0 lg:-bottom-8 lg:-right-4">
                <LuchadorSpin360 className="w-44 sm:w-56 lg:w-72 xl:w-80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Indicador inferior ---------- */}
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
                  "relative h-3 rounded-full border border-[#fbd304]/70 transition-[width,background-color,transform] duration-300 hover:scale-110",
                  isActive
                    ? "w-10 overflow-hidden bg-[#6c25c7]"
                    : "w-3 bg-[#f6f2f9]/30 hover:bg-[#f62566]",
                )}
              >
                {isActive ? (
                  <span
                    key={cycle}
                    className="scene-progress absolute inset-0 w-full rounded-full bg-[#fbd304] will-change-transform"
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
