"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { motion, type Variants } from "motion/react";
import { ArrowRight, ChartColumnIncreasing, Star, Zap } from "lucide-react";

gsap.registerPlugin(useGSAP);

const LINES = ["PIENIĄDZE", "PŁYNĄ", "INACZEJ"];

const FEATURES = [
  { icon: Zap, title: "Przelewy w sekundę", desc: "Wysyłaj i odbieraj w czasie rzeczywistym" },
  { icon: ChartColumnIncreasing, title: "Mądre analizy", desc: "Śledź wydatki, planuj, oszczędzaj" },
  { icon: Star, title: "Nagrody, które mają sens", desc: "Zwroty za zakupy co miesiąc" },
];

const ease = [0.16, 1, 0.3, 1] as const;

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 1.5 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  // Kropkowa matryca „zapala się” losowo — skokowe przejście jak na wyświetlaczu
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(".hero-char", {
          opacity: 1,
          duration: 0.45,
          ease: "steps(4)",
          stagger: { each: 0.03, from: "random" },
          delay: 0.55,
        });
        gsap.from(".hero-line", { yPercent: 35, duration: 1.6, ease: "expo.out", stagger: 0.1, delay: 0.5 });
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="karta"
      data-pose="hero"
      className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-6 pt-[52svh] md:h-[100svh] md:min-h-0 md:px-8 md:pb-8 md:pt-0"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end md:gap-6">
        <h1
          aria-label="Pieniądze płyną inaczej"
          className="font-display text-[min(12.5vw,13svh)] font-black leading-[0.86] md:col-span-6 md:text-[min(7.1vw,13svh)]"
        >
          {LINES.map((line) => (
            <span key={line} aria-hidden className="hero-line block whitespace-nowrap">
              {[...line].map((c, i) => (
                <span key={i} className="hero-char">
                  {c}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 1.3 }}
          className="md:col-span-3"
        >
          <p className="max-w-[36ch] text-[15px] leading-relaxed text-mute">
            Mądrzejszy sposób, by płacić, zarządzać i przesyłać pieniądze — z kontrolą w czasie rzeczywistym,
            bezpiecznymi transakcjami i nagrodami w standardzie.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="#start" className="btn-primary group">
              Załóż konto
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={1.75} />
            </a>
            <a href="#kontrola" className="btn-ghost">
              Zobacz funkcje
            </a>
          </div>
        </motion.div>

        <motion.ul variants={list} initial="hidden" animate="show" className="border-t border-line md:col-span-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <motion.li key={title} variants={item} className="flex items-center gap-4 border-b border-line py-3.5">
              <span className="grid size-10 shrink-0 place-items-center border border-line bg-void-2/60">
                <Icon className="size-[18px] text-gold" strokeWidth={1.5} aria-hidden />
              </span>
              <div>
                <p className="text-[14px] font-medium">{title}</p>
                <p className="text-[13px] text-mute">{desc}</p>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
