"use client";

import { Menu, X } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { PonteLogo } from "@/components/ui/PonteLogo";
import { navLinks, site } from "@/data/site";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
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
          "fixed inset-x-0 top-0 z-50 border-b-2 bg-[#1b1433] transition-colors duration-200",
          scrolled ? "border-[#fbd304]" : "border-[#6c25c7]",
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-[4.5rem]">
          <a href="#inicio" aria-label="Ponte al Pedo: ir al inicio" className="shrink-0 rounded-lg">
            <PonteLogo surface="dark" className="h-10 lg:h-11" title="" />
          </a>

          <nav aria-label="Secciones de la página" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    aria-current={active === link.id ? "true" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-lg px-3 py-1.5 text-[0.88rem] font-bold transition-colors duration-150 xl:px-3.5",
                      active === link.id
                        ? "bg-[#fbd304] text-[#1b1433]"
                        : "text-[#f6f2f9] hover:bg-[#6c25c7] hover:text-[#fbd304]",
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
              <Button
                href={site.demoDownloadUrl}
                variant="pink"
                size="md"
                icon="play"
                className="whitespace-nowrap"
              >
                Calar la demo
              </Button>
            </div>
            <button
              type="button"
              aria-label="Abrir menú"
              aria-haspopup="dialog"
              onClick={() => menuRef.current?.showModal()}
              className="grid size-10 place-items-center rounded-xl border-2 border-[#fbd304] bg-[#1b1433] text-[#fbd304] transition-colors hover:bg-[#fbd304] hover:text-[#1b1433] lg:hidden"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <dialog ref={menuRef} aria-label="Menú principal" className="dialog-full">
        <div className="flex h-full flex-col bg-[#1b1433] text-[#f6f2f9]">
          <div className="container-x flex h-16 shrink-0 items-center justify-between border-b-2 border-[#6c25c7]">
            <PonteLogo surface="dark" className="h-10" />
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={closeMenu}
              className="grid size-10 place-items-center rounded-xl border-2 border-[#fbd304] bg-[#1b1433] text-[#fbd304]"
            >
              <X size={20} />
            </button>
          </div>
          <nav aria-label="Secciones de la página" className="container-x min-h-0 flex-1 overflow-y-auto pt-4">
            <ul>
              {navLinks.map((link, index) => (
                <li key={link.id} className="border-b border-[#f6f2f9]/15">
                  <a
                    href={`#${link.id}`}
                    onClick={closeMenu}
                    className="h-card flex items-baseline gap-4 py-4 text-[1.45rem] text-[#f6f2f9] hover:text-[#fbd304]"
                  >
                    <span className="font-display w-7 text-sm font-extrabold text-[#f62566]">0{index + 1}</span>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div
            onClick={closeMenu}
            className="container-x flex shrink-0 flex-col gap-3 border-t-2 border-[#6c25c7] pb-8 pt-5"
          >
            <Button
              href={site.demoDownloadUrl}
              variant="yellow"
              icon="play"
              className="w-full justify-between"
            >
              Calar la demo
            </Button>
            <p className="font-display text-center text-xs font-extrabold uppercase tracking-[0.07em] text-[#fbd304]">
              {site.slogan}
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
