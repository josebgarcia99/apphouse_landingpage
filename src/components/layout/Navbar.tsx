"use client";

import { Menu, X } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useDemo } from "@/components/providers/DemoProvider";
import { ApphouseLogo } from "@/components/ui/ApphouseLogo";
import { Button } from "@/components/ui/Button";
import { navLinks } from "@/data/site";
import { cn } from "@/lib/utils";

/** Barra de navegación superior con franja de degradado y logotipo a color. */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const { openDemo } = useDemo();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 16));

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.id))
      .filter((element): element is HTMLElement => element !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
          else setActive((current) => (current === entry.target.id ? null : current));
        });
      },
      { rootMargin: "-40% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => menuRef.current?.close();

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-all duration-300",
          scrolled
            ? "border-slate-200/90 bg-white/95 shadow-xs backdrop-blur-md"
            : "border-slate-200/70 bg-[#eef2f6]/95 backdrop-blur-sm",
        )}
      >
        {/* Franja superior con el degradado oficial */}
        <div aria-hidden className="brand-gradient-bg h-1 w-full" />

        <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-[4.25rem]">
          <a href="#inicio" aria-label="Apphouse: ir al inicio" className="shrink-0 rounded-lg">
            <ApphouseLogo tone="color" className="h-8 lg:h-9" title="" />
          </a>

          <nav aria-label="Secciones de la página" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    aria-current={active === link.id ? "true" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-full px-3 py-1.5 text-[0.86rem] font-medium transition-colors duration-200 xl:px-3.5",
                      active === link.id
                        ? "bg-[#1995ad]/12 font-semibold text-[#1e56a0]"
                        : "text-[#475569] hover:bg-slate-200/60 hover:text-[#0f172a]",
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <Button variant="light" size="md" icon="play" onClick={openDemo} className="whitespace-nowrap">
                Probar la demo
              </Button>
            </div>
            <button
              type="button"
              aria-label="Abrir menú"
              aria-haspopup="dialog"
              onClick={() => menuRef.current?.showModal()}
              className="grid size-10 place-items-center rounded-xl border border-slate-300 bg-white text-slate-800 transition-colors hover:bg-slate-100 lg:hidden"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <dialog ref={menuRef} aria-label="Menú principal" className="dialog-full">
        <div className="flex h-full flex-col bg-white text-[#0f172a]">
          <div aria-hidden className="brand-gradient-bg h-1 w-full" />
          <div className="container-x flex h-16 shrink-0 items-center justify-between border-b border-slate-200">
            <ApphouseLogo tone="color" className="h-8" />
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={closeMenu}
              className="grid size-10 place-items-center rounded-xl border border-slate-300 bg-slate-50"
            >
              <X size={20} />
            </button>
          </div>
          <nav aria-label="Secciones de la página" className="container-x min-h-0 flex-1 overflow-y-auto pt-4">
            <ul>
              {navLinks.map((link, index) => (
                <li key={link.id} className="border-b border-slate-200">
                  <a
                    href={`#${link.id}`}
                    onClick={closeMenu}
                    className="h-card flex items-baseline gap-4 py-4 text-[1.45rem] text-[#0f172a] hover:text-[#1e56a0]"
                  >
                    <span className="tabular w-6 font-mono text-xs font-semibold text-[#1995ad]">
                      0{index + 1}
                    </span>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="container-x flex shrink-0 flex-col gap-3 border-t border-slate-200 pb-8 pt-5">
            <Button
              variant="light"
              icon="play"
              onClick={() => {
                closeMenu();
                openDemo();
              }}
              className="w-full justify-between"
            >
              Probar la demo interactiva
            </Button>
            <p className="text-center text-xs text-slate-500">
              Tu propio canal de pedidos, con la marca de tu establecimiento
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
