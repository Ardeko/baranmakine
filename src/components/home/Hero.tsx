"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionStyle } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { Picture } from "@/components/ui/Picture";
import { useScrollProgress } from "@/components/ui/motion";
import { Reveal } from "@/components/ui/reveal";
import type { Dict } from "@/i18n/dict";
import { WindingPlayer } from "./WindingPlayer";
import styles from "./Hero.module.css";

const CoilCanvas = dynamic(() => import("./CoilCanvas"), { ssr: false });

export function Hero({ copy, productsHref }: { copy: Dict["hero"]; productsHref: string }) {
  const host = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [inStory, setInStory] = useState(false);
  const reduce = useReducedMotion();
  const prepare = useCallback(() => setReady(true), []);
  const fallback = useCallback(() => setReady(false), []);
  const progress = useScrollProgress(host, [0, 0], [1, 1]);
  const textOpacity = useTransform(progress, [0, .24], [1, 0]);
  const textY = useTransform(progress, [0, .26], [0, -58]);
  const captionOpacity = useTransform(progress, [.58, .82], [0, 1]);
  const captionY = useTransform(progress, [.58, .82], [30, 0]);
  const center = useTransform(progress, [.12, .65], [0, 1]);
  const reveal = useTransform(progress, [.04, .23], [0, 1]);
  const animated = ready && !reduce;
  useEffect(() => {
    setEnabled(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [reduce]);
  useMotionValueEvent(progress, "change", v => setInStory(v > .24));
  const slides = [
    { image: "editorial/hero-sarim", name: copy.winding, href: productsHref + "#sarma" },
    { image: "details/d2-kesim-bicaklari", name: copy.cutting, href: productsHref + "#astar" },
    { image: "editorial/e3-kalip", name: copy.tooling, href: "#ozel-imalat" },
  ];
  const change = (delta: number) => setIndex(i => (i + delta + slides.length) % slides.length);
  const slide = slides[index];
  const showResult = () => {
    const rect = host.current?.getBoundingClientRect();
    if (!rect) return;
    const top = rect.top + window.scrollY + rect.height - window.innerHeight;
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 2.8, easing: v => v * v * (3 - 2 * v) });
    else window.scrollTo({top, behavior: "smooth"});
  };

  return (
    <section ref={host} className={styles.hero} data-animated={!!animated} data-nav="dark" data-nav-label="Baran Makine" aria-labelledby="hero-title"
      onTouchStart={e => {
        const t = e.touches[0];
        touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={e => {
        if (!touch.current || inStory || (e.target as Element).closest("dialog")) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > Math.max(55, 1.5 * Math.abs(dy))) change(dx > 0 ? -1 : 1);
        touch.current = null;
      }}>
      <div className={styles.stage}>
        <motion.div className={styles.images} aria-hidden style={animated ? { opacity: textOpacity } : undefined}>
          {slides.map((s, i) => (
            <div key={s.image} className={styles.frame} data-active={i === index && !(i === 0 && animated)}>
              <Picture k={s.image} alt="" sizes={i === 0 ? "(max-width: 700px) 200vw, 110vw" : "(max-width: 700px) 100vw, 68vw"}
                priority={i === 0} placeholder={false} fill imgClassName="object-cover" />
            </div>
          ))}
        </motion.div>
        {enabled && (
          <motion.div aria-hidden className={styles.canvasWrap} data-ready={ready} style={{ opacity: index === 0 ? 1 : reveal }}>
            <motion.div className={styles.viewport} style={{ "--center": center } as MotionStyle}>
              <CoilCanvas hero progress={progress} playing={!viewing && (index === 0 || inStory)} onReady={prepare} onUnavailable={fallback} className="absolute inset-0" />
            </motion.div>
          </motion.div>
        )}
        {animated && <motion.div className={styles.finish} style={{ opacity: captionOpacity, y: captionY }} aria-hidden>
          {copy.caption} <em>{copy.captionAccent}</em>
        </motion.div>}
        <motion.div className={`container-x ${styles.inner}`} inert={!!animated && inStory} style={animated ? { opacity: textOpacity } : undefined}>
          <motion.div className={styles.copy} style={animated ? { y: textY } : undefined}>
            <Reveal onLoad as="p" y={12} blur={0} className={styles.eyebrow}>{copy.eyebrow}</Reveal>
            <h1 id="hero-title" aria-label={[copy.line1, copy.line2, copy.accent].join(" ")}>
              <span><span>{copy.line1}</span></span>{" "}
              <span><span>{copy.line2} <em>{copy.accent}</em></span></span>
            </h1>
            <Reveal as="p" onLoad y={15} blur={0} delay={0.23} className={styles.lede}>{copy.lede}</Reveal>
            <Reveal onLoad y={14} blur={0} delay={0.33} className={styles.actions}>
              <Link href={productsHref} className="gold-button">{copy.explore}<ArrowRight /></Link>
              <WindingPlayer onOpenChange={setViewing} copy={copy} machines={slides[0].href} />
            </Reveal>
          </motion.div>
          <div className={styles.bottom}>
            <div className={styles.controls}>
              <button type="button" aria-label={copy.previous} onClick={() => change(-1)}><ArrowRight className="rotate-180" /></button>
              <button type="button" aria-label={copy.next} onClick={() => change(1)}><ArrowRight /></button>
              <span aria-hidden>0{index + 1}</span>
              <div className={styles.track} aria-hidden><i style={{ transform: "translateX(" + 100 * index + "%)" }} /></div>
              <span aria-hidden>0{slides.length}</span>
            </div>
            {animated && <button className={styles.scrollHint} onClick={showResult}><span aria-hidden />{copy.scroll}</button>}
            <div className={styles.caption} aria-live="polite" aria-atomic="true">
              <Link key={slide.name} href={slide.href}><i />{slide.name}<ArrowUpRight /></Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
