"use client";

import { ArrowUpRight } from "lucide-react";
import { useMotionPref } from "@/components/providers/MotionProvider";
import { ApphouseLogo } from "@/components/ui/ApphouseLogo";
import { PRICING_REFERENCE_DATE } from "@/data/plans";
import { footerLinks, site } from "@/data/site";
import { cn } from "@/lib/utils";

/** Pie de página limpio sobre fondo blanco plano, siguiendo la maqueta oficial. */
export function Footer() {
  const { userReduced, setUserReduced } = useMotionPref();

  return (
    <footer className="bg-section-plain border-t border-slate-200 text-[#0f172a]">
      <div className="container-x pb-10 pt-14 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <ApphouseLogo tone="color" className="h-9" />
            <p className="mt-4 max-w-xs text-[1.05rem] font-semibold text-[#0f172a]">
              Tu negocio merece su propia app de pedidos.
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#475569]">
              Servicio tecnológico por licenciamiento mensual con la marca de tu establecimiento.
            </p>
            <a
              href={site.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 text-sm font-semibold text-[#1e56a0] transition-colors hover:border-[#1995ad] hover:bg-[#f0fdfa]"
            >
              Página oficial de Apphouse
              <ArrowUpRight size={15} />
            </a>
          </div>

          <nav aria-label="Secciones de la página (pie)" className="lg:col-span-4">
            <p className="eyebrow text-[#1995ad]">Secciones</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[0.9rem]">
              {footerLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="inline-flex min-h-8 items-center text-[#475569] transition-colors hover:font-medium hover:text-[#1e56a0]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="eyebrow text-[#1995ad]">Alcance del servicio</p>
            <ul className="mt-4 space-y-2.5 text-[0.88rem] leading-relaxed text-[#475569]">
              <li>
                Incluye app para consumidores finales (con tu marca), app para repartidores, panel web y app de gestión.
              </li>
              <li>
                Paquetes Micro ($4,000), Pyme ($7,650) y Multi ($13,500 MXN/mes, IVA incluido · referencia al {PRICING_REFERENCE_DATE}).
              </li>
              <li>
                El establecimiento organiza sus entregas; Apphouse proporciona la tecnología y no suministra repartidores ni realiza el reparto físico.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl leading-relaxed">
            <strong className="font-semibold text-slate-700">Nota:</strong> {site.prototypeNotice}
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={userReduced}
            onClick={() => setUserReduced(!userReduced)}
            className="group flex min-h-9 shrink-0 items-center gap-2.5 self-start rounded-full text-xs font-semibold text-slate-700 sm:self-auto"
          >
            Reducir animaciones
            <span
              aria-hidden
              className={cn(
                "relative h-5 w-9 rounded-full transition-colors duration-200",
                userReduced ? "bg-[#1995ad]" : "bg-slate-300",
              )}
            >
              <span
                className={cn(
                  "absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-xs transition-transform duration-200",
                  userReduced ? "translate-x-4" : "translate-x-0",
                )}
              />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
