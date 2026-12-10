"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Reveal, ease, h2 } from "./Reveal";

export default function Closing() {
  const [note, setNote] = useState(false);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(false), 4200);
    return () => clearTimeout(t);
  }, [note]);

  return (
    <section
      id="start"
      data-pose="closing"
      className="relative flex min-h-[100svh] flex-col overflow-hidden px-5 md:h-[100svh] md:px-8"
    >
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center pt-[36svh] pb-10 text-center md:pt-[34svh]">
        <Reveal>
          <h2 className={`${h2} text-[clamp(2.5rem,5.2vw,5.25rem)]`}>
            Twoje pieniądze.
            <br />
            Twoje zasady.
          </h2>
          <p className="mx-auto mt-5 max-w-[46ch] text-[15px] leading-relaxed text-mute">
            Konto zakładasz w 5 minut, z dowodem i selfie. Karta wirtualna działa od razu, metalowa przychodzi w 3
            dni robocze.
          </p>
        </Reveal>
        <Reveal delay={0.12} className="mt-7 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setNote(true)} className="btn-primary group">
            Załóż konto w 5 minut
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={1.75} />
          </button>
          <a href="#kontrola" className="btn-ghost">
            Jak to działa
          </a>
        </Reveal>
        <div className="mt-4 h-6" aria-live="polite">
          <AnimatePresence>
            {note && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.4, ease }}
                className="text-[13px] text-gold"
              >
                To projekt koncepcyjny — rejestracja nie jest dostępna.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <footer className="relative z-10 flex flex-col gap-3 border-t border-line py-5 text-[12px] text-mute md:flex-row md:items-center md:justify-between">
        <p>© 2026 Velora. Projekt koncepcyjny — to nie jest oferta ani prawdziwy bank.</p>
        <nav aria-label="Stopka" className="flex gap-6">
          <a href="#karta" className="transition-colors hover:text-ink">
            Do góry
          </a>
          <a href="#wykonczenia" className="transition-colors hover:text-ink">
            Plany
          </a>
        </nav>
      </footer>

      {/* Gigantyczny znak ucięty dolną krawędzią kadru */}
      <div
        aria-hidden
        className="font-display pointer-events-none absolute inset-x-0 bottom-0 translate-y-[42%] select-none text-center text-[min(27vw,40svh)] font-bold leading-none whitespace-nowrap text-indigo/25"
      >
        VELORA
      </div>
    </section>
  );
}
