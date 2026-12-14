"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { AnimatePresence, motion, useScroll, useTransform, useReducedMotion, type MotionValue } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { ArrowUpRight, ChevronRight, Close, Globe, Menu, Phone, WhatsApp } from "@/components/ui/Icons";
import type { Locale } from "@/i18n/config";
import styles from "./SiteHeader.module.css";

export interface NavFamily {
  id: string;
  name: string;
  count: string;
  href: string;
  image: string;
}

export interface HeaderProps {
  locale: Locale;
  labels: {
    products: string;
    about: string;
    contact: string;
    quote: string;
    menuOpen: string;
    menuClose: string;
    home: string;
    language: string;
    call: string;
    whatsapp: string;
    email: string;
    allProducts: string;
    custom: string;
    explore: string;
    navLabel: string;
  };
  links: { home: string; products: string; about: string; contact: string; custom: string };
  productPaths: Record<string, string>;
  pathPairs: [string, string][];
  contact: { phoneHref: string; phoneDisplay: string; whatsappHref: string | null; emailHref: string; email: string };
  families: NavFamily[];
}

const EASE: [number, number, number, number] = [.16, 1, .3, 1];

function Vernier({ y, className }: { y: MotionValue<number>; className?: string }) {
  const minor = useTransform(y, (v) => `${(-v * 0.22) % 6}px`);
  const major = useTransform(y, (v) => `${(-v * 0.22) % 30}px`);
  const mask = "linear-gradient(90deg,transparent,#000 18%,#000 82%,transparent)";
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-x-6 bottom-0 h-[8px]", className)} style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <motion.span
        className="absolute inset-x-0 bottom-0 h-[4px]"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.42) 0 1px, transparent 1px 6px)",
          backgroundPositionX: minor,
        }}
      />
      <motion.span
        className="absolute inset-x-0 bottom-0 h-[8px]"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg, rgba(226,192,128,0.85) 0 1px, transparent 1px 30px)",
          backgroundPositionX: major,
        }}
      />
    </span>
  );
}

/* ------------------------------ Bölüm etiketi ------------------------------ */
function ContextLabel({ label, fallback }: { label: string; fallback: string }) {
  const text = label || fallback;
  return (
    <span className="relative block h-5 min-w-0 overflow-hidden" aria-hidden>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="block truncate text-[13.5px] leading-5 font-medium tracking-[-0.005em] text-white/85"
          initial={{ y: 18, opacity: 0, filter: "blur(4px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -18, opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function SiteHeader({ locale, labels, links, pathPairs, productPaths, contact, families }: HeaderProps) {
  const pathname = usePathname() || "/";
  const here = pathname.endsWith("/") ? pathname : pathname + "/";
  const isHome = here === links.home;
  const [scrolled, setScrolled] = useState(false);
  const [panel, setPanel] = useState<"products" | "language" | null>(null);
  const [hash, setHash] = useState("");
  const [product, setProduct] = useState("");
  const header = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const { scrollYProgress, scrollY } = useScroll();
  // Tercih yalnızca tarayıcıda bilinir; ilk çizim sunucu çıktısıyla aynı kalmalı.
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && !!prefersReduced;
  const [context, setContext] = useState("");
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [pinned, setPinned] = useState(false);
  const compact = scrolled && !hover && !focus && !panel && !pinned;
  const idx = locale === "tr" ? 0 : 1;
  const pair = pathPairs.find((p) => p[idx] === here);
  const other = locale === "tr" ? "en" : "tr";
  const alternate = pair?.[1 - idx] ?? (other === "en" ? "/en/" : "/");
  const selected = productPaths[here] ?? product;
  const productQuery = (id: string, lang: Locale) => id ? "?" + (lang === "tr" ? "urun" : "product") + "=" + encodeURIComponent(id) : "";
  const quote = links.contact + productQuery(selected, locale) + "#teklif";
  const nav = [
    [links.home, labels.home],
    [links.products, labels.products],
    [links.custom, labels.custom],
    [links.about, labels.about],
    [links.contact, labels.contact],
  ];
  const dismiss = () => {
    setPanel(null);
    setPinned(false);
    sheet.current?.close();
  };

  useEffect(() => {
    dismiss();
    const sync = () => {
      setHash(window.location.hash);
      setProduct(new URLSearchParams(window.location.search).get(locale === "tr" ? "urun" : "product") ?? "");
    };
    sync();
    const onScroll = () => {
      setScrolled(window.scrollY > 125);
      if (window.scrollY < 125) setPinned(false);
    };
    // Altında bulunduğumuz bölümü okumak için yalnızca görünüm alanındaki geçişleri izle.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setContext((entry.target as HTMLElement).dataset.navLabel || "Baran Makine");
      }
    }, { rootMargin: "-12% 0px -76% 0px" });
    document.querySelectorAll("main [data-nav-label], footer").forEach(el => observer.observe(el));
    onScroll();
    const outside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) { setPanel(null); setPinned(false); }
    };
    const desktop = window.matchMedia("(min-width: 1080px)");
    desktop.addEventListener("change", dismiss);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", sync);
    window.addEventListener("quotechange", sync);
    window.addEventListener("pointerdown", outside);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", dismiss);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("quotechange", sync);
      window.removeEventListener("pointerdown", outside);
      window.__lenis?.start();
    };
  }, [pathname, locale]);

  useEffect(() => {
    if (!panel && !pinned) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const el = header.current;
      if (el?.contains(document.activeElement)) {
        el.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
      }
      setPanel(null);
      setPinned(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [panel, pinned]);

  const langLink = (
    <a href={alternate + productQuery(product, other) + hash} hrefLang={other} lang={other} onClick={dismiss}>
      <Globe />{other === "tr" ? "Türkçe" : "English"}
    </a>
  );

  return (
    <header
      ref={header}
      className={styles.header}
      data-compact={compact}
      onPointerEnter={e => { if (e.pointerType === "mouse") setHover(true); }}
      onPointerLeave={e => { if (e.pointerType === "mouse") setHover(false); }}
      onFocusCapture={e => { if (e.target.matches(":focus-visible")) setFocus(true); }}
      data-scrolled={scrolled}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setFocus(false); setPanel(null); setPinned(false); } }}
    >
      <div className={styles.row}>
        <Link href={links.home} aria-label={"BARAN MAKİNE · " + labels.home} onClick={dismiss} className={styles.logo}><Logo /></Link>
        {compact && (
          <button type="button" className={styles.context} aria-label={(context || "Baran Makine") + " · " + labels.menuOpen} onClick={() => setPinned(true)}>
            <ContextLabel label={context} fallback="Baran Makine" />
            <Menu />
          </button>
        )}
        <nav className={styles.nav} aria-label={labels.navLabel}>
          {nav.map(([url, name]) => {
            const custom = isHome && hash === "#ozel-imalat";
            const current = url === links.home ? isHome && !custom : url === links.custom ? custom : here.startsWith(url);
            const machines = url === links.products;
            return (
              <div key={url} className={styles.item} data-current={current}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setPanel(machines ? "products" : null); }}
                onPointerLeave={(e) => { if (e.pointerType === "mouse" && machines) setPanel(null); }}
              >
                {machines && here === url ? <a href={url} aria-current="page" onClick={dismiss}>{name}</a> :
                  <Link href={url} aria-current={url === here ? "page" : undefined} onClick={() => { dismiss(); setHash(url === links.custom ? "#ozel-imalat" : ""); }}>{name}</Link>}
                {machines && <>
                  <button aria-label={labels.products + " — " + labels.navLabel} aria-expanded={panel === "products"} aria-controls="machine-panel"
                    onClick={(e) => setPanel(e.detail && window.matchMedia("(hover: hover)").matches ? "products" : panel === "products" ? null : "products")}><ChevronRight /></button>
                  <div id="machine-panel" className={styles.panel} hidden={panel !== "products"}>
                    <ul>
                      {families.map((f) => (
                        <li key={f.id}>
                          <a href={f.href} onClick={dismiss}>
                            <img width="134" height="92" alt="" src={f.image} />
                            <span>{f.name}</span>
                            <small>{f.count}</small>
                          </a>
                        </li>
                      ))}
                    </ul>
                    <a href={links.products} className={styles.all} onClick={dismiss}>{labels.allProducts}<ArrowUpRight /></a>
                  </div>
                </>}
              </div>
            );
          })}
        </nav>
        <div className={styles.actions}>
          <div className={styles.language}>
            <button aria-expanded={panel === "language"} aria-label={locale.toUpperCase() + " · " + labels.language} onClick={() => setPanel(panel === "language" ? null : "language")}>
              <Globe />{locale.toUpperCase()}<ChevronRight />
            </button>
            <div hidden={panel !== "language"}>{langLink}</div>
          </div>
          <Link href={quote} className="gold-button" onClick={dismiss}>{labels.quote} <ArrowUpRight /></Link>
          <button className={styles.menu} aria-haspopup="dialog" aria-label={labels.menuOpen}
            onClick={() => { sheet.current?.showModal(); window.__lenis?.stop(); }}><Menu /></button>
        </div>
      </div>
      <div className={styles.caliper} aria-hidden>
        {!reduce && <Vernier y={scrollY} />}
        <motion.span className={styles.progress} style={{ scaleX: scrollYProgress }} />
      </div>
      <dialog ref={sheet} id="mobile-nav" aria-label={labels.navLabel} className={styles.sheet} data-lenis-prevent
        onClose={() => window.__lenis?.start()}>
        <div className={styles.sheetTop}>
          <Link href={links.home} onClick={dismiss}><Logo /></Link>
          <button aria-label={labels.menuClose} onClick={dismiss}><Close /></button>
        </div>
        <nav>
          {nav.map(([url, name]) => <a key={url} href={url} onClick={dismiss}>{name}<ArrowUpRight /></a>)}
        </nav>
        <div className={styles.sheetContact}>
          {langLink}
          <a href={contact.phoneHref}><Phone />{contact.phoneDisplay}</a>
          {contact.whatsappHref && <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer"><WhatsApp />{labels.whatsapp}</a>}
          <a href={contact.emailHref}>{contact.email}</a>
        </div>
      </dialog>
    </header>
  );
}
