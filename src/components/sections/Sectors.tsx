"use client";

import { Car, Hammer, MousePointerClick, Sparkles, Utensils, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CatalogScreen } from "@/components/appui/CatalogScreen";
import { PhoneFrame } from "@/components/devices/PhoneFrame";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { ObtienesIcon } from "@/components/ui/PonteIcons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { sectorMedia } from "@/config/media";
import { sectorById, sectors, type SectorId } from "@/data/sectors";
import type { Cart } from "@/lib/order-sim";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

const SECTOR_ICONS: Record<SectorId, LucideIcon> = {
  restaurante: Utensils,
  belleza: Sparkles,
  ferreteria: Hammer,
  autopartes: Car,
};

const WHAT_YOU_GET: ReadonlyArray<{
  index: 1 | 2 | 3 | 4 | 5;
  eyebrow: string;
  title: string;
  text: string;
}> = [
  {
    index: 1,
    eyebrow: "Tu propia marca",
    title: "Tu app con tu nombre y colores",
    text: "Nada de salir revuelto entre cien negocios iguales. Tu cliente descarga TU aplicación con tu logo y tu estilo.",
  },
  {
    index: 2,
    eyebrow: "Vitrina al día",
    title: "Tus productos y precios al tiro",
    text: "Sube tus platillos o mercancía, arma combos y mueve precios cuando quieras sin pedirle permiso a nadie.",
  },
  {
    index: 3,
    eyebrow: "Despacho directo",
    title: "Panel de control y app de reparto",
    text: "Recibe pedidos en tu cel o compu y mándalos con tu propio repartidor siguiendo el camino en vivo.",
  },
  {
    index: 4,
    eyebrow: "Sin cuentas chuecas",
    title: "Tus ventas claritas al momento",
    text: "Mira cuánto vendiste hoy, a qué hora se pone bueno el movimiento y qué productos son los que más salen.",
  },
  {
    index: 5,
    eyebrow: "En tu esquina",
    title: "Respaldo sin hablarte en chino",
    text: "Si te atoras al subir una foto o configurar algo, nuestro equipo te echa la mano clarito y al grano.",
  },
];

/**
 * Sección 2 · Fondo sólido #6c25c7 (Morado Claro oficial), limpio sin formas de fondo.
 */
export function Sectors() {
  const { reduced } = useMotionPref();
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bgEl = bgRef.current;
    const secEl = sectionRef.current;
    if (!bgEl || !secEl) return;
    if (reduced) {
      bgEl.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = secEl.getBoundingClientRect();
      // Cuánto ha avanzado la sección hacia arriba desde que entró por arriba del viewport
      const scrolled = Math.max(0, -rect.top);
      // 35% de compensación = el fondo sube al 65% de la velocidad del contenido (semifijo, nunca al revés)
      const maxOffset = Math.max(0, secEl.offsetHeight - bgEl.offsetHeight * 0.65);
      const offsetY = Math.min(scrolled * 0.35, maxOffset);
      bgEl.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  const [activeId, setActiveId] = useState<SectorId>("restaurante");
  const [carts, setCarts] = useState<Partial<Record<SectorId, Cart>>>({});
  const [hasInteracted, setHasInteracted] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const sector = sectorById(activeId);
  const media = sectorMedia[activeId];
  const cart = carts[activeId] ?? {};

  const changeQty = (id: string, delta: number) =>
    setCarts((state) => {
      const current = { ...(state[activeId] ?? {}) };
      const qty = (current[id] ?? 0) + delta;
      if (qty <= 0) delete current[id];
      else current[id] = qty;
      return { ...state, [activeId]: current };
    });

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = sectors.length - 1;
    let target: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") target = index === last ? 0 : index + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") target = index === 0 ? last : index - 1;
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = last;
    if (target === null) return;
    event.preventDefault();
    setActiveId(sectors[target].id);
    tabRefs.current[target]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="establecimientos"
      aria-labelledby="establecimientos-titulo"
      className="bg-lucha-dark relative overflow-hidden border-b-4 border-[#1b1433] text-[#1b1433]"
    >
      {/* Fondo ilustrado de la arena al 100% del ancho con parallax semifijo (sube al 65% de velocidad) y difuminado inferior hacia #1b1433 */}
      <div
        ref={bgRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 w-full will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/backgrounds/fondo-lucha.jpg"
          alt=""
          aria-hidden
          className="block h-auto min-h-full w-full object-cover object-top lg:min-h-0"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44"
          style={{
            background: "linear-gradient(to bottom, rgba(27,20,51,0) 0%, #1b1433 100%)",
          }}
        />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#1b1433]/48" />

      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <SectionHeading
          id="establecimientos-titulo"
          theme="on-purple"
          align="center"
          eyebrow="¡Ponte al pedo con tu negocio!"
          title="Todo el equipo en tu esquina pa' vender directo"
          subtitle="Sin enredos ni mordidas: te armamos tu propio canal para llegar a más clientes, que te pidan directo a ti y toda la ganancia se quede en casa."
        />

        {/* ---------- 5 tarjetas del equipo Ponte al Pedo ---------- */}
        <div className="mt-16 grid gap-x-4 gap-y-14 sm:grid-cols-2 lg:grid-cols-5">
          {WHAT_YOU_GET.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 0.05} className="h-full">
              <article className="cartel-card flex h-full flex-col items-center rounded-none bg-[#f6f2f9] px-5 pb-6 pt-5 text-center transition-transform duration-200 hover:-translate-y-1">
                <ObtienesIcon
                  index={item.index}
                  className={cn(
                    "mx-auto -mt-14 size-32",
                    (item.index === 3 || item.index === 4) && "scale-[1.18]",
                  )}
                />
                <p className="font-display mt-3 text-[0.76rem] font-extrabold uppercase tracking-[0.07em] text-[#f62566]">
                  {item.eyebrow}
                </p>
                <h3 className="h-card mt-1 text-[1.12rem] leading-[1.2] text-[#1b1433]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[0.88rem] leading-relaxed text-[#1b1433]/80">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* ---------- Selector interactivo de giros ---------- */}
        <Reveal delay={0.1}>
          <div className="cartel-card mt-10 rounded-none bg-[#f6f2f9] p-5 sm:p-7 lg:p-8">
            <div className="relative">
              <div className="lg:pr-[370px] xl:pr-[430px]">
                <div>
                  <p className="font-display text-[0.8rem] font-extrabold uppercase tracking-[0.08em] text-[#f62566]">
                    Pa&apos; todo tipo de changarro
                  </p>
                  <h3 className="h-card mt-1 text-[1.4rem] text-[#1b1433] sm:text-[1.65rem]">
                    Fonda, estética, tlapalería o refaccionaria:
                    <br />
                    tu app se viste con los colores de tu negocio.
                  </h3>
                </div>

                <div
                  role="tablist"
                  aria-label="Tipo de negocio"
                  className="no-scrollbar mt-4 grid grid-cols-2 gap-2.5 lg:flex lg:flex-wrap lg:items-center"
                >
                  {sectors.map((item, index) => {
                    const selected = item.id === activeId;
                    const Icon = SECTOR_ICONS[item.id];
                    return (
                      <button
                        key={item.id}
                        ref={(element) => {
                          tabRefs.current[index] = element;
                        }}
                        type="button"
                        role="tab"
                        id={`tab-${item.id}`}
                        aria-selected={selected}
                        aria-controls="panel-establecimiento"
                        tabIndex={selected ? 0 : -1}
                        onClick={() => setActiveId(item.id)}
                        onKeyDown={(event) => onTabKeyDown(event, index)}
                        className={cn(
                          "group relative inline-flex items-center gap-2.5 rounded-xl border-2 px-4 py-2.5 text-left transition-all duration-150",
                          selected
                            ? "border-[#1b1433] bg-[#fbd304] text-[#1b1433] shadow-[3px_3px_0px_#1b1433]"
                            : "border-[#1b1433]/25 bg-[#f6f2f9] text-[#1b1433]/80 hover:-translate-y-0.5 hover:border-[#1b1433] hover:text-[#1b1433]",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon
                            size={17}
                            className={cn(
                              "shrink-0 transition-colors",
                              selected
                                ? "text-[#1b1433]"
                                : "text-[#6c25c7] group-hover:text-[#f62566]",
                            )}
                          />
                          <span
                            className={cn(
                              "whitespace-nowrap text-[0.93rem] tracking-[-0.01em]",
                              selected ? "font-extrabold text-[#1b1433]" : "font-semibold",
                            )}
                          >
                            {item.name}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ---------- Panel del sector ---------- */}
              <div
                role="tabpanel"
                id="panel-establecimiento"
                aria-labelledby={`tab-${activeId}`}
                className="mt-6"
              >
                <div className="relative flex flex-col gap-5 overflow-hidden rounded-none bg-[#1b1433] p-5 pb-[375px] sm:flex-row sm:items-center sm:justify-between sm:p-7 sm:pb-[395px] lg:block lg:h-[470px] lg:p-0">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={activeId}
                      className="absolute inset-0"
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                    >
                      <SmartImage
                        src={media.image}
                        alt={media.alt}
                        sizes="(min-width: 1024px) 90vw, 100vw"
                        style={{ objectPosition: media.focal }}
                      />
                    </motion.div>
                  </AnimatePresence>

                  <div aria-hidden className="absolute inset-0 bg-[#1b1433]/65" />

                  {/* Identidad visual en la app */}
                  <div className="relative z-10 shrink-0 lg:absolute lg:left-7 lg:top-7">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={activeId}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className="cartel-card-sm w-full max-w-[260px] rounded-none bg-[#f6f2f9] p-3.5 sm:w-[260px] lg:w-[280px]"
                      >
                        <p className="font-display text-[0.72rem] font-extrabold uppercase tracking-[0.08em] text-[#6c25c7]">
                          Así luce tu marca en la app
                        </p>
                        <div className="mt-2 flex items-center gap-3">
                          {sector.theme.logo ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={sector.theme.logo}
                              alt={`Logotipo de ${sector.theme.brand}`}
                              className="size-12 shrink-0 rounded-xl border border-[#1b1433]/15 object-cover"
                            />
                          ) : (
                            <span
                              aria-hidden
                              className="grid size-11 shrink-0 place-items-center rounded-xl font-display text-base font-extrabold"
                              style={{
                                backgroundColor: sector.theme.primary,
                                color: sector.theme.onPrimary,
                              }}
                            >
                              {sector.theme.monogram}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="h-card truncate text-[1.2rem] text-[#1b1433]">
                              {sector.theme.brand}
                            </p>
                            <p className="truncate text-xs font-medium text-[#1b1433]/75">
                              {sector.theme.tagline}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2.5 border-t border-[#1b1433]/15 pt-2.5">
                          <span className="flex -space-x-1.5" aria-hidden>
                            {[
                              sector.theme.primary,
                              sector.products[0]?.photoColor ?? "#6c25c7",
                              "#f6f2f9",
                              "#1b1433",
                            ].map((color, index) => (
                              <span
                                key={`${color}-${index}`}
                                className="size-5 rounded-full ring-2 ring-[#f6f2f9]"
                                style={{
                                  backgroundColor: color,
                                  boxShadow: "inset 0 0 0 1px rgba(27,20,51,0.25)",
                                }}
                              />
                            ))}
                          </span>
                          <span className="text-[11px] font-semibold text-[#1b1433]/80">
                            Los colores propios de tu negocio
                          </span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Indicador animado "¡Pícale aquí!" */}
                  <AnimatePresence>
                    {!hasInteracted ? (
                      <motion.div
                        key="callout-desktop"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85, x: 12 }}
                        transition={{ duration: 0.22 }}
                        className="pointer-events-none absolute right-[368px] top-8 z-20 hidden lg:flex xl:right-[426px]"
                      >
                        <InteractivePhoneCallout direction="right" />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>

                  {/* Descripción del giro */}
                  <div className="relative z-10 min-w-0 flex-1 text-[#f6f2f9] lg:absolute lg:inset-x-0 lg:bottom-0 lg:max-w-[30rem] lg:p-8 xl:max-w-[34rem]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={activeId}
                        className="font-sans text-[1.05rem] font-semibold leading-snug tracking-[-0.01em] sm:text-[1.15rem] lg:text-[1.32rem]"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.35, ease: EASE }}
                      >
                        {sector.description}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Celular en móvil */}
                <div className="relative z-20 -mt-[345px] flex flex-col items-center sm:-mt-[365px] lg:hidden">
                  <AnimatePresence>
                    {!hasInteracted ? (
                      <motion.div
                        key="callout-mobile"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ duration: 0.22 }}
                        className="pointer-events-none"
                      >
                        <InteractivePhoneCallout direction="down" />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  <SectorPhone
                    sectorId={activeId}
                    cart={cart}
                    onChange={changeQty}
                    onInteract={() => setHasInteracted(true)}
                    hasInteracted={hasInteracted}
                    zoom={0.95}
                  />
                </div>

                <p className="mt-4 text-center text-xs font-medium text-[#1b1433]/65 lg:mt-2.5 lg:text-left">
                  Negocios y precios de ejemplo para que la cales.
                </p>
              </div>

              {/* Celular grande en escritorio */}
              <div className="pointer-events-auto absolute bottom-8 right-12 z-20 hidden flex-col items-center lg:flex xl:right-24">
                <SectorPhone
                  sectorId={activeId}
                  cart={cart}
                  onChange={changeQty}
                  onInteract={() => setHasInteracted(true)}
                  hasInteracted={hasInteracted}
                  zoom={1.06}
                />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function InteractivePhoneCallout({ direction = "right" }: { direction?: "right" | "down" }) {
  const isRight = direction === "right";
  return (
    <motion.div
      animate={
        isRight
          ? { x: [0, 8, 0], scale: [1, 1.04, 1] }
          : { y: [0, 6, 0], scale: [1, 1.04, 1] }
      }
      transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
      className={cn(
        "relative flex items-center",
        isRight ? "flex-row" : "mb-2.5 flex-col",
      )}
    >
      <div className="relative z-10 inline-flex items-center gap-2 rounded-full border-2 border-[#1b1433] bg-[#fbd304] px-4 py-2 text-[0.82rem] font-extrabold text-[#1b1433] shadow-[3px_3px_0px_#1b1433]">
        <MousePointerClick size={16} className="text-[#f62566]" />
        <span>¡Pícale aquí!</span>
      </div>
      <span
        aria-hidden
        className={cn(
          "z-20 size-3 rotate-45 bg-[#fbd304]",
          isRight
            ? "-ml-[8px] border-r-2 border-t-2 border-[#1b1433]"
            : "-mt-[7px] border-b-2 border-r-2 border-[#1b1433]",
        )}
      />
    </motion.div>
  );
}

type SectorPhoneProps = {
  sectorId: SectorId;
  cart: Cart;
  onChange: (id: string, delta: number) => void;
  onInteract?: () => void;
  hasInteracted?: boolean;
  zoom?: number;
};

function SectorPhone({
  sectorId,
  cart,
  onChange,
  onInteract,
  hasInteracted,
  zoom = 1,
}: SectorPhoneProps) {
  const sector = sectorById(sectorId);
  return (
    <PhoneFrame label={`App de ejemplo: ${sector.theme.brand}`} zoom={zoom}>
      <AnimatePresence initial={false}>
        <motion.div
          key={sectorId}
          className="absolute inset-0"
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -28 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <CatalogScreen
            sector={sector}
            cart={cart}
            onAdd={(id) => onChange(id, 1)}
            onRemove={(id) => onChange(id, -1)}
            onInteract={onInteract}
            hasInteracted={hasInteracted}
          />
        </motion.div>
      </AnimatePresence>
    </PhoneFrame>
  );
}
