"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Picture } from "@/components/ui/Picture";
import { ArrowUpRight, ChevronRight } from "@/components/ui/Icons";
import { EASE_OUT } from "@/components/ui/motion";

export interface ProcessItem {
  kicker: string;
  title: string;
  text: string;
  link: string;
  href: string;
  imageKey: string;
  alt: string;
}

export function ProcessStory({ items }: { items: ProcessItem[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const current = items[active];
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-[7%]">
      <div className="relative aspect-[1.55] overflow-hidden rounded-[18px] bg-white lg:order-2 lg:aspect-[1.14]">
        <span className="absolute top-4 left-5 text-sm font-semibold text-gold-deep tabular-nums sm:top-7 sm:left-8" aria-hidden>
          0{active + 1} / 0{items.length}
        </span>
        <div className="floor-shadow" />
        {items.map((item, i) => (
          <motion.div key={item.href} initial={false}
            animate={{
              opacity: i === active ? 1 : 0,
              scale: reduce || i === active ? 1 : 0.94,
              x: reduce || i === active ? 0 : i < active ? -44 : 44,
            }}
            transition={{ duration: reduce ? 0 : .6, ease: EASE_OUT }}
            aria-hidden={i !== active}
            className="absolute inset-0 flex items-center justify-center px-[12%] py-[9%]">
            <Picture k={item.imageKey} alt={item.alt} sizes="(min-width: 1024px) 45vw, 85vw"
              className="flex h-full w-full items-center justify-center"
              imgClassName="max-h-full w-auto object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,.12)]" />
          </motion.div>
        ))}
        <Link href={current.href} aria-label={current.alt} className="absolute right-4 bottom-4 grid size-10 place-items-center rounded-full bg-graphite text-xl text-white transition-colors hover:bg-gold-deep sm:right-7 sm:bottom-7">
          <ArrowUpRight />
        </Link>
      </div>
      <div className="divide-y divide-black/15 border-y border-black/15">
        {items.map((item, i) => (
          <div key={item.kicker}>
            <h3>
              <button type="button" aria-expanded={active === i} aria-controls={"step-" + i} aria-disabled={active === i}
                onClick={() => setActive(i)}
                className="flex w-full items-center gap-5 py-5 text-left text-2xl font-[550] tracking-tight transition-colors hover:text-gold-deep aria-expanded:text-gold-deep sm:py-6 sm:text-3xl">
                <span className="text-sm font-medium tabular-nums">0{i + 1}</span>
                {item.kicker}
                <ChevronRight className={"ml-auto text-xl transition-transform duration-500 " + (i === active ? "rotate-90" : "")} />
              </button>
            </h3>
            <div id={"step-" + i} inert={i !== active}
              className={"grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-expo)] " +
                (i === active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <div className="overflow-hidden">
                <div className="pb-7 pl-9">
                  <p className="text-[17px] font-semibold tracking-tight">{item.title}</p>
                  <p className="mt-2 max-w-[32rem] text-[15px] leading-relaxed text-steel sm:text-base">{item.text}</p>
                  <Link href={item.href} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-gold-deep hover:underline">
                    {item.link} <ArrowUpRight className="text-lg" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
