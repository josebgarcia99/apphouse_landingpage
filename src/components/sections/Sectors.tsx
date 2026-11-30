"use client";

import { Car, Hammer, MousePointerClick, Sparkles, Utensils, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { CatalogScreen } from "@/components/appui/CatalogScreen";
import { PhoneFrame } from "@/components/devices/PhoneFrame";
import { AnimatedPolyBg } from "@/components/ui/AnimatedPolyBg";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { sectorMedia } from "@/config/media";
import { sectorById, sectors, type SectorId } from "@/data/sectors";
import type { Cart } from "@/lib/order-sim";
import { cn, formatMXN } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

const SECTOR_ICONS: Record<SectorId, LucideIcon> = {
  restaurante: Utensils,
  belleza: Sparkles,
  ferreteria: Hammer,
  autopartes: Car,
};

const WHAT_YOU_GET = [
  {
    svg: "/media/brand/obtienes_01.svg",
    titleDark: "App personalizada",
    titleTeal: "con tu marca",
    text: "Configurada con tu nombre comercial, logotipo oficial y colores. Tu marca es la única protagonista frente al consumidor final.",
  },
  {
    svg: "/media/brand/obtienes_02.svg",
    titleDark: "Catálogo digital",
    titleTeal: "de productos",
    text: "Muestra tus productos, precios, categorías y fotos siempre actualizados.",
  },
  {
    svg: "/media/brand/obtienes_03.svg",
    titleDark: "Panel de gestión y",
    titleTeal: "app de repartidores",
    text: "Recibe, administra y da seguimiento a todos tus pedidos y entregas en un solo lugar, incluyendo la app para tus repartidores.",
  },
  {
    svg: "/media/brand/obtienes_04.svg",
    titleDark: "Reportes y",
    titleTeal: "estadísticas",
    text: "Consulta tus ventas, horarios pico y volumen de pedidos para tomar decisiones y planear el crecimiento de tu negocio.",
  },
  {
    svg: "/media/brand/obtienes_05.svg",
    titleDark: "Soporte",
    titleTeal: "tecnológico",
    text: "Recibe orientación y asistencia técnica para resolver dudas sobre el funcionamiento de Apphouse.",
  },
] as const;

/**
 * Sección 2 (Fondo con diseño geométrico `back_obtienes.png`):
 * ¿Qué obtienes con Apphouse? + Selector interactivo de establecimientos con marca propia.
 */
export function Sectors() {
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
      id="establecimientos"
      aria-labelledby="establecimientos-titulo"
      className="relative overflow-hidden border-b border-slate-200/80 text-[#0f172a]"
    >
      <AnimatedPolyBg />
      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <SectionHeading
          id="establecimientos-titulo"
          tone="light"
          align="center"
          eyebrow="¿Qué obtienes con Apphouse?"
          title="Tu negocio, tu marca, tu propia app de pedidos"
          subtitle="Ofrece a tus clientes una forma directa de consultar tu catálogo y realizar pedidos desde una aplicación con tu identidad."
        />

        {/* ---------- 5 tarjetas del alcance de Apphouse ---------- */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {WHAT_YOU_GET.map((item, idx) => (
            <Reveal key={item.titleDark} delay={idx * 0.05} className="h-full">
              <article className="flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-xs transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.svg} alt="" aria-hidden className="size-12 shrink-0 object-contain" />
                <h3 className="h-card mt-5 text-[1.1rem] leading-[1.22]">
                  <span className="block text-[#0f172a]">{item.titleDark}</span>
                  <span className="block text-[#1995ad]">{item.titleTeal}</span>
                </h3>
                <p className="mt-3 text-[0.88rem] leading-relaxed text-[#475569]">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* ---------- Selector interactivo de giros ---------- */}
        <Reveal delay={0.1}>
          <div className="mt-8 rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-md backdrop-blur-xs sm:p-7 lg:p-8">
            <div className="relative">
              {/* Encabezado y pestañas comprimidos a la izquierda para dejar espacio al celular grande a la derecha */}
              <div className="lg:pr-[370px] xl:pr-[430px]">
                <div>
                  <p className="eyebrow text-[#1995ad]">Adaptable al giro comercial</p>
                  <h3 className="h-card mt-1 text-[1.35rem] text-[#0f172a] sm:text-[1.55rem]">
                    Tu negocio es diferente.
                    <br />
                    Tu aplicación también debería serlo.
                  </h3>
                </div>

                <div
                  role="tablist"
                  aria-label="Tipo de establecimiento"
                  className="no-scrollbar mt-4 grid grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:items-center"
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
                        style={
                          !selected
                            ? ({ "--shimmer-delay": `${index * 0.7}s` } as React.CSSProperties)
                            : undefined
                        }
                        className={cn(
                          "group relative inline-flex items-center gap-2.5 rounded-2xl border-0 px-4 py-2.5 text-left transition-all duration-300",
                          selected
                            ? "bg-[#1995ad]/12 text-[#1e56a0] ring-1 ring-inset ring-[#1995ad]/45 shadow-[0_6px_18px_-6px_rgba(25,149,173,0.18)]"
                            : "shimmer-subtle bg-slate-50/80 text-[#475569] ring-1 ring-inset ring-slate-200/90 hover:-translate-y-0.5 hover:bg-white hover:text-[#0f172a] hover:ring-[#1995ad]/45 hover:shadow-xs",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon
                            size={17}
                            className={cn(
                              "shrink-0 transition-colors",
                              selected
                                ? "text-[#1e56a0]"
                                : "text-[#1995ad]/75 group-hover:text-[#1995ad]",
                            )}
                          />
                          <span
                            className={cn(
                              "whitespace-nowrap text-[0.94rem] tracking-[-0.01em]",
                              selected ? "font-bold text-[#1e56a0]" : "font-medium",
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

              {/* ---------- Panel del sector: Fotografía a todo lo ancho + Identidad arriba-izquierda + Celular grande sobresaliendo a la derecha ---------- */}
              <div
                role="tabpanel"
                id="panel-establecimiento"
                aria-labelledby={`tab-${activeId}`}
                className="mt-6"
              >
                <div className="relative flex flex-col gap-5 overflow-hidden rounded-2xl bg-slate-900 p-5 pb-[375px] sm:flex-row sm:items-center sm:justify-between sm:p-7 sm:pb-[395px] lg:block lg:h-[470px] lg:p-0">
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

                  <div
                    aria-hidden
                    className="absolute inset-0 bg-linear-to-b from-slate-950/75 via-slate-950/40 to-slate-950/85 lg:bg-linear-to-r lg:from-slate-950/80 lg:via-slate-950/30 lg:to-slate-950/45"
                  />

                  {/* Identidad visual en la app (arriba a la izquierda dentro del recuadro de fondo) */}
                  <div className="relative z-10 shrink-0 lg:absolute lg:left-7 lg:top-7">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={activeId}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className="w-full max-w-[260px] rounded-2xl border border-white/25 bg-white/92 p-3.5 shadow-lg backdrop-blur-md sm:w-[260px] lg:w-[280px]"
                      >
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-[#1995ad]">
                          Identidad visual en la app
                        </p>
                        <div className="mt-2 flex items-center gap-3">
                          {sector.theme.logo ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={sector.theme.logo}
                              alt={`Logotipo de ${sector.theme.brand}`}
                              className="size-12 shrink-0 rounded-xl object-cover shadow-xs"
                            />
                          ) : (
                            <span
                              aria-hidden
                              className="grid size-11 shrink-0 place-items-center rounded-xl font-display text-base font-bold shadow-xs"
                              style={{
                                backgroundColor: sector.theme.primary,
                                color: sector.theme.onPrimary,
                              }}
                            >
                              {sector.theme.monogram}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="h-card truncate text-[1.2rem] text-[#0f172a]">
                              {sector.theme.brand}
                            </p>
                            <p className="truncate text-xs font-medium text-[#475569]">
                              {sector.theme.tagline}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-2.5 border-t border-slate-200/80 pt-2.5">
                          <span className="flex -space-x-1.5" aria-hidden>
                            {[
                              sector.theme.primary,
                              sector.products[0]?.photoColor ?? "#a48367",
                              "#ffffff",
                              "#111827",
                            ].map((color, index) => (
                              <span
                                key={`${color}-${index}`}
                                className="size-5 rounded-full ring-2 ring-white"
                                style={{
                                  backgroundColor: color,
                                  boxShadow: "inset 0 0 0 1px rgba(15,23,42,0.15)",
                                }}
                              />
                            ))}
                          </span>
                          <span className="text-[11px] font-medium text-[#475569]">
                            Colores de tu marca en la app
                          </span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Indicador animado "¡Pruébala aquí!" a la izquierda del celular sobre el recuadro de fondo */}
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

                  {/* Descripción del giro (al lado del bloque de identidad visual en tablet/móvil, abajo a la izquierda en escritorio) */}
                  <div className="relative z-10 min-w-0 flex-1 text-white lg:absolute lg:inset-x-0 lg:bottom-0 lg:max-w-[30rem] lg:p-8 xl:max-w-[34rem]">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={activeId}
                        className="font-sans text-[1.05rem] font-normal leading-snug tracking-[-0.01em] sm:text-[1.15rem] lg:text-[1.35rem]"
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

                {/* Celular en móvil (enmarcado dentro del fondo alargado sin quedar flotando afuera) */}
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

                <p className="mt-4 text-center text-xs font-normal text-slate-400 lg:mt-2.5 lg:text-left">
                  Marcas y datos ficticios.
                </p>
              </div>

              {/* Celular grande en escritorio: recorrido hacia la izquierda para mejor encuadre */}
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
        "relative flex items-center drop-shadow-[0_10px_22px_rgba(0,0,0,0.42)]",
        isRight ? "flex-row" : "mb-2.5 flex-col",
      )}
    >
      <div className="relative z-10 inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/70 bg-white px-4 py-2 text-[0.82rem] font-bold text-[#1e56a0] shadow-[0_0_16px_rgba(45,212,191,0.4)]">
        <MousePointerClick size={16} className="text-[#1995ad]" />
        <span>¡Pruébala aquí!</span>
      </div>
      <span
        aria-hidden
        className={cn(
          "z-20 size-3 rotate-45 bg-white",
          isRight
            ? "-ml-[9px] border-r border-t border-[#2dd4bf]/70"
            : "-mt-[7px] border-b border-r border-[#2dd4bf]/70",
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
