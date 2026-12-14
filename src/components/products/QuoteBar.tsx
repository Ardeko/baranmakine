"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { LiquidGlass } from "@/components/ui/LiquidGlass";
import { Phone, WhatsApp } from "@/components/ui/Icons";

/** Ürün sayfasında hero geçildikten sonra altta beliren cam teklif çubuğu */
export function QuoteBar({
  name,
  variant,
  quoteHref,
  phoneHref,
  labels,
}: {
  name: string;
  variant?: string;
  quoteHref: string;
  phoneHref: string;
  labels: { quote: string; call: string };
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const nearEnd = window.innerHeight + window.scrollY > document.body.scrollHeight - 700;
      setShow(window.scrollY > window.innerHeight * 0.75 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 sm:bottom-5"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 32 }}
        >
          <LiquidGlass tone="dark" className="flex w-full max-w-[720px] items-center justify-between gap-3 py-2 pr-2 pl-5 text-white" bezel={16} strength={36}>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold tracking-[-0.01em]">{name}</p>
              {variant && <p className="truncate text-[12px] text-white/55">{variant}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={phoneHref}
                aria-label={labels.call}
                className="grid size-10 place-items-center rounded-full bg-white/10 text-[18px] transition-colors hover:bg-white/20"
              >
                <Phone />
              </a>
              <a
                href={quoteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-semibold text-graphite transition-transform active:scale-[0.97]"
              >
                <WhatsApp className="text-[17px] text-[#1faa53]" />
                {labels.quote}
              </a>
            </div>
          </LiquidGlass>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
