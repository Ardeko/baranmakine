"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMotionValue, useReducedMotion } from "motion/react";
import { ArrowUpRight, Close } from "@/components/ui/Icons";
import { Picture } from "@/components/ui/Picture";
import type { Dict } from "@/i18n/dict";
import styles from "./Hero.module.css";

const CoilCanvas = dynamic(() => import("./CoilCanvas"), { ssr: false });
const frames = ["details/d1-hadde-yuvasi", "editorial/hero-sarim", "editorial/e1-altin-sarim"];

function PlayIcon() {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden><path d="M7 4.7Q7 3.2 8.4 4L21 11.2Q22.4 12 21 12.8L8.4 20Q7 20.8 7 19.3Z" /></svg>;
}

export function WindingPlayer({ copy, machines, onOpenChange }: { onOpenChange: (open: boolean) => void; copy: Dict["hero"]; machines: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [stage, setStage] = useState(0);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (ready || !open) return;
    const timer = window.setTimeout(() => setFallback(true), 1800);
    return () => clearTimeout(timer);
  }, [ready, open]);

  useEffect(() => progress.on("change", v => {
    if (range.current) range.current.value = String(v);
    setStage(v < 0.31 ? 0 : v < 0.82 ? 1 : 2);
  }), [progress]);

  useEffect(() => {
    if (!playing || (!ready && !fallback)) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const v = Math.min(1, progress.get() + Math.min(60, now - last) / 8500);
      last = now;
      progress.set(v);
      if (v === 1) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, progress, ready, fallback]);

  useEffect(() => () => { if (open) window.__lenis?.start(); }, [open]);

  const toggle = () => {
    if (progress.get() >= 1) progress.set(0);
    setPlaying(!playing);
  };

  return (
    <>
      <button type="button" className={styles.play} aria-haspopup="dialog" onClick={() => {
        progress.set(0);
        setOpen(true);
        onOpenChange(true);
        setPlaying(!reduce);
        window.__lenis?.stop();
        dialog.current?.showModal();
      }}>
        <span><PlayIcon /></span>{copy.play}
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label={copy.animation} data-lenis-prevent
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
        onClose={() => { onOpenChange(false); setOpen(false); setReady(false); setFallback(false); setPlaying(false); }}>
        {open && (
          <div>
            <div className={styles.scene}>
              {!ready && <Picture k={frames[stage]} alt="" fill sizes="80vw" imgClassName="object-cover" />}
              <CoilCanvas playing={playing} onReady={() => setReady(true)} onUnavailable={() => { setFallback(true); setReady(false); }} progress={progress} reduced={!!reduce} className="absolute inset-0" />
              <button className={styles.close} onClick={() => dialog.current?.close()} aria-label={copy.close}><Close /></button>
            </div>
            <div className={styles.console}>
              <p aria-live="polite">{copy.steps[stage]}</p>
              <div>
                <button type="button" aria-label={playing ? copy.pause : progress.get() >= 1 ? copy.restart : copy.playAnimation} onClick={toggle}>
                  {playing ? <svg width="18" height="18" fill="currentColor" viewBox="0 0 18 18" aria-hidden><path d="M4 2h3v14H4zm7 0h3v14h-3z" /></svg> : <PlayIcon />}
                </button>
                <input ref={range} type="range" aria-label={copy.timeline} min="0" max="1" step="0.01" defaultValue="0"
                  onChange={e => { setPlaying(false); progress.set(e.currentTarget.valueAsNumber); }} />
              </div>
              <Link href={machines} onClick={() => dialog.current?.close()}>{copy.view}<ArrowUpRight /></Link>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
