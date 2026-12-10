"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

const LINKS = [
  ["Kontrola", "#kontrola"],
  ["Liczby", "#liczby"],
  ["Wykończenia", "#wykonczenia"],
] as const;

export function Mark() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <rect x="3" y="5" width="12" height="12" rx="2.5" />
      <rect x="9" y="8" width="12" height="12" rx="2.5" />
    </svg>
  );
}

export default function Nav() {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      className="fixed inset-x-0 top-0 z-50 flex h-14 items-stretch justify-between border-b border-line bg-void/40 backdrop-blur-md md:h-16"
    >
      <a href="#karta" className="flex items-center gap-2.5 px-5 md:px-8" aria-label="Velora — początek strony">
        <Mark />
        <span className="text-[17px] font-medium tracking-tight">velora</span>
      </a>
      <nav aria-label="Główna" className="hidden items-center gap-9 md:flex">
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} className="text-[13px] text-mute transition-colors duration-200 hover:text-ink">
            {label}
          </a>
        ))}
      </nav>
      <a
        href="#start"
        className="group flex items-center gap-3 bg-ink px-5 text-[12px] font-medium uppercase tracking-[0.14em] text-void transition-colors duration-200 hover:bg-white md:px-8"
      >
        Otwórz konto
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={1.75} />
      </a>
    </motion.header>
  );
}
