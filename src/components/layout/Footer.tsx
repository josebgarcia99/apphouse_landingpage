"use client";

import { ArrowRight } from "lucide-react";
import { PRICING_REFERENCE_DATE } from "@/data/plans";
import { footerLinks, site } from "@/data/site";

export function Footer() {
  return (
    <footer className="bg-[#1b1433] text-[#f6f2f9]">
      <div className="container-x pb-10 pt-14 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-center text-center lg:col-span-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/media/brand/logo-ponte-vertical.svg"
              alt="Ponte al Pedo"
              className="mx-auto h-32 w-auto object-contain sm:h-36"
            />
            <p className="font-display mt-4 max-w-sm text-balance text-[0.86rem] font-extrabold uppercase leading-snug tracking-[0.05em] text-[#fbd304]">
              Lánzate desde la tercera cuerda con tu app,{" "}
              <span className="text-[#f62566]">sin comisiones gandallas.</span>
            </p>
            <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#f6f2f9]/80">
              Tu propia app con tu marca, tu panel de control y 0% de comisión sobre tus ventas.
            </p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("pontealpedo:open-checkout"))}
              className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-[#fbd304] bg-[#f62566] px-5 text-sm font-extrabold text-[#f6f2f9] shadow-[3px_3px_0px_#fbd304] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#fbd304] hover:text-[#1b1433]"
            >
              ¡Subir mi app al ring!
              <ArrowRight size={16} strokeWidth={2.6} />
            </button>
          </div>

          <nav aria-label="Secciones de la página (pie)" className="lg:col-span-4">
            <p className="font-display text-[0.84rem] font-extrabold uppercase tracking-[0.08em] text-[#f62566]">En la cartelera</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-[0.9rem]">
              {footerLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="inline-flex min-h-8 items-center text-[#f6f2f9]/85 transition-colors hover:font-bold hover:text-[#fbd304]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="font-display text-[0.84rem] font-extrabold uppercase tracking-[0.08em] text-[#fbd304]">Las reglas claras</p>
            <ul className="mt-4 space-y-2.5 text-[0.88rem] leading-relaxed text-[#f6f2f9]/80">
              <li>
                Incluye la app para tus clientes (con tu marca), la app para tus repartidores, panel de control en compu y app en celular para administrar tu negocio.
              </li>
              <li>
                Un solo paquete parejo: anualidad ($2,500), mensualidad ($400) y $0.10 USD (al tipo de cambio del día) por pedido entregado, más I.V.A. (precios vigentes a {PRICING_REFERENCE_DATE}).
              </li>
              <li>
                Tú mandas con tus propios repartidores; Ponte al Pedo te pone toda la plataforma tecnológica y no realiza el reparto físico.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#f6f2f9]/15 pt-6 text-xs text-[#f6f2f9]/70">
          <p className="max-w-3xl leading-relaxed">
            <strong className="font-bold text-[#fbd304]">Nota:</strong> {site.prototypeNotice}
          </p>
        </div>
      </div>
    </footer>
  );
}
