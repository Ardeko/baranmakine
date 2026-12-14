"use client";

import { useRef, type PointerEvent } from "react";
import brand from "@/generated/brand.json";

/**
 * Altbilgideki büyük stencil logotip.
 * Konturla değil, temiz SVG dolgusuyla çizilir (iç içe geçen çizgi sorunu yok).
 * İmleç gezindikçe harfler altın bir spot ışığıyla aydınlanır; dokunmatik ekranlarda ışık kendiliğinden süzülür.
 */
export function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const { w, h, d } = brand.word;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    el.dataset.lit = "1";
  };
  const onLeave = () => {
    if (ref.current) ref.current.dataset.lit = "";
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className="footer-wordmark relative select-none" aria-hidden>
      <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full">
        <defs>
          <linearGradient id="fw-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.17" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <path d={d} fill="url(#fw-base)" />
      </svg>
      <div className="footer-wordmark-spot pointer-events-none absolute inset-0">
        <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full">
          <defs>
            <linearGradient id="fw-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f6e2b0" />
              <stop offset="0.5" stopColor="#d4ae6a" />
              <stop offset="1" stopColor="#9b7330" />
            </linearGradient>
          </defs>
          <path d={d} fill="url(#fw-gold)" />
        </svg>
      </div>
    </div>
  );
}
