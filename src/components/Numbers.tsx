"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ShieldCheck } from "lucide-react";
import { Reveal, h2 } from "./Reveal";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STATS = [
  { to: 0.2, from: 9.9, dec: 1, suffix: " s", label: "średni czas przelewu natychmiastowego" },
  { to: 0, from: 49, dec: 0, suffix: " zł", label: "za prowadzenie konta i wydanie karty" },
  { to: 150, from: 0, dec: 0, suffix: "+", label: "krajów bez prowizji za płatność kartą" },
];

const show = (v: number, dec: number) => v.toFixed(dec).replace(".", ",");

export default function Numbers() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-stat]").forEach((el, i) => {
          const s = STATS[i];
          const obj = { v: s.from };
          el.textContent = show(s.from, s.dec);
          gsap.to(obj, {
            v: s.to,
            duration: 1.8,
            ease: "expo.out",
            delay: i * 0.12,
            onUpdate: () => {
              el.textContent = show(obj.v, s.dec);
            },
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="liczby"
      data-pose="numbers"
      className="relative px-5 pb-16 pt-[48svh] md:flex md:h-[100svh] md:items-center md:px-8 md:py-0"
    >
      <div className="md:w-1/2 md:pr-6">
        <Reveal>
          <h2 className={h2}>
            Szybciej, niż
            <br />
            zdążysz mrugnąć.
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <dl className="mt-10 grid grid-cols-1 border-t border-line sm:grid-cols-3">
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className="flex flex-col-reverse justify-end border-b border-line py-5 sm:border-b-0 sm:border-r sm:pr-4 sm:last:border-r-0 sm:[&:not(:first-child)]:pl-5"
              >
                <dt className="mt-3 max-w-[22ch] text-[13px] leading-snug text-mute">{s.label}</dt>
                <dd className="font-display text-[clamp(2.75rem,5vw,5.25rem)] font-black leading-none whitespace-nowrap">
                  <span data-stat={i}>{show(s.to, s.dec)}</span>
                  <span className="text-[0.55em]">{s.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-8 flex max-w-[52ch] gap-3 text-[14px] leading-relaxed text-mute">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.5} aria-hidden />
            Szyfrowanie end-to-end, 3D Secure i potwierdzenie biometrią przy każdej płatności w sieci. Na rewersie
            nie ma pełnego numeru karty.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
