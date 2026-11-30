"use client";

import { ArrowRight, CheckCircle2, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SINGLE_PACKAGE } from "@/data/plans";
import { cn } from "@/lib/utils";

type TaxRegime = "fisica" | "moral";

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-slate-400 transition-colors focus:border-[#1995ad] focus:outline-none focus:ring-2 focus:ring-[#2dd4bf]/25";

/**
 * Sección 5 (Fondo blanco plano):
 * Un solo paquete + ventana modal de «Contratación en línea» con datos del negocio,
 * tipo de persona y resumen de pago protegido con Stripe.
 */
export function Pricing() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [taxRegime, setTaxRegime] = useState<TaxRegime>("fisica");
  const [businessName, setBusinessName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastNameP, setLastNameP] = useState("");
  const [lastNameM, setLastNameM] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [branchesCount, setBranchesCount] = useState("1 sucursal");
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
    window.addEventListener("apphouse:open-checkout", handleOpen);
    return () => window.removeEventListener("apphouse:open-checkout", handleOpen);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!acceptedTerms) return;
    setSubmitted(true);
  };

  return (
    <section
      id="planes"
      aria-labelledby="planes-titulo"
      className="bg-section-plain relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <div className="container-x py-20 sm:py-24 lg:py-28">
        <SectionHeading
          id="planes-titulo"
          tone="light"
          align="center"
          eyebrow="Paquete y precio"
          title="Un solo paquete"
          subtitle="El mismo precio para cada establecimiento; lo que varía es su volumen de pedidos."
        />

        {/* ---------- Bloque principal 50% / 50% ---------- */}
        <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-2">
          {/* Izquierda: Qué incluye */}
          <Reveal delay={0.04} className="h-full">
            <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_36px_-14px_rgba(15,23,42,0.12)]">
              <span aria-hidden className="brand-gradient-bg block h-2 w-full shrink-0" />

              <div className="flex flex-1 flex-col p-7 sm:p-9">
                <p className="text-[0.8rem] font-bold uppercase tracking-[0.06em] text-[#1995ad]">
                  Qué incluye
                </p>
                <h3 className="h-card mt-1 text-[1.55rem] leading-[1.18] text-[#0f172a] sm:text-[1.75rem]">
                  El ecosistema completo
                </h3>

                <ul className="mt-6 space-y-4">
                  {SINGLE_PACKAGE.includes.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3.5 text-[0.98rem] leading-snug text-[#334155]"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#1995ad]/14">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/media/brand/check.svg"
                          alt=""
                          aria-hidden
                          className="h-2.5 w-3 object-contain"
                        />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>

          {/* Derecha: Cuánto cuesta · Tres conceptos */}
          <Reveal delay={0.1} className="h-full">
            <article className="flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-[linear-gradient(115deg,#071636_0%,#11326e_52%,#1c549e_100%)] p-7 text-white shadow-[0_20px_44px_-16px_rgba(11,25,56,0.42)] sm:p-9">
              <div>
                <p className="text-[0.8rem] font-bold uppercase tracking-[0.06em] text-[#4ee2c0]">
                  Cuánto cuesta
                </p>
                <h3 className="h-card mt-1 text-[1.55rem] leading-[1.18] text-white sm:text-[1.75rem]">
                  Tres conceptos
                </h3>

                <dl className="mt-6 divide-y divide-white/12">
                  {SINGLE_PACKAGE.concepts.map((concept) => (
                    <div
                      key={concept.label}
                      className="flex items-baseline justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                    >
                      <dt className="text-[1.05rem] font-medium text-white/92 sm:text-[1.12rem]">
                        {concept.label}
                      </dt>
                      <dd className="tabular whitespace-nowrap text-right font-display font-extrabold tracking-tight text-[#4ee2c0]">
                        <span className="text-[1.45rem] sm:text-[1.68rem]">{concept.amount}</span>{" "}
                        <span className="text-[1.02rem] font-bold sm:text-[1.15rem]">
                          {concept.suffix}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-7 border-t border-white/14 pt-5">
                <button
                  type="button"
                  onClick={openCheckout}
                  className="brand-gradient-bg inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-[0.95rem] font-bold text-white shadow-[0_10px_25px_-8px_rgba(45,212,191,0.55)] transition-all duration-200 hover:brightness-105"
                >
                  Contratar ahora
                  <ArrowRight size={17} />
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
        <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-[#f8fafc] text-[#0f172a] shadow-2xl">
          {/* Encabezado fijo de la ventana */}
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200/90 bg-white px-6 py-4 sm:px-8 sm:py-5">
            <div>
              <p className="text-[0.75rem] font-bold uppercase tracking-[0.08em] text-[#1995ad]">
                Contratación en línea
              </p>
              <h3
                id="contratacion-modal-titulo"
                className="h-card mt-0.5 text-[1.4rem] leading-tight text-[#0f172a] sm:text-[1.65rem]"
              >
                Contrata tu app en línea
              </h3>
              <p className="mt-1 text-xs text-[#475569] sm:text-sm">
                Completa los datos de tu establecimiento, selecciona tu tipo de persona y realiza tu pago de forma segura.
              </p>
            </div>
            <button
              type="button"
              aria-label="Cerrar ventana de contratación"
              onClick={closeCheckout}
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X size={18} />
            </button>
          </div>

          {/* Cuerpo desplazable */}
          <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7 lg:p-8">
            <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12 lg:items-start">
              {/* Columna izquierda: Datos del negocio y datos fiscales */}
              <div className="space-y-5 lg:col-span-7">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6">
                  <h4 className="h-card text-[1.1rem] text-[#0f172a]">Datos de tu negocio</h4>

                  <div className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="chk-negocio" className="block text-xs font-semibold text-[#0f172a]">
                        Nombre comercial de tu negocio <span className="text-[#1995ad]">*</span>
                      </label>
                      <input
                        id="chk-negocio"
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Ej. Pizzería Napoli, Café Origen, Panadería Central..."
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-3">
                      <div>
                        <label htmlFor="chk-nombre" className="block text-xs font-semibold text-[#0f172a]">
                          Nombre(s) del titular <span className="text-[#1995ad]">*</span>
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
                        <label htmlFor="chk-ap-pat" className="block text-xs font-semibold text-[#0f172a]">
                          Apellido paterno <span className="text-[#1995ad]">*</span>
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
                        <label htmlFor="chk-ap-mat" className="block text-xs font-semibold text-[#0f172a]">
                          Apellido materno <span className="font-normal text-slate-400">(opcional)</span>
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
                      <label htmlFor="chk-correo" className="block text-xs font-semibold text-[#0f172a]">
                        Correo electrónico <span className="text-[#1995ad]">*</span>
                      </label>
                      <input
                        id="chk-correo"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="contacto@tunegocio.com"
                        className={INPUT_CLASS}
                      />
                      <p className="mt-1.5 text-[0.74rem] font-medium text-[#1995ad]">
                        Usaremos tu correo electrónico para enviarte la confirmación de contratación y los datos de acceso.
                      </p>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="chk-whatsapp" className="block text-xs font-semibold text-[#0f172a]">
                          Número de WhatsApp <span className="text-[#1995ad]">*</span>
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
                        <label htmlFor="chk-ciudad" className="block text-xs font-semibold text-[#0f172a]">
                          Ciudad donde opera tu negocio <span className="text-[#1995ad]">*</span>
                        </label>
                        <input
                          id="chk-ciudad"
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Ej. Puebla, Pue."
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="chk-sucursales" className="block text-xs font-semibold text-[#0f172a]">
                          ¿Cuántas sucursales tienes?
                        </label>
                        <select
                          id="chk-sucursales"
                          value={branchesCount}
                          onChange={(e) => setBranchesCount(e.target.value)}
                          className={INPUT_CLASS}
                        >
                          <option value="1 sucursal">1 sucursal</option>
                          <option value="2 sucursales">2 sucursales</option>
                          <option value="3 o más sucursales">3 o más sucursales</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="chk-rfc" className="block text-xs font-semibold text-[#0f172a]">
                          RFC <span className="font-normal text-slate-400">(opcional, para factura)</span>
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
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6">
                  <h4 className="h-card text-[1.1rem] text-[#0f172a]">Datos fiscales del titular</h4>
                  <p className="mt-1 text-xs text-[#475569]">
                    Selecciona el tipo de persona que contratará el servicio y revisa los documentos requeridos.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setTaxRegime("fisica")}
                      className={cn(
                        "flex cursor-pointer flex-col rounded-xl border p-3.5 text-left transition-all",
                        taxRegime === "fisica"
                          ? "border-[#1995ad] bg-[#f0fdfa] ring-1 ring-[#2dd4bf]/50"
                          : "border-slate-200 bg-white hover:border-slate-300",
                      )}
                    >
                      <span className="flex items-center gap-2 text-xs font-bold text-[#0f172a]">
                        <span
                          aria-hidden
                          className={cn(
                            "size-2.5 rounded-full",
                            taxRegime === "fisica" ? "bg-[#1995ad]" : "border border-slate-300 bg-white",
                          )}
                        />
                        Persona física
                      </span>
                      <span className="mt-1.5 text-[0.76rem] leading-snug text-[#475569]">
                        Contratas a título personal, con actividad empresarial o profesional.
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTaxRegime("moral")}
                      className={cn(
                        "flex cursor-pointer flex-col rounded-xl border p-3.5 text-left transition-all",
                        taxRegime === "moral"
                          ? "border-[#1995ad] bg-[#f0fdfa] ring-1 ring-[#2dd4bf]/50"
                          : "border-slate-200 bg-white hover:border-slate-300",
                      )}
                    >
                      <span className="flex items-center gap-2 text-xs font-bold text-[#0f172a]">
                        <span
                          aria-hidden
                          className={cn(
                            "size-2.5 rounded-full",
                            taxRegime === "moral" ? "bg-[#1995ad]" : "border border-slate-300 bg-white",
                          )}
                        />
                        Persona moral
                      </span>
                      <span className="mt-1.5 text-[0.76rem] leading-snug text-[#475569]">
                        Contratas a nombre de una empresa o sociedad constituida legalmente.
                      </span>
                    </button>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[0.75rem] leading-relaxed text-[#475569]">
                    <strong className="font-semibold text-[#0f172a]">
                      Documentos a preparar antes del pago:
                    </strong>
                    <br />
                    1. Identificación oficial vigente{" "}
                    <span className="font-semibold text-[#1995ad]">[Obligatorio]</span> · 2. Constancia
                    de Situación Fiscal{" "}
                    <span className="text-slate-500">[Opcional para factura]</span>
                  </div>
                </div>
              </div>

              {/* Columna derecha: Resumen de contratación + Pago seguro Stripe */}
              <div className="lg:col-span-5 lg:sticky lg:top-0">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
                  <p className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-slate-500">
                    Resumen de contratación
                  </p>
                  <h4 className="h-card mt-1 text-[1.35rem] text-[#0f172a]">
                    Ecosistema completo Apphouse
                  </h4>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    Licencia anual · {branchesCount}
                  </p>

                  <dl className="mt-4 space-y-2.5 border-y border-slate-200 py-4 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[#475569]">Anualidad</dt>
                      <dd className="tabular font-semibold text-[#0f172a]">$2,500.00 MXN</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[#475569]">I.V.A. (16%)</dt>
                      <dd className="tabular font-semibold text-[#0f172a]">$400.00 MXN</dd>
                    </div>
                  </dl>

                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#0f172a]">Total a pagar</p>
                      <p className="text-[0.72rem] text-slate-500">
                        I.V.A. incluido · Facturación disponible
                      </p>
                    </div>
                    <p className="tabular text-right font-display text-[1.7rem] font-extrabold text-[#1e56a0]">
                      $2,900{" "}
                      <span className="text-xs font-bold text-[#475569]">MXN</span>
                    </p>
                  </div>

                  {submitted ? (
                    <div
                      role="status"
                      className="mt-5 rounded-2xl border border-[#2dd4bf]/60 bg-[#f0fdfa] p-4 text-sm text-[#0f172a]"
                    >
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-[#1995ad]" />
                        <div>
                          <p className="font-bold text-[#0f172a]">
                            Datos listos para {businessName || "tu negocio"}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                            Redirigiendo a la pasarela segura de Stripe para completar el pago y enviar tus accesos a{" "}
                            <strong className="font-semibold text-[#0f172a]">{email}</strong>.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#475569]">
                        <input
                          type="checkbox"
                          required
                          checked={acceptedTerms}
                          onChange={(e) => setAcceptedTerms(e.target.checked)}
                          className="mt-0.5 size-4 shrink-0 rounded border-slate-300 accent-[#1995ad]"
                        />
                        <span>
                          Acepto los{" "}
                          <strong className="font-semibold text-[#0f172a]">
                            Términos y Condiciones de Apphouse
                          </strong>{" "}
                          y el{" "}
                          <strong className="font-semibold text-[#0f172a]">
                            Aviso de Privacidad de Apphouse
                          </strong>
                          .
                        </span>
                      </label>

                      <button
                        type="submit"
                        className="brand-gradient-bg mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:brightness-105"
                      >
                        Continuar a contratación
                        <ArrowRight size={16} />
                      </button>
                    </>
                  )}

                  {/* Sello de pago protegido con Stripe y tarjetas */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="flex items-start gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/media/brand/protegido.svg"
                        alt=""
                        aria-hidden
                        className="mt-0.5 h-3.5 w-auto shrink-0 object-contain"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#0f172a]">Tu pago está protegido</p>
                        <p className="mt-0.5 text-[0.73rem] leading-relaxed text-[#475569]">
                          Realiza tu pago de forma segura mediante Stripe. Aceptamos tarjetas de crédito y débito.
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
