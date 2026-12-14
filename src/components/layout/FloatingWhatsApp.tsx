"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LiquidGlass } from "@/components/ui/LiquidGlass";
import { WhatsApp } from "@/components/ui/Icons";

/** Sağ altta beliren WhatsApp kısayolu. Ürün sayfalarında (kendi teklif çubukları var) gizlenir. */
export function FloatingWhatsApp({ href, label }: { href: string; label: string }) {
  const pathname = usePathname() || "/";
  const [visible, setVisible] = useState(false);
  const isProductPage = /^\/(urunler|en\/products)\/[^/]+\/?$/.test(pathname);

  useEffect(() => {
    const lineup = document.getElementById("makineler");
    const onScroll = () => setVisible(lineup
      ? lineup.getBoundingClientRect().top < window.innerHeight * .65
      : window.scrollY > window.innerHeight * .95);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return (
    <AnimatePresence>
      {visible && !isProductPage && !/\/(iletisim|contact)\/?$/.test(pathname) && (
        <motion.div
          className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
          initial={{ opacity: 0, scale: 0.6, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 12 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
        >
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="block rounded-full">
            <LiquidGlass as="span" tone="clear" className="grid size-14 place-items-center text-[26px] text-white" bezel={14} strength={34}>
              <span className="absolute inset-1 -z-[1] rounded-full bg-[#25d366]/85" aria-hidden />
              <WhatsApp className="relative" />
            </LiquidGlass>
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
