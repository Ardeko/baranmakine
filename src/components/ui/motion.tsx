"use client";

/**
 * Kaydırmaya bağlı efektler ve sayaç. (Görünür olunca belirme efektleri: ./reveal.tsx — saf CSS.)
 */
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/cn";

export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_APPLE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Bir elemanın sayfa kaydırmasına göre 0→1 ilerlemesi.
 * Ölçümü JS ile yapar (yerel ViewTimeline eşlemesindeki kaymalardan etkilenmez).
 * start/end: [elemanKenarı (0=üst, 1=alt), görünümAlanı (0=üst, 1=alt)]
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  start: [number, number] = [0, 1],
  end: [number, number] = [1, 0],
): MotionValue<number> {
  const progress = useMotionValue(0);
  const [s0, s1] = start;
  const [e0, e1] = end;

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let top = 0;
    let height = 1;
    let vh = 1;
    const compute = () => {
      const from = top + height * s0 - vh * s1;
      const to = top + height * e0 - vh * e1;
      const y = window.scrollY;
      progress.set(to === from ? 0 : Math.min(1, Math.max(0, (y - from) / (to - from))));
    };
    const measure = () => {
      const r = el.getBoundingClientRect();
      top = r.top + window.scrollY;
      height = el.offsetHeight || 1;
      vh = window.innerHeight || 1;
      compute();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", compute, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", compute);
    };
  }, [ref, progress, s0, s1, e0, e1]);

  return progress;
}

/* -------------------------------------------------------------------------- */
/*  CountUp — görünür olunca sayıyı yerel biçimde sayar                         */
/* -------------------------------------------------------------------------- */
export function CountUp({
  value,
  decimals = 0,
  locale = "tr",
  duration = 1.8,
  className,
}: {
  value: number;
  decimals?: number;
  locale?: "tr" | "en";
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(n);
  const [display, setDisplay] = useState(() => fmt(value));

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, {
      duration,
      ease: EASE_OUT,
      onUpdate: (v) => setDisplay(fmt(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {display}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Parallax — kaydırmaya bağlı dikey kayma                                     */
/* -------------------------------------------------------------------------- */
export function Parallax({ children, offset = 80, className }: { children: ReactNode; offset?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const scrollYProgress = useScrollProgress(ref, [0, 1], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [offset, -offset]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  ExpandOnScroll — medya kaydırmayla büyür, köşeleri açılır                    */
/* -------------------------------------------------------------------------- */
export function ExpandOnScroll({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const scrollYProgress = useScrollProgress(ref, [0, 1], [0, 0.2]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.86, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], reduce ? [24, 24] : [48, 24]);
  return (
    <motion.div ref={ref} style={{ scale, borderRadius: radius }} className={cn("overflow-hidden", className)}>
      {children}
    </motion.div>
  );
}
