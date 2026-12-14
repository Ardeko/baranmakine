"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Picture } from "@/components/ui/Picture";
import { ChevronRight, Close, Expand } from "@/components/ui/Icons";
import { EASE_OUT } from "@/components/ui/motion";
import { cn } from "@/lib/cn";

export function Gallery({
  images,
  alt,
  labels,
}: {
  images: string[];
  alt: string;
  labels: { viewLarge: string; prev: string; next: string; close: string };
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [dir, setDir] = useState(0);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);

  const go = useCallback(
    (delta: number) => {
      setDir(delta);
      setOpen((o) => (o === null ? o : (o + delta + images.length) % images.length));
    },
    [images.length],
  );

  const visible = open !== null;
  useEffect(() => {
    if (!visible) return;
    window.__lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        const controls = Array.from(document.querySelectorAll<HTMLButtonElement>('[role=dialog][aria-modal=true] button'));
        if (controls.length) {
          e.preventDefault();
          const index = controls.indexOf(document.activeElement as HTMLButtonElement);
          controls[(index + (e.shiftKey ? -1 : 1) + controls.length) % controls.length].focus();
        }
      }
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
      window.__lenis?.start();
      lastTrigger.current?.focus();
    };
  }, [visible, go]);

  const single = images.length === 1;

  return (
    <>
      <ul
        className={cn(
          "grid gap-3 sm:gap-4",
          single ? "grid-cols-1 sm:max-w-[640px]" : images.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {images.map((k, i) => (
          <li key={k}>
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setDir(0);
                setOpen(i);
              }}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-white ring-1 ring-black/[0.05]"
              aria-label={`${labels.viewLarge}: ${alt} (${i + 1}/${images.length})`}
            >
              <Picture
                k={k}
                alt=""
                sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
                fill
                placeholder={false}
                imgClassName="object-contain p-3 transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
              />
              <span className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-black/55 text-[15px] text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setOpen(null)}
          >
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={open}
                custom={dir}
                className="relative h-[78svh] w-[min(92vw,1100px)]"
                initial={{ opacity: 0, x: dir * 60, scale: dir === 0 ? 0.96 : 1 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
                onClick={(e) => e.stopPropagation()}
                drag={single ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) go(1);
                  else if (info.offset.x > 80) go(-1);
                }}
              >
                <Picture k={images[open]} alt={`${alt} (${open + 1}/${images.length})`} sizes="92vw" fill placeholder={false} imgClassName="object-contain" />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              autoFocus
              onClick={() => setOpen(null)}
              aria-label={labels.close}
              className="absolute top-5 right-5 grid size-11 place-items-center rounded-full bg-white/10 text-[22px] text-white transition-colors hover:bg-white/20"
            >
              <Close />
            </button>
            {!single && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(-1);
                  }}
                  aria-label={labels.prev}
                  className="absolute top-1/2 left-4 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-[24px] text-white transition-colors hover:bg-white/20 sm:left-6"
                >
                  <ChevronRight className="rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(1);
                  }}
                  aria-label={labels.next}
                  className="absolute top-1/2 right-4 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-[24px] text-white transition-colors hover:bg-white/20 sm:right-6"
                >
                  <ChevronRight />
                </button>
                <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[13px] text-white/60 tabular-nums">
                  {open + 1} / {images.length}
                </p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
