"use client";

import { useRef, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { FINISHES, store, useAppState, type Finish } from "@/lib/store";
import { Reveal, h2 } from "./Reveal";

const ORDER: Finish[] = ["indigo", "graphite", "champagne"];

export default function Finishes() {
  const finish = useAppState((s) => s.finish);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  // Wzorzec radiogroup: strzałki przenoszą wybór i fokus
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + ORDER.length) % ORDER.length;
    store.set({ finish: ORDER[next] });
    refs.current[next]?.focus();
  };

  return (
    <section
      id="wykonczenia"
      data-pose="finishes"
      className="relative flex flex-col justify-end px-5 pb-12 pt-[48svh] md:h-[100svh] md:px-8 md:pb-8 md:pt-0"
    >
      <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
        <Reveal className="md:col-span-4">
          <h2 className={h2}>
            Wybierz
            <br />
            swój metal.
          </h2>
          <p className="mt-5 max-w-[38ch] text-[15px] leading-relaxed text-mute">
            Trzy wykończenia ze szczotkowanej stali. Plan zmieniasz, kiedy chcesz — bez okresu wypowiedzenia.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-8">
          <div role="radiogroup" aria-label="Wykończenie karty" className="grid gap-2 sm:grid-cols-3">
            {ORDER.map((f, i) => {
              const d = FINISHES[f];
              const on = f === finish;
              return (
                <button
                  key={f}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => store.set({ finish: f })}
                  onKeyDown={(e) => onKey(e, i)}
                  className="panel relative cursor-pointer p-5 text-left transition-colors duration-200 hover:border-indigo-bright/50"
                >
                  {on && (
                    <motion.span
                      layoutId="finish-active"
                      className="pointer-events-none absolute -inset-px border border-gold"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                  <span className="flex items-center justify-between">
                    <span className="flex items-center gap-3">
                      <span className="size-4 rounded-full ring-1 ring-white/20" style={{ background: d.swatch }} />
                      <span className="text-[17px] font-medium">{d.label}</span>
                    </span>
                    <span className="text-[12px] uppercase tracking-[0.14em] text-mute">{d.tier}</span>
                  </span>
                  <span className="mt-6 block text-[22px] font-medium tracking-tight">{d.price}</span>
                  <span className="mt-3 block space-y-1.5">
                    {d.perks.map((p) => (
                      <span key={p} className="flex items-center gap-2 text-[13px] text-mute">
                        <Check className="size-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden />
                        {p}
                      </span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
