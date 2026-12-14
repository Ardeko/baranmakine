"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionStyle } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Phone } from "@/components/ui/Icons";
import { Picture } from "@/components/ui/Picture";
import { useScrollProgress } from "@/components/ui/motion";
import { Reveal } from "@/components/ui/reveal";
import { site } from "@/content/site";
import type { Dict } from "@/i18n/dict";
import styles from "./Hero.module.css";

const CoilCanvas = dynamic(() => import("./CoilCanvas"), { ssr: false });

/**
 * Açılış: 3B şarnel sarımı. Sunucu çıktısında görsel yoktur; sahne hazır olunca yumuşakça belirir.
 * Fotoğraf yalnızca WebGL çalışmadığında veya ziyaretçi hareketi azaltmayı seçtiğinde gösterilir.
 */
export function Hero({ copy, productsHref }: { copy: Dict["hero"]; productsHref: string }) {
  const host = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [inStory, setInStory] = useState(false);
  const reduce = useReducedMotion();
  const prepare = useCallback(() => setReady(true), []);
  const fallback = useCallback(() => { setReady(false); setFailed(true); }, []);
  const progress = useScrollProgress(host, [0, 0], [1, 1]);
  const textOpacity = useTransform(progress, [0, .24], [1, 0]);
  const textY = useTransform(progress, [0, .26], [0, -58]);
  const captionOpacity = useTransform(progress, [.58, .82], [0, 1]);
  const captionY = useTransform(progress, [.58, .82], [30, 0]);
  const center = useTransform(progress, [.12, .65], [0, 1]);
  const animated = ready && !reduce;
  const still = enabled === false || failed;
  useEffect(() => {
    setEnabled(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [reduce]);
  useMotionValueEvent(progress, "change", v => setInStory(v > .24));
  const showResult = () => {
    const rect = host.current?.getBoundingClientRect();
    if (!rect) return;
    const top = rect.top + window.scrollY + rect.height - window.innerHeight;
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 2.8, easing: v => v * v * (3 - 2 * v) });
    else window.scrollTo({top, behavior: "smooth"});
  };

  return (
    <section ref={host} className={styles.hero} data-animated={!!animated} data-nav="dark" data-nav-label="Baran Makine" aria-labelledby="hero-title">
      <div className={styles.stage}>
        {still && (
          <div className={styles.images} aria-hidden>
            <div className={styles.frame}>
              <Picture k="editorial/hero-sarim" alt="" sizes="(max-width: 760px) 200vw, 110vw" placeholder={false} fill imgClassName="object-cover" />
            </div>
          </div>
        )}
        {enabled && !failed && (
          <div aria-hidden className={styles.canvasWrap} data-ready={ready}>
            <motion.div className={styles.viewport} style={{ "--center": center } as MotionStyle}>
              <CoilCanvas hero progress={progress} playing onReady={prepare} onUnavailable={fallback} className="absolute inset-0" />
            </motion.div>
          </div>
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
              <a href={`tel:${site.phone.e164}`} className={styles.call}>
                <span aria-hidden><Phone /></span>
                <span><small>{copy.call}</small>{site.phone.display}</span>
              </a>
            </Reveal>
          </motion.div>
          <div className={styles.bottom}>
            {animated && <button type="button" className={styles.scrollHint} onClick={showResult}><span aria-hidden />{copy.scroll}</button>}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
