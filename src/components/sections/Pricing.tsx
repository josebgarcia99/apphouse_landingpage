"use client";

import { ArrowRight, CheckCircle2, FileText, Plus, ShieldCheck, Smartphone, Store, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { HalftoneBg } from "@/components/ui/HalftoneBg";
import { LuchaCheckBadge } from "@/components/ui/PonteIcons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Sticker } from "@/components/ui/Sticker";
import { SINGLE_PACKAGE } from "@/data/plans";
import { cn, formatMXN } from "@/lib/utils";

type TaxRegime = "fisica" | "moral";

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border-2 border-[#1b1433]/25 bg-[#f6f2f9] px-3.5 py-2.5 text-sm text-[#1b1433] placeholder:text-[#1b1433]/45 transition-colors focus:border-[#6c25c7] focus:outline-none";

/**
 * Sección 5 · Fondo sólido #f62566 (Rosa Mexicano oficial), limpio sin formas de fondo.
 */
export function Pricing() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [hasStoreAccounts, setHasStoreAccounts] = useState(false);
  const [taxRegime, setTaxRegime] = useState<TaxRegime>("fisica");
  const [brands, setBrands] = useState<string[]>([""]);
  const [firstName, setFirstName] = useState("");
  const [lastNameP, setLastNameP] = useState("");
  const [lastNameM, setLastNameM] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [rfc, setRfc] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const openCheckout = () => {
    setSubmitted(false);
    dialogRef.current?.showModal();
  };

  const closeCheckout = () => {
    dialogRef.current?.close();
  };

  useEffect(() => {
    const handleOpen = () => {
      setSubmitted(false);
      dialogRef.current?.showModal();
    };
    window.addEventListener("pontealpedo:open-checkout", handleOpen);
    return () => window.removeEventListener("pontealpedo:open-checkout", handleOpen);
  }, []);

  const updateBrand = (index: number, value: string) => {
    setBrands((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const addBrand = () => {
    setBrands((prev) => [...prev, ""]);
  };

  const removeBrand = (index: number) => {
    setBrands((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== index)));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!acceptedTerms) return;
    setSubmitted(true);
  };

  const brandsCount = brands.length;
  const monthlyFee = 400 * brandsCount;
  const annualStoreFee = hasStoreAccounts ? 0 : 2500;
  const subtotal = monthlyFee + annualStoreFee;
  const iva = subtotal * 0.16;
  const totalToday = subtotal + iva;
  const brandsSummaryLabel =
    brands
      .map((item) => item.trim())
      .filter(Boolean)
      .join(", ") || "tu negocio";

  return (
    <section
      id="planes"
      aria-labelledby="planes-titulo"
      className="bg-lucha-pink relative overflow-hidden border-b-4 border-[#1b1433] text-[#1b1433]"
    >
      {/* Patrón de puntos en modo multiplicar sobre el rosa mexicano */}
      <HalftoneBg variant="wave" className="opacity-[0.2]" />

      {/* Stickers y estrellitas con acomodo orgánico y tamaños variados */}
      <Sticker
        name="sticker-16"
        className="absolute left-3 top-14 z-0 hidden w-32 -rotate-8 lg:block xl:left-10 xl:w-44"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={0}
        className="absolute left-[21%] top-8 z-0 hidden w-10 rotate-12 md:block"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={2}
        className="absolute left-[28%] top-22 z-0 hidden w-4 -rotate-12 xl:block"
      />
      <Sticker
        name="sticker-15"
        className="absolute right-4 top-10 z-0 hidden w-28 rotate-10 lg:block xl:right-12 xl:w-36"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={1}
        className="absolute right-[18%] top-16 z-0 hidden w-6 -rotate-6 md:block"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={2}
        className="absolute left-[2%] top-[53%] z-0 hidden w-8 rotate-15 xl:block"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={1}
        className="absolute right-[3%] top-[39%] z-0 hidden w-5 -rotate-10 xl:block"
      />
      <Sticker
        name="sticker-25"
        className="absolute bottom-10 left-4 z-0 hidden w-24 rotate-8 xl:left-10 xl:block xl:w-28"
      />
      <Sticker
        name="sparkle-1"
        stepOffset={2}
        className="absolute bottom-24 left-[17%] z-0 hidden w-5 rotate-12 lg:block"
      />
      <Sticker
        name="sparkle-4"
        stepOffset={0}
        className="absolute bottom-11 right-[21%] z-0 hidden w-9 -rotate-12 lg:block"
      />
      <Sticker
        name="sticker-26"
        className="absolute bottom-10 right-4 z-0 hidden w-24 -rotate-10 xl:right-10 xl:block xl:w-28"
      />

      <div className="container-x relative z-10 py-20 sm:py-24 lg:py-28">
        <SectionHeading
          id="planes-titulo"
          theme="on-pink"
          align="center"
          eyebrow="Cuánto sale el tiro"
          title="Un solo paquete, parejo y sin letras chiquitas"
          subtitle="El mismo precio justo para cada negocio; lo único que cambia mes a mes son los pedidos que despaches."
        />

        {/* ---------- Bloque principal 50% / 50% ---------- */}
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-2">
          {/* Izquierda: Qué te llevas */}
          <Reveal delay={0.04} className="h-full">
            <article className="cartel-card flex h-full flex-col overflow-hidden rounded-none bg-[#f6f2f9]">
              <span
                aria-hidden
                className="block h-2.5 w-full shrink-0 bg-[#fbd304]"
              />

              <div className="flex flex-1 flex-col p-7 sm:p-9">
                <p className="font-display text-[0.8rem] font-extrabold uppercase tracking-[0.08em] text-[#6c25c7]">
                  Qué te llevas
                </p>
                <h3 className="h-card mt-1 text-[1.6rem] leading-[1.15] text-[#1b1433] sm:text-[1.8rem]">
                  Todo el equipo completo
                </h3>

                <ul className="mt-7 space-y-5">
                  {SINGLE_PACKAGE.includes.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3.5 text-[0.98rem] font-medium leading-snug text-[#1b1433]"
                    >
                      <LuchaCheckBadge tone="yellow" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>

          {/* Derecha: Cuánto cuesta · Fondo #1b1433 sólido */}
          <Reveal delay={0.1} className="h-full">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-none bg-[#1b1433] p-7 text-[#f6f2f9] shadow-[10px_10px_0px_#fbd304] sm:p-9">
              <div>
                <p className="font-display text-[0.8rem] font-extrabold uppercase tracking-[0.08em] text-[#fbd304]">
                  Cuánto cuesta
                </p>
                <h3 className="h-card mt-1 text-[1.6rem] leading-[1.15] text-[#f6f2f9] sm:text-[1.8rem]">
                  Tres pagos claros, cero mordidas
                </h3>

                <dl className="mt-6 divide-y divide-[#f6f2f9]/15">
                  {SINGLE_PACKAGE.concepts.map((concept) => (
                    <div
                      key={concept.label}
                      className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                    >
                      <dt className="min-w-0">
                        <span className="block text-[1.08rem] font-bold text-[#f6f2f9] sm:text-[1.15rem]">
                          {concept.label}
                        </span>
                        <span className="mt-0.5 block text-[0.8rem] leading-snug text-[#f6f2f9]/75">
                          {concept.detail}
                        </span>
                      </dt>
                      <dd className="tabular shrink-0 whitespace-nowrap text-right font-display font-extrabold tracking-tight">
                        <span
                          className={cn(
                            "text-[1.5rem] sm:text-[1.72rem]",
                            concept.label === "Cada pedido" ? "text-[#6c25c7]" : "text-[#fbd304]",
                          )}
                        >
                          {concept.amount}
                        </span>{" "}
                        <span className="text-[1.02rem] font-bold text-[#f6f2f9] sm:text-[1.14rem]">
                          {concept.suffix}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 border-t border-[#f6f2f9]/15 pt-4">
                <p className="mb-3.5 flex items-center justify-center gap-2 text-center text-[0.78rem] font-medium text-[#f6f2f9]/85">
                  <ShieldCheck size={16} className="shrink-0 text-[#fbd304]" />
                  <span>Anualidad y mensualidad en MXN · Te damos factura · Pago seguro con Stripe</span>
                </p>
                <button
                  type="button"
                  onClick={openCheckout}
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#fbd304] bg-[#fbd304] px-5 text-[0.98rem] font-extrabold text-[#1b1433] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#f6f2f9]"
                >
                  ¡Subir mi app al ring!
                  <ArrowRight size={18} strokeWidth={2.6} />
                </button>
              </div>
            </article>
          </Reveal>
        </div>
      </div>

      {/* ---------- Ventana modal de Contratación en línea (Stripe) ---------- */}
      <dialog
        ref={dialogRef}
        aria-labelledby="contratacion-modal-titulo"
        className="dialog-checkout"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeCheckout();
        }}
      >
        <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-none border-3 border-[#1b1433] bg-[#6c25c7] text-[#1b1433] shadow-[10px_10px_0px_#1b1433]">
          <div className="flex shrink-0 items-start justify-between gap-4 border-b-2 border-[#1b1433] bg-[#1b1433] px-6 py-4 text-[#f6f2f9] sm:px-8 sm:py-5">
            <div>
              <p className="font-display text-[0.76rem] font-extrabold uppercase tracking-[0.08em] text-[#fbd304]">
                Contratación directa
              </p>
              <h3
                id="contratacion-modal-titulo"
                className="font-gin mt-1 text-[1.75rem] font-normal uppercase leading-none tracking-[0.03em] text-[#f6f2f9] sm:text-[2.1rem]"
              >
                Sube tu negocio al ring
              </h3>
              <p className="mt-1 text-xs text-[#f6f2f9]/80 sm:text-sm">
                Anota los datos de tu changarro, dinos si facturas como persona física o empresa y haz tu pago seguro.
              </p>
            </div>
            <button
              type="button"
              aria-label="Cerrar ventana de contratación"
              onClick={closeCheckout}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border-2 border-[#fbd304] bg-[#1b1433] text-[#fbd304] transition-colors hover:bg-[#fbd304] hover:text-[#1b1433]"
            >
              <X size={18} strokeWidth={2.6} />
            </button>
          </div>

          <div className="lucha-scrollbar relative min-h-0 flex-1 overflow-y-auto p-5 sm:p-7 lg:p-8 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-[#fbd304] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-[#1b1433] [&::-webkit-scrollbar-thumb]:bg-[#f62566] [&::-webkit-scrollbar-track]:bg-[#1b1433] [&::-webkit-scrollbar]:w-2.5">
            <HalftoneBg variant="wave" className="opacity-[0.22]" />
            <form onSubmit={handleSubmit} className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-start">
              <div className="space-y-5 lg:col-span-7">
                {/* Verificación de cuentas Google Play y App Store */}
                <div className="cartel-card-sm rounded-none bg-[#f6f2f9] p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-[#f62566] text-[#f6f2f9]"
                    >
                      <Smartphone size={17} strokeWidth={2.5} />
                    </span>
                    <div>
                      <h4 className="h-card text-[1.14rem] text-[#1b1433]">
                        Subida a Google Play y App Store
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#1b1433]/80">
                        ¿Tu negocio ya tiene cuentas propias de desarrollador pagadas en{" "}
                        <strong className="font-bold text-[#1b1433]">Google Play Console</strong> y{" "}
                        <strong className="font-bold text-[#1b1433]">Apple Developer</strong> para publicar apps?
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setHasStoreAccounts(false)}
                      className={cn(
                        "flex cursor-pointer flex-col rounded-xl border-2 p-3.5 text-left transition-all",
                        !hasStoreAccounts
                          ? "border-[#1b1433] bg-[#fbd304] shadow-[2px_2px_0px_#1b1433]"
                          : "border-[#1b1433]/20 bg-[#f6f2f9] hover:border-[#1b1433]",
                      )}
                    >
                      <span className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="flex items-center gap-2 text-xs font-extrabold text-[#1b1433]">
                          <span
                            aria-hidden
                            className={cn(
                              "size-2.5 shrink-0 rounded-full",
                              !hasStoreAccounts ? "bg-[#f62566]" : "border border-[#1b1433]/40 bg-[#f6f2f9]",
                            )}
                          />
                          No tengo esas cuentas
                        </span>
                        <span className="rounded-md bg-[#6c25c7] px-2 py-0.5 text-[0.65rem] font-extrabold text-[#f6f2f9]">
                          Lo más común
                        </span>
                      </span>
                      <span className="mt-1.5 text-[0.76rem] leading-snug text-[#1b1433]/80">
                        Encárguense ustedes de subir mi app a Google Play y App Store (
                        <strong className="font-bold text-[#1b1433]">+$2,500 + I.V.A. al año</strong>).
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setHasStoreAccounts(true)}
                      className={cn(
                        "flex cursor-pointer flex-col rounded-xl border-2 p-3.5 text-left transition-all",
                        hasStoreAccounts
                          ? "border-[#1b1433] bg-[#fbd304] shadow-[2px_2px_0px_#1b1433]"
                          : "border-[#1b1433]/20 bg-[#f6f2f9] hover:border-[#1b1433]",
                      )}
                    >
                      <span className="flex items-center gap-2 text-xs font-extrabold text-[#1b1433]">
                        <span
                          aria-hidden
                          className={cn(
                            "size-2.5 shrink-0 rounded-full",
                            hasStoreAccounts ? "bg-[#f62566]" : "border border-[#1b1433]/40 bg-[#f6f2f9]",
                          )}
                        />
                        Ya tengo cuentas activas
                      </span>
                      <span className="mt-1.5 text-[0.76rem] leading-snug text-[#1b1433]/80">
                        Ya cuento con membresías vigentes en Google Play Console y Apple Developer (
                        <strong className="font-bold text-[#6c25c7]">te ahorras la anualidad</strong>).
                      </span>
                    </button>
                  </div>

                  {hasStoreAccounts ? (
                    <div className="mt-3.5 rounded-xl border-2 border-[#6c25c7] bg-[#f6f2f9] px-3.5 py-2.5 text-[0.74rem] leading-relaxed text-[#1b1433]">
                      <strong className="font-extrabold">Ojo, para que no haya confusión:</strong>{" "}
                      Son cuentas especiales de desarrollador (Google Play Console y Apple Developer Program), no la cuenta normal con la que bajas juegos en tu cel. Nuestro equipo de sistemas revisará tus accesos al armar tu app.
                    </div>
                  ) : null}
                </div>

                {/* Datos de tu negocio y marcas */}
                <div className="cartel-card-sm rounded-none bg-[#f6f2f9] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f62566] text-[#f6f2f9]"
                    >
                      <Store size={17} strokeWidth={2.5} />
                    </span>
                    <h4 className="h-card text-[1.14rem] text-[#1b1433]">Datos de tu changarro</h4>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="chk-marca-0"
                          className="block text-xs font-bold text-[#1b1433]"
                        >
                          {brandsCount === 1
                            ? "¿Cómo se llama tu negocio?"
                            : `Marcas distintas a registrar (${brandsCount})`}{" "}
                          <span className="text-[#f62566]">*</span>
                        </label>
                      </div>

                      <div className="mt-1.5 space-y-2.5">
                        {brands.map((brand, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            {brandsCount > 1 ? (
                              <span className="grid h-10 shrink-0 place-items-center rounded-xl border-2 border-[#1b1433] bg-[#fbd304] px-2.5 font-display text-[0.76rem] font-extrabold text-[#1b1433]">
                                #{idx + 1}
                              </span>
                            ) : null}
                            <input
                              id={`chk-marca-${idx}`}
                              type="text"
                              required
                              value={brand}
                              onChange={(e) => updateBrand(idx, e.target.value)}
                              placeholder={
                                idx === 0
                                  ? "Ej. Tacos El Campeón, Estética Lupita, Ferretería Central..."
                                  : `Nombre de tu otro negocio distinto #${idx + 1}...`
                              }
                              className="w-full rounded-xl border-2 border-[#1b1433]/25 bg-[#f6f2f9] px-3.5 py-2.5 text-sm text-[#1b1433] placeholder:text-[#1b1433]/45 transition-colors focus:border-[#6c25c7] focus:outline-none"
                            />
                            {brandsCount > 1 ? (
                              <button
                                type="button"
                                aria-label={`Quitar marca ${idx + 1}`}
                                onClick={() => removeBrand(idx)}
                                className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border-2 border-[#1b1433]/25 bg-[#f6f2f9] text-[#1b1433] transition-colors hover:border-[#f62566] hover:bg-[#f62566] hover:text-[#f6f2f9]"
                              >
                                <Trash2 size={15} />
                              </button>
                            ) : null}
                          </div>
                        ))}
                      </div>

                      <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                        <p className="text-[0.74rem] leading-relaxed text-[#1b1433]/80">
                          <strong className="font-bold text-[#1b1433]">
                            ¿Tienes varias sucursales del mismo negocio?
                          </strong>{" "}
                          Ya entran todas sin costo extra. Solo agrega otra marca si es un giro o nombre aparte (ej. unos tacos y una cafetería · +$400 + I.V.A./mes).
                        </p>
                        <button
                          type="button"
                          onClick={addBrand}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-lg border-2 border-[#1b1433] bg-[#fbd304] px-3 py-1.5 text-xs font-extrabold text-[#1b1433] transition-transform hover:-translate-y-0.5"
                        >
                          <Plus size={14} strokeWidth={2.6} />
                          Agregar otra marca
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-3">
                      <div>
                        <label htmlFor="chk-nombre" className="block text-xs font-bold text-[#1b1433]">
                          Nombre(s) del titular <span className="text-[#f62566]">*</span>
                        </label>
                        <input
                          id="chk-nombre"
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Nombre(s)"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-ap-pat" className="block text-xs font-bold text-[#1b1433]">
                          Apellido paterno <span className="text-[#f62566]">*</span>
                        </label>
                        <input
                          id="chk-ap-pat"
                          type="text"
                          required
                          value={lastNameP}
                          onChange={(e) => setLastNameP(e.target.value)}
                          placeholder="Apellido paterno"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-ap-mat" className="block text-xs font-bold text-[#1b1433]">
                          Apellido materno <span className="font-normal text-[#1b1433]/55">(opcional)</span>
                        </label>
                        <input
                          id="chk-ap-mat"
                          type="text"
                          value={lastNameM}
                          onChange={(e) => setLastNameM(e.target.value)}
                          placeholder="Apellido materno"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="chk-correo" className="block text-xs font-bold text-[#1b1433]">
                        Correo electrónico <span className="text-[#f62566]">*</span>
                      </label>
                      <input
                        id="chk-correo"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tunegocio@correo.com"
                        className={INPUT_CLASS}
                      />
                      <p className="mt-1.5 text-[0.74rem] font-semibold text-[#6c25c7]">
                        A este correo te mandaremos tu confirmación y tus llaves de acceso al sistema.
                      </p>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="chk-whatsapp" className="block text-xs font-bold text-[#1b1433]">
                          Tu WhatsApp <span className="text-[#f62566]">*</span>
                        </label>
                        <input
                          id="chk-whatsapp"
                          type="tel"
                          required
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="10 dígitos (Ej. 222 123 4567)"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-rfc" className="block text-xs font-bold text-[#1b1433]">
                          RFC <span className="font-normal text-[#1b1433]/55">(opcional, si requieres factura)</span>
                        </label>
                        <input
                          id="chk-rfc"
                          type="text"
                          value={rfc}
                          onChange={(e) => setRfc(e.target.value.toUpperCase())}
                          placeholder="XAXX010101000"
                          maxLength={13}
                          className={cn(INPUT_CLASS, "uppercase")}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Datos fiscales del titular */}
                <div className="cartel-card-sm rounded-none bg-[#f6f2f9] p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-[#f62566] text-[#f6f2f9]"
                    >
                      <FileText size={17} strokeWidth={2.5} />
                    </span>
                    <div>
                      <h4 className="h-card text-[1.14rem] text-[#1b1433]">¿Cómo contratas?</h4>
                      <p className="mt-1 text-xs text-[#1b1433]/80">
                        Elige si entras a tu nombre o a nombre de una empresa registrada.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setTaxRegime("fisica")}
                      className={cn(
                        "flex cursor-pointer flex-col rounded-xl border-2 p-3.5 text-left transition-all",
                        taxRegime === "fisica"
                          ? "border-[#1b1433] bg-[#fbd304] shadow-[2px_2px_0px_#1b1433]"
                          : "border-[#1b1433]/20 bg-[#f6f2f9] hover:border-[#1b1433]",
                      )}
                    >
                      <span className="flex items-center gap-2 text-xs font-extrabold text-[#1b1433]">
                        <span
                          aria-hidden
                          className={cn(
                            "size-2.5 rounded-full",
                            taxRegime === "fisica" ? "bg-[#f62566]" : "border border-[#1b1433]/40 bg-[#f6f2f9]",
                          )}
                        />
                        Persona física
                      </span>
                      <span className="mt-1.5 text-[0.76rem] leading-snug text-[#1b1433]/80">
                        Contratas a tu propio nombre como dueño del negocio.
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTaxRegime("moral")}
                      className={cn(
                        "flex cursor-pointer flex-col rounded-xl border-2 p-3.5 text-left transition-all",
                        taxRegime === "moral"
                          ? "border-[#1b1433] bg-[#fbd304] shadow-[2px_2px_0px_#1b1433]"
                          : "border-[#1b1433]/20 bg-[#f6f2f9] hover:border-[#1b1433]",
                      )}
                    >
                      <span className="flex items-center gap-2 text-xs font-extrabold text-[#1b1433]">
                        <span
                          aria-hidden
                          className={cn(
                            "size-2.5 rounded-full",
                            taxRegime === "moral" ? "bg-[#f62566]" : "border border-[#1b1433]/40 bg-[#f6f2f9]",
                          )}
                        />
                        Persona moral (empresa)
                      </span>
                      <span className="mt-1.5 text-[0.76rem] leading-snug text-[#1b1433]/80">
                        Contratas a nombre de una sociedad o empresa constituida.
                      </span>
                    </button>
                  </div>

                  <div className="mt-4 rounded-xl border-2 border-[#6c25c7] bg-[#f6f2f9] px-3.5 py-2.5 text-[0.75rem] leading-relaxed text-[#1b1433]/80">
                    <strong className="font-bold text-[#1b1433]">
                      Ten a la mano antes del pago:
                    </strong>
                    <br />
                    1. Tu INE o identificación vigente{" "}
                    <span className="font-bold text-[#f62566]">[Obligatorio]</span> · 2. Constancia
                    de Situación Fiscal{" "}
                    <span className="text-[#1b1433]/65">[Opcional, solo para factura]</span>
                  </div>
                </div>
              </div>

              {/* Columna derecha: Resumen de contratación + Pago seguro Stripe */}
              <div className="lg:col-span-5 lg:sticky lg:top-0">
                <div className="cartel-card rounded-none bg-[#f6f2f9] p-5 sm:p-6">
                  <p className="font-display text-[0.76rem] font-extrabold uppercase tracking-[0.08em] text-[#f62566]">
                    Tu cuenta clara
                  </p>
                  <h4 className="h-card mt-0.5 text-[1.38rem] text-[#1b1433]">
                    Paquete completo Ponte al Pedo
                  </h4>
                  <p className="mt-0.5 text-xs font-medium text-[#1b1433]/80">
                    {brandsCount === 1
                      ? "1 marca · Todas sus sucursales incluidas"
                      : `${brandsCount} marcas del mismo titular · Sucursales incluidas`}
                  </p>

                  <dl className="mt-4 space-y-2.5 border-y-2 border-[#1b1433]/15 py-4 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[#1b1433]/80">
                        1.ª Mensualidad
                        <span className="block text-[0.72rem] text-[#1b1433]/55">
                          {brandsCount === 1
                            ? "1 marca · Sucursales sin costo extra"
                            : `${brandsCount} marcas × $400.00 · Sucursales sin costo extra`}
                        </span>
                      </dt>
                      <dd className="tabular shrink-0 font-bold text-[#1b1433]">
                        {formatMXN(monthlyFee, 2)} MXN
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[#1b1433]/80">
                        Anualidad{" "}
                        <span className="block text-[0.72rem] text-[#1b1433]/55">
                          {brandsCount > 1 && !hasStoreAccounts
                            ? "Cuenta única del titular (cubre tus marcas)"
                            : "Subida a Google Play y App Store"}
                        </span>
                      </dt>
                      <dd className="tabular shrink-0 text-right font-bold text-[#1b1433]">
                        {hasStoreAccounts ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="rounded-md border border-[#1b1433] bg-[#fbd304] px-2 py-0.5 text-[0.68rem] font-extrabold text-[#1b1433]">
                              No aplica
                            </span>
                            <span className="text-xs font-normal text-[#1b1433]/50 line-through">
                              $2,500.00
                            </span>
                            <span>$0.00 MXN</span>
                          </span>
                        ) : (
                          `${formatMXN(annualStoreFee, 2)} MXN`
                        )}
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between gap-3 border-t border-[#1b1433]/10 pt-2.5">
                      <dt className="text-[#1b1433]/80">Subtotal</dt>
                      <dd className="tabular font-bold text-[#1b1433]">
                        {formatMXN(subtotal, 2)} MXN
                      </dd>
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[#1b1433]/80">I.V.A. (16%)</dt>
                      <dd className="tabular font-bold text-[#1b1433]">
                        {formatMXN(iva, 2)} MXN
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-[#1b1433]">Total a pagar hoy</p>
                      <p className="text-[0.72rem] text-[#1b1433]/70">
                        I.V.A. incluido · Facturación disponible
                      </p>
                    </div>
                    <p className="tabular text-right font-display text-[1.75rem] font-extrabold text-[#6c25c7]">
                      {formatMXN(totalToday)}{" "}
                      <span className="text-xs font-bold text-[#1b1433]">MXN</span>
                    </p>
                  </div>

                  {submitted ? (
                    <div
                      role="status"
                      className="mt-5 rounded-2xl border-2 border-[#1b1433] bg-[#fbd304]/30 p-4 text-sm text-[#1b1433]"
                    >
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-[#6c25c7]" />
                        <div>
                          <p className="font-extrabold text-[#1b1433]">
                            ¡Listo el registro para {brandsSummaryLabel}!
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#1b1433]/80">
                            Pasando al cobro seguro con Stripe para mandarte tus llaves de acceso a{" "}
                            <strong className="font-bold text-[#1b1433]">{email}</strong>.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#1b1433]/80">
                        <input
                          type="checkbox"
                          required
                          checked={acceptedTerms}
                          onChange={(e) => setAcceptedTerms(e.target.checked)}
                          className="mt-0.5 size-4 shrink-0 rounded border-[#1b1433] accent-[#f62566]"
                        />
                        <span>
                          Acepto los{" "}
                          <strong className="font-bold text-[#1b1433]">
                            Términos y Condiciones de Ponte al Pedo
                          </strong>{" "}
                          y el{" "}
                          <strong className="font-bold text-[#1b1433]">
                            Aviso de Privacidad de Ponte al Pedo
                          </strong>
                          .
                        </span>
                      </label>

                      <button
                        type="submit"
                        className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#1b1433] bg-[#f62566] px-5 text-sm font-extrabold text-[#f6f2f9] shadow-[3px_3px_0px_#1b1433] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#fbd304] hover:text-[#1b1433]"
                      >
                        Continuar al pago seguro
                        <ArrowRight size={17} strokeWidth={2.6} />
                      </button>
                    </>
                  )}

                  <div className="mt-5 border-t border-[#1b1433]/15 pt-4">
                    <div className="flex items-start gap-2">
                      <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#6c25c7]" />
                      <div>
                        <p className="text-xs font-bold text-[#1b1433]">Tu pago está 100% protegido</p>
                        <p className="mt-0.5 text-[0.73rem] leading-relaxed text-[#1b1433]/80">
                          Cobro seguro procesado por Stripe. Aceptamos tarjetas de débito y crédito.
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center gap-3.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/media/brand/tarjetas_stripe.svg"
                        alt="Stripe"
                        className="h-5 w-auto object-contain"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/media/brand/tarjetas_visa.svg"
                        alt="Visa"
                        className="h-3.5 w-auto object-contain"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/media/brand/tarjetas_mastercard.svg"
                        alt="Mastercard"
                        className="h-4.5 w-auto object-contain"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/media/brand/tarjetas_amex.svg"
                        alt="American Express"
                        className="h-4.5 w-auto object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </dialog>
    </section>
  );
}
