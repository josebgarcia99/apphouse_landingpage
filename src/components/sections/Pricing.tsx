"use client";

import { ArrowUpRight, Check, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  OFFICIAL_URL,
  PRICING_REFERENCE_DATE,
  planById,
  plans,
  type PlanId,
} from "@/data/plans";
import { cn, formatInt, formatMXN } from "@/lib/utils";

/**
 * Sección 6 (Fondo con diseño geométrico `back_obtienes.png`):
 * Paquetes y precios conforme a la Sección 4 del PDF, sin calculadora,
 * mostrando licenciamiento mensual, envíos incluidos, envío adicional y tope mensual.
 */
export function Pricing() {
  const [planId, setPlanId] = useState<PlanId>("pyme");
  const dialogRef = useRef<HTMLDialogElement>(null);

  const plan = planById(planId);

  const choosePlan = (id: PlanId) => {
    setPlanId(id);
    dialogRef.current?.showModal();
  };

  return (
    <section
      id="planes"
      aria-labelledby="planes-titulo"
      className="bg-section-planes relative border-b border-slate-200/80 text-[#0f172a]"
    >
      <div className="container-x py-20 sm:py-24 lg:py-28">
        <SectionHeading
          id="planes-titulo"
          tone="light"
          align="center"
          eyebrow="Selección de paquete · Paquetes y precios"
          title="Elige el paquete ideal para tu establecimiento"
          subtitle="Selecciona el paquete según el número de envíos que realizas al mes y las sucursales de tu negocio. Sin comisiones de intermediación por venta."
        />

        {/* ---------- 3 tarjetas de paquetes (estilo maqueta oficial) ---------- */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((item, index) => {
            const selected = item.id === planId;
            return (
              <Reveal key={item.id} delay={index * 0.06} className="h-full">
                <article
                  onClick={() => setPlanId(item.id)}
                  className={cn(
                    "group relative flex h-full cursor-pointer flex-col rounded-3xl border bg-white p-7 transition-all duration-300 sm:p-8",
                    selected
                      ? "border-[#1995ad] shadow-[0_20px_45px_-15px_rgba(25,149,173,0.32)] ring-2 ring-[#2dd4bf]/60 -translate-y-1"
                      : "border-slate-200/90 shadow-sm hover:-translate-y-0.5 hover:border-[#1995ad]/50 hover:shadow-md",
                  )}
                >
                  {/* Encabezado de tarjeta */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-semibold text-[#1e56a0]">
                      {item.branches}
                    </span>
                    {selected ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f0fdfa] px-3 py-1 text-xs font-bold text-[#1995ad]">
                        <span aria-hidden className="size-2 rounded-full bg-[#2dd4bf]" />
                        Seleccionado
                      </span>
                    ) : item.badge ? (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        {item.badge}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="h-card mt-5 text-[1.9rem] text-[#0f172a]">{item.name}</h3>
                  <p className="mt-1 text-sm text-[#475569]">{item.audience}</p>

                  {/* Licenciamiento mensual */}
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <p className="flex items-baseline gap-1.5">
                      <span className="h-display text-[2.85rem] font-extrabold text-[#0f172a] sm:text-[3.1rem]">
                        {formatMXN(item.monthly)}
                      </span>
                      <span className="text-sm font-semibold text-[#475569]">MXN / mes</span>
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Licenciamiento mensual · IVA incluido · Facturación disponible
                    </p>
                  </div>

                  {/* Recuadro de condiciones de envíos (Tabla 4 del PDF) */}
                  <div className="mt-5 rounded-2xl border border-[#2dd4bf]/45 bg-[#f0fdfa] p-4">
                    <p className="text-[0.95rem] font-bold text-[#0f172a]">
                      {formatInt(item.includedOrders)} envíos incluidos al mes
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#1e56a0]">
                      <strong className="font-bold">{formatMXN(item.extraOrderFee, 2)} MXN</strong> por envío adicional (IVA incluido)
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-[#1995ad]/20 pt-2.5 text-xs">
                      <span className="font-medium text-[#475569]">Tope de envíos al mes:</span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-bold text-[#0f172a] shadow-2xs">
                        {item.monthlyCap}
                      </span>
                    </div>
                  </div>

                  {/* Lista de características */}
                  <ul className="mt-6 space-y-3 text-[0.9rem] text-[#334155]">
                    {item.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          size={17}
                          strokeWidth={2.6}
                          className="mt-0.5 shrink-0 text-[#1995ad]"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Botón de acción */}
                  <div className="mt-auto pt-7">
                    <Button
                      variant={selected ? "light" : "outline-dark"}
                      onClick={() => choosePlan(item.id)}
                      className="w-full justify-between"
                    >
                      {`Elegir paquete ${item.name}`}
                    </Button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* ---------- Modal de confirmación de paquete ---------- */}
        <dialog
          ref={dialogRef}
          aria-labelledby="resumen-titulo"
          className="dialog-card"
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
        >
          <div className="rounded-3xl border border-slate-200 bg-white p-7 text-[#0f172a] shadow-2xl sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <DemoBadge tone="light" interactive={false}>
                Resumen del paquete seleccionado
              </DemoBadge>
              <button
                type="button"
                aria-label="Cerrar resumen"
                onClick={() => dialogRef.current?.close()}
                className="-mr-2 -mt-2 grid size-10 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>
            <h3 id="resumen-titulo" className="h-card mt-4 text-[1.75rem] text-[#0f172a]">
              Paquete {plan.name}
            </h3>
            <dl className="mt-5 space-y-3 border-y border-slate-200 py-5 text-[0.92rem]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#475569]">Licenciamiento mensual</dt>
                <dd className="tabular font-bold text-[#0f172a]">
                  {formatMXN(plan.monthly)} MXN · IVA incluido
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#475569]">Alcance</dt>
                <dd className="font-semibold text-[#0f172a]">{plan.branches}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#475569]">Envíos incluidos al mes</dt>
                <dd className="tabular font-semibold text-[#0f172a]">
                  {formatInt(plan.includedOrders)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#475569]">Envío adicional (IVA incluido)</dt>
                <dd className="tabular font-semibold text-[#1e56a0]">
                  {formatMXN(plan.extraOrderFee, 2)} MXN
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#475569]">Tope de envíos al mes</dt>
                <dd className="font-semibold text-[#0f172a]">{plan.monthlyCap}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-[#475569]">
              Este prototipo es demostrativo y no procesa pagos ni recopila datos fiscales. Valores de
              referencia al {PRICING_REFERENCE_DATE}. Para realizar la contratación en línea visita la página
              oficial de Apphouse.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                variant="light"
                icon="none"
                onClick={() => dialogRef.current?.close()}
                className="px-6"
              >
                Entendido
              </Button>
              <a
                href={OFFICIAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 text-sm font-semibold text-[#1e56a0] transition-colors hover:border-[#1995ad] hover:bg-[#f0fdfa]"
              >
                Contratar en la página oficial
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </dialog>
      </div>
    </section>
  );
}
