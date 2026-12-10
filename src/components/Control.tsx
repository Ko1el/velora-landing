"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, Snowflake } from "lucide-react";
import { store, useAppState } from "@/lib/store";
import { Reveal, ease, h2 } from "./Reveal";

const POOL = [
  { n: "Piekarnia na rogu", a: -14.5 },
  { n: "Przelew od Ani", a: 120 },
  { n: "Bilet komunikacji", a: -4.4 },
  { n: "Kino, 2 bilety", a: -52 },
  { n: "Zwrot z nagród", a: 8.35 },
  { n: "Kwiaciarnia", a: -89 },
  { n: "Czynsz — część Kuby", a: 650 },
  { n: "Wypożyczalnia rowerów", a: -6 },
];

const fmt = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" });

type Tx = { id: number; n: string; a: number };

export default function Control() {
  const frozen = useAppState((s) => s.frozen);
  const panel = useRef<HTMLDivElement>(null);
  const inView = useInView(panel, { amount: 0.4 });
  const counter = useRef(4);
  const [txs, setTxs] = useState<Tx[]>(() => POOL.slice(0, 4).map((t, i) => ({ ...t, id: i })));

  // Strumień transakcji „na żywo” — tylko gdy panel jest widoczny i karta nie jest zamrożona
  useEffect(() => {
    if (frozen || !inView) return;
    const iv = setInterval(() => {
      const id = counter.current++;
      setTxs((prev) => [{ ...POOL[id % POOL.length], id }, ...prev].slice(0, 4));
    }, 2600);
    return () => clearInterval(iv);
  }, [frozen, inView]);

  return (
    <section
      id="kontrola"
      data-pose="control"
      className="relative px-5 pb-16 pt-[48svh] md:flex md:h-[100svh] md:items-center md:px-8 md:py-0"
    >
      <div className="md:ml-auto md:w-1/2 md:pl-6">
        <Reveal>
          <h2 className={h2}>
            Pełna kontrola.
            <br />
            <span className="text-mute">Zawsze na żywo.</span>
          </h2>
          <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-mute">
            Każda płatność pojawia się w aplikacji, zanim schowasz kartę. Zamrażasz ją jednym ruchem — spróbuj
            poniżej.
          </p>
        </Reveal>

        <Reveal delay={0.12}>
          <div ref={panel} className="panel mt-8 grid md:grid-cols-[1.4fr_1fr]">
            <div className="border-b border-line p-5 md:border-b-0 md:border-r">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[12px] font-medium uppercase tracking-[0.14em] text-mute">Ostatnie transakcje</h3>
                <span className="flex items-center gap-2 text-[12px] text-mute">
                  <span className={`size-1.5 rounded-full ${frozen ? "bg-mute" : "animate-pulse bg-indigo-bright"}`} />
                  {frozen ? "wstrzymane" : "na żywo"}
                </span>
              </div>
              <ul className="relative h-[208px] overflow-hidden" aria-live="polite">
                <AnimatePresence initial={false} mode="popLayout">
                  {txs.map((t) => (
                    <motion.li
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: -16 }}
                      animate={{ opacity: frozen ? 0.4 : 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.5, ease }}
                      className="flex h-[52px] items-center gap-3 border-b border-line last:border-b-0"
                    >
                      <span className="grid size-8 shrink-0 place-items-center border border-line">
                        {t.a > 0 ? (
                          <ArrowDownLeft className="size-4 text-indigo-bright" strokeWidth={1.75} aria-hidden />
                        ) : (
                          <ArrowUpRight className="size-4 text-mute" strokeWidth={1.75} aria-hidden />
                        )}
                      </span>
                      <span className="flex-1 truncate text-[14px]">{t.n}</span>
                      <span className={`text-[14px] tabular-nums ${t.a > 0 ? "text-ink" : "text-mute"}`}>
                        {t.a > 0 ? "+" : ""}
                        {fmt.format(t.a)}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>

            <div className="flex flex-col justify-between gap-6 p-5">
              <button
                type="button"
                role="switch"
                aria-checked={frozen}
                onClick={() => store.set({ frozen: !frozen })}
                className="group flex min-h-11 cursor-pointer items-start justify-between gap-4 text-left"
              >
                <span>
                  <span className="flex items-center gap-2 text-[14px] font-medium">
                    <Snowflake className="size-4 text-gold" strokeWidth={1.75} aria-hidden />
                    Zamroź kartę
                  </span>
                  <span className="mt-1 block text-[13px] text-mute">
                    {frozen ? "Płatności wstrzymane. Odmrozisz w sekundę." : "Zgubiona? Wstrzymaj płatności od ręki."}
                  </span>
                </span>
                <span
                  className={`relative mt-0.5 flex h-6 w-11 shrink-0 items-center border p-0.5 transition-colors duration-300 ${
                    frozen ? "justify-end border-gold bg-gold/15" : "justify-start border-line bg-void"
                  }`}
                >
                  <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 34 }} className={`size-4 ${frozen ? "bg-gold" : "bg-mute"}`} />
                </span>
              </button>

              <div>
                <div className="flex items-baseline justify-between text-[13px]">
                  <span className="text-mute">Limit dzienny</span>
                  <span className="tabular-nums">1 240 / 3 000 zł</span>
                </div>
                <div className="mt-2 h-1 bg-line">
                  <motion.div
                    className="h-full origin-left bg-indigo-bright"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 0.41 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease, delay: 0.3 }}
                  />
                </div>
                <p className="mt-3 text-[13px] text-mute">Zmieniasz go w aplikacji — działa natychmiast.</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
