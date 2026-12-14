/**
 * Görünür olunca beliren içerik — saf CSS + tek bir IntersectionObserver (RevealObserver).
 * React/Motion bileşeni değildir: sunucuda render edilir, hydration maliyeti yoktur.
 *  - Varsayılan: ekrana girince (html.js + .is-in) CSS geçişiyle belirir.
 *  - onLoad / trigger="mount": JS beklemeden, sayfa yüklenirken CSS animasyonuyla belirir (üst kısım / LCP).
 *  - JS yoksa içerik her zaman görünür.
 */
import type { CSSProperties, ElementType, ReactNode } from "react";
import { cn, parseEm } from "@/lib/cn";

type RevealTag = "div" | "section" | "p" | "span" | "li" | "ul" | "h1" | "h2" | "h3" | "figure" | "article";

export function Reveal({
  children,
  as = "div",
  className,
  delay = 0,
  y = 28,
  blur = 10,
  duration = 1.1,
  onLoad = false,
  style,
}: {
  children: ReactNode;
  as?: RevealTag;
  className?: string;
  delay?: number;
  y?: number;
  blur?: number;
  duration?: number;
  /** Sayfa yüklenirken hemen oynat (ekrana girmeyi bekleme) */
  onLoad?: boolean;
  style?: CSSProperties;
}) {
  const Tag = as as ElementType;
  const vars = {
    "--rd": `${delay}s`,
    "--ry": `${y}px`,
    "--rb": `${blur}px`,
    "--rdur": `${duration}s`,
  } as CSSProperties;
  return (
    <Tag data-reveal={onLoad ? "load" : ""} className={className} style={{ ...vars, ...style }}>
      {children}
    </Tag>
  );
}

/** Başlıkları kelime kelime maskeden çıkarır. *vurgu* işaretli kısım emClassName ile. */
export function WordReveal({
  text,
  as = "h2",
  className,
  emClassName = "font-serif italic font-normal text-gold tracking-normal",
  delay = 0,
  stagger = 0.06,
  trigger = "inView",
  id,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  emClassName?: string;
  delay?: number;
  stagger?: number;
  trigger?: "inView" | "mount";
  id?: string;
}) {
  const Tag = as as ElementType;
  const segments = parseEm(text);
  let index = 0;
  return (
    <Tag
      id={id}
      className={className}
      aria-label={text.replace(/\*/g, "")}
      data-reveal-words={trigger === "mount" ? "load" : ""}
      style={{ "--wd": `${delay}s`, "--ws": `${stagger}s` } as CSSProperties}
    >
      {segments.map((seg, si) =>
        seg.text.split(/(\s+)/).map((word, wi) => {
          if (!word) return null;
          if (/^\s+$/.test(word)) return <span key={`${si}-${wi}`}> </span>;
          const i = index++;
          return (
            <span key={`${si}-${wi}`} aria-hidden className="wr-mask">
              <span className={cn("wr-word", seg.em && emClassName)} style={{ "--i": i } as CSSProperties}>
                {word}
              </span>
            </span>
          );
        }),
      )}
    </Tag>
  );
}
