"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

/**
 * Liquid Glass malzemesi.
 * - Tüm tarayıcılarda: bulanıklık + doygunluk + kenar parlaması + ince degrade çerçeve.
 * - Chromium'da ek olarak: kenarlarda ışığı büken gerçek kırılma (SVG displacement map
 *   + backdrop-filter: url(#…)). Harita, elemanın boyutuna göre çalışma anında üretilir.
 */

let refractionSupport: boolean | null = null;
function supportsRefraction() {
  if (refractionSupport !== null) return refractionSupport;
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent;
  const chromium = /Chrome\/\d+|Chromium\/\d+|Edg\/\d+/.test(ua) && !/Firefox\//.test(ua);
  const reduced = window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  refractionSupport = chromium && !reduced;
  return refractionSupport;
}

/** Yuvarlatılmış dikdörtgen için kenar kırılma haritası (R=x, G=y yer değiştirme) */
function buildDisplacementMap(w: number, h: number, radius: number, bezel: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const data = ctx.createImageData(w, h);
  const px = data.data;
  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(radius, hw, hh);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = x + 0.5 - hw;
      const cy = y + 0.5 - hh;
      const qx = Math.abs(cx) - (hw - r);
      const qy = Math.abs(cy) - (hh - r);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outside = Math.hypot(ox, oy);
      const sd = outside + Math.min(Math.max(qx, qy), 0) - r; // < 0 içeride
      const depth = -sd;
      let dx = 0;
      let dy = 0;
      if (depth < bezel) {
        let nx: number;
        let ny: number;
        if (qx > 0 && qy > 0) {
          nx = ox / (outside || 1);
          ny = oy / (outside || 1);
        } else if (qx > qy) {
          nx = 1;
          ny = 0;
        } else {
          nx = 0;
          ny = 1;
        }
        nx *= Math.sign(cx) || 1;
        ny *= Math.sign(cy) || 1;
        // Dışbükey mercek profili: kenara yaklaştıkça bükülme artar
        const t = 1 - Math.max(depth, 0) / bezel;
        const m = 1 - Math.sqrt(1 - t * t);
        dx = -nx * m;
        dy = -ny * m;
      }
      const i = (y * w + x) * 4;
      px[i] = 128 + dx * 127;
      px[i + 1] = 128 + dy * 127;
      px[i + 2] = 128;
      px[i + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL();
}

type GlassProps<T extends ElementType> = {
  as?: T;
  tone?: "dark" | "light" | "clear";
  /** px; varsayılan tam hap (pill) */
  radius?: number;
  /** Kırılma efektini aç/kapat (büyük yüzeylerde kapalı tutun) */
  refract?: boolean;
  /** Kenar kırılma bandı genişliği (px) */
  bezel?: number;
  /** Bükülme şiddeti (px) */
  strength?: number;
  blur?: number;
  className?: string;
  innerClassName?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className" | "style">;

export function LiquidGlass<T extends ElementType = "div">({
  as,
  tone = "dark",
  radius = 9999,
  refract = true,
  bezel = 16,
  strength = 46,
  blur,
  className,
  style,
  children,
  ...rest
}: GlassProps<T>) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const rawId = useId();
  const filterId = `lg${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const [map, setMap] = useState<{ url: string; w: number; h: number } | null>(null);

  useEffect(() => {
    if (!refract || !supportsRefraction()) return;
    const el = ref.current;
    if (!el) return;
    let lastW = 0;
    let lastH = 0;
    type IdleWin = Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const w0 = window as IdleWin;
    let pending: number | null = null;
    const cancel = () => {
      if (pending === null) return;
      if (w0.cancelIdleCallback) w0.cancelIdleCallback(pending);
      else window.clearTimeout(pending);
      pending = null;
    };
    const idle = (cb: () => void) =>
      w0.requestIdleCallback ? w0.requestIdleCallback(cb, { timeout: 1500 }) : window.setTimeout(cb, 200);
    const update = () => {
      cancel();
      // Haritayı ilk boyamayı/etkileşimi bekletmeden, tarayıcı boşa çıkınca üret
      pending = idle(() => {
        pending = null;
        const w = Math.round(el.offsetWidth);
        const h = Math.round(el.offsetHeight);
        if (!w || !h || (w === lastW && h === lastH)) return;
        if (w * h > 900_000) return; // çok büyük yüzeylerde atla
        lastW = w;
        lastH = h;
        const url = buildDisplacementMap(w, h, Math.min(radius, h / 2, w / 2), bezel);
        if (url) setMap({ url, w, h });
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancel();
    };
  }, [refract, radius, bezel]);

  const vars: CSSProperties & Record<string, string | number> = {
    "--lg-radius": radius >= 9999 ? "9999px" : `${radius}px`,
    ...(blur ? { "--lg-blur": `${blur}px` } : {}),
    ...(map ? { "--lg-filter": `url(#${filterId})` } : {}),
  };

  return (
    <Tag
      ref={ref}
      data-tone={tone === "dark" ? undefined : tone}
      className={cn("lg", map && "lg-refract", className)}
      style={{ ...vars, ...style }}
      {...rest}
    >
      <span className="lg-backdrop" aria-hidden />
      <span className="lg-tint" aria-hidden />
      <span className="lg-shine" aria-hidden />
      {map && (
        <svg aria-hidden width="0" height="0" style={{ position: "absolute", width: 0, height: 0 }}>
          <filter
            id={filterId}
            x="0"
            y="0"
            width={map.w}
            height={map.h}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </Tag>
  );
}
