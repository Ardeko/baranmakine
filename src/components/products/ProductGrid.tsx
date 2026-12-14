"use client";

import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CompareModels } from "./CompareModels";
import { Picture } from "@/components/ui/Picture";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ChevronRight } from "@/components/ui/Icons";
import { EASE_OUT } from "@/components/ui/motion";
import { cn } from "@/lib/cn";

export interface GridItem {
  id: string;
  family: string;
  familyName: string;
  name: string;
  variant?: string;
  tagline: string;
  highlights: string[];
  href: string;
  imageKey: string;
  specs: Record<string, string>;
  portrait: boolean;
}

export function ProductGrid({
  items,
  families,
  labels,
}: {
  items: GridItem[];
  families: { id: string; label: string; count: number }[];
  labels: { all: string; explore: string; filter: string; compare: string; close: string; model: string; missing: string };
}) {
  const [active, setActive] = useState<string>("all");

  // #astar gibi bir bağlantıyla gelindiyse o aileyi seç
  useEffect(() => {
    const apply = () => {
      const h = window.location.hash.replace("#", "");
      setActive(families.some((f) => f.id === h) ? h : "all");
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [families]);

  const select = (id: string) => {
    setActive(id);
    const url = id === "all" ? window.location.pathname : `${window.location.pathname}#${id}`;
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("hashchange"));
  };

  const visible = active === "all" ? items : items.filter((i) => i.family === active);
  const tabs = [{ id: "all", label: labels.all, count: items.length }, ...families];

  return (
    <div>
      {families.map(({ id }) => <div key={id} id={id} aria-hidden className="scroll-mt-28" />)}
      <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row sm:flex-wrap lg:mb-10">
        <div role="group" aria-label={labels.filter} className="hidden flex-wrap items-center gap-1 rounded-xl bg-white p-1.5 ring-1 ring-black/5 sm:flex">
          <LayoutGroup id="family-tabs">
            {tabs.map(t => (
              <button
                key={t.id}
                type="button"
                aria-pressed={active === t.id}
                onClick={() => select(t.id)}
                className={cn(
                  "relative z-10 rounded-lg px-3 py-2.5 text-[14px] font-medium whitespace-nowrap transition-colors",
                  active === t.id ? "text-white" : "text-steel hover:bg-paper hover:text-graphite",
                )}
              >
                {active === t.id && (
                  <motion.span layoutId="family-pill" className="absolute inset-0 -z-10 rounded-lg bg-graphite"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                {t.label}
                <span className={cn("ml-2 tabular-nums", active === t.id ? "text-gold-light" : "text-steel")}>{t.count}</span>
              </button>
            ))}
          </LayoutGroup>
        </div>
        <select aria-label={labels.filter} value={active} onChange={e => select(e.target.value)}
          className="h-12 w-full rounded-[10px] border border-mist bg-white px-4 font-medium [color-scheme:light] sm:hidden">
          {tabs.map(t => <option key={t.id} value={t.id}>{t.label} ({t.count})</option>)}
        </select>
        <CompareModels items={items} visible={visible} labels={labels} />
      </div>
      <motion.ul layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((item, i) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: Math.min(i, 6) * 0.03 }}
              className="flex min-w-0"
            >
              <SpotlightCard className="flex w-full rounded-[16px]" tone="light">
                <Link
                  href={item.href}
                  className="group relative flex w-full flex-col overflow-hidden rounded-[16px] bg-white p-6 ring-1 ring-black/[0.03] transition-shadow duration-500 hover:shadow-[0_40px_80px_-40px_rgba(0,0,0,0.28)] sm:p-7"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] bg-[radial-gradient(80%_70%_at_50%_45%,#ffffff,#f4f3ef)]">
                    <div className="floor-shadow" />
                    <Picture
                      k={item.imageKey}
                      alt={item.variant ? `${item.name} — ${item.variant}` : item.name}
                      sizes="(min-width:1024px) 380px, (min-width:640px) 45vw, 90vw"
                      priority={i < 2}
                      className={cn("absolute inset-0 z-10 flex items-center justify-center", item.portrait ? "p-[5%]" : "p-[8%]")}
                      imgClassName="h-auto max-h-full w-auto max-w-full object-contain transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="mt-6 flex flex-1 flex-col">
                    <p className="text-[12px] font-semibold tracking-[0.14em] text-gold-deep uppercase">{item.familyName}</p>
                    <h2 className="mt-2 font-display text-[1.375rem] leading-tight font-semibold tracking-[-0.02em] text-graphite">
                      {item.name}
                    </h2>
                    {item.variant && <p className="mt-0.5 text-[15px] font-medium text-steel">{item.variant}</p>}
                    <p className="mt-3 text-[15px] leading-relaxed text-steel">{item.tagline}</p>
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {item.highlights.map((h) => (
                        <li key={h} className="rounded-full bg-paper px-3 py-1 text-[12.5px] font-medium text-graphite/75">
                          {h}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-auto inline-flex items-center gap-0.5 pt-6 text-[15px] font-medium text-gold-deep transition-colors group-hover:text-graphite">
                      {labels.explore}
                      <ChevronRight className="transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </SpotlightCard>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
