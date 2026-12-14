"use client";

import { useId, useState } from "react";
import { CopyButton } from "@/components/contact/CopyButton";
import { Directions, MapPin } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

/**
 * Gizlilik dostu harita: Google'a, kullanıcı "Haritayı yükle" diyene kadar bağlantı kurulmaz.
 */
export function MapEmbed({
  embedSrc,
  directionsHref,
  address,
  labels,
  hours,
  hoursLabel,
  copyValue,
  copyLabels,
  copyAriaLabel,
  tone = "dark",
  className,
}: {
  embedSrc: string;
  directionsHref: string;
  address: string[];
  labels: { load: string; note: string; directions: string; title: string };
  hours?: string;
  hoursLabel?: string;
  copyValue?: string;
  copyLabels?: { copy: string; copied: string };
  copyAriaLabel?: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const glowId = useId();
  const gridId = useId();
  const dark = tone === "dark";

  return (
    <div
      className={cn(
        "relative grid w-full min-h-[420px] place-items-center overflow-hidden rounded-[18px] transition-shadow duration-300",
        dark
          ? "bg-ink-3 ring-1 ring-white/[0.08] shadow-[0_32px_70px_-40px_rgba(0,0,0,0.75)]"
          : "bg-paper ring-1 ring-graphite/[0.07] shadow-[0_24px_60px_-38px_rgba(13,15,46,0.2)]",
        className,
      )}
    >
      {loaded ? (
        <>
          {!ready && (
            <div
              aria-hidden
              className={cn(
                "absolute inset-0 flex items-center justify-center",
                dark ? "bg-ink-3 text-white/60" : "bg-paper text-steel",
              )}
            >
              <span className="size-7 animate-spin rounded-full border-2 border-current/25 border-t-gold" />
            </div>
          )}
          <iframe
            title={labels.title}
            src={embedSrc}
            onLoad={() => setReady(true)}
            className={cn(
              "absolute inset-0 h-full w-full border-0 transition-opacity duration-500 [filter:saturate(0.88)_contrast(1.03)]",
              ready ? "opacity-100" : "opacity-0",
            )}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-end gap-2">
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto inline-flex min-h-10 items-center gap-1.5 rounded-[14px] bg-graphite/92 px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(0,0,0,0.55)] ring-1 ring-white/15 backdrop-blur-md transition-[background-color,transform] duration-200 hover:bg-graphite active:scale-[0.98]"
            >
              <Directions className="text-gold" />
              <span>{labels.directions}</span>
            </a>
          </div>
        </>
      ) : (
        <div className="relative flex h-full w-full items-center justify-center">
          {/* Stilize mimari harita deseni */}
          <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 500">
            <defs>
              <radialGradient id={glowId} cx="50%" cy="46%" r="54%">
                <stop offset="0" stopColor={dark ? "rgba(212,174,106,0.20)" : "rgba(138,100,36,0.12)"} />
                <stop offset="0.6" stopColor={dark ? "rgba(212,174,106,0.05)" : "rgba(138,100,36,0.03)"} />
                <stop offset="1" stopColor="transparent" />
              </radialGradient>
              <pattern id={gridId} width="48" height="48" patternUnits="userSpaceOnUse">
                <path
                  d="M 48 0 L 0 0 0 48"
                  fill="none"
                  stroke={dark ? "rgba(255,255,255,0.032)" : "rgba(13,15,46,0.04)"}
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="800" height="500" fill={`url(#${gridId})`} />
            <rect width="800" height="500" fill={`url(#${glowId})`} />
            <g stroke={dark ? "rgba(255,255,255,0.08)" : "rgba(13,15,46,0.08)"} strokeWidth="1.2" fill="none">
              <path d="M-20 120 C 160 90, 260 180, 420 150 S 700 90, 840 130" />
              <path d="M-20 300 C 140 280, 300 340, 460 300 S 690 260, 840 320" strokeWidth="2.2" />
              <path d="M120 -20 C 150 120, 110 300, 170 520" />
              <path d="M330 -20 C 360 160, 300 320, 360 520" strokeWidth="2.2" />
              <path d="M560 -20 C 520 140, 600 320, 540 520" />
              <path d="M690 -20 C 720 200, 660 340, 720 520" />
              <path d="M-20 420 C 200 400, 420 450, 840 410" />
              <path d="M-20 40 C 260 60, 520 20, 840 50" />
            </g>
          </svg>

          <div className="relative flex w-full flex-col items-center justify-center p-5 text-center sm:p-10">
            <span className="relative grid size-14 place-items-center rounded-[16px] bg-gold text-[24px] text-[#1b1406] shadow-[0_0_0_8px_rgba(212,174,106,0.16),0_0_0_18px_rgba(212,174,106,0.07)]">
              <MapPin />
            </span>

            <address
              className={cn(
                "mt-7 max-w-md text-[15px] leading-relaxed font-medium not-italic sm:text-[16px]",
                dark ? "text-white/85" : "text-graphite",
              )}
            >
              {address.map((line, idx) => (
                <span key={`${idx}-${line}`} className="block">
                  {line}
                </span>
              ))}
            </address>

            {hours && (
              <p
                className={cn(
                  "mt-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-[14px] px-3.5 py-1.5 text-[13px] font-medium tabular-nums ring-1",
                  dark
                    ? "bg-white/[0.04] text-gold-light ring-white/[0.09]"
                    : "bg-white text-graphite ring-graphite/[0.08]",
                )}
              >
                {hoursLabel && <span className={dark ? "text-white/60" : "text-steel"}>{hoursLabel}:</span>}
                <span>{hours}</span>
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setLoaded(true)}
                className={cn(
                  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[14px] px-5 text-[14px] font-semibold transition-[background-color,transform,box-shadow] duration-200 active:scale-[0.98]",
                  dark
                    ? "bg-white text-graphite shadow-[0_12px_28px_-14px_rgba(0,0,0,0.6)] hover:bg-paper"
                    : "bg-graphite text-white hover:bg-navy",
                )}
              >
                {labels.load}
              </button>
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-[14px] px-4 text-[14px] font-semibold ring-1 transition-[color,box-shadow,background-color,transform] duration-200 ring-inset active:scale-[0.98]",
                  dark
                    ? "bg-white/[0.03] text-white ring-white/25 hover:bg-white/[0.08] hover:ring-white/50"
                    : "bg-white text-graphite ring-graphite/20 hover:ring-graphite/45",
                )}
              >
                <Directions />
                <span>{labels.directions}</span>
              </a>
              {copyValue && copyLabels && (
                <CopyButton
                  value={copyValue}
                  labels={copyLabels}
                  ariaLabel={copyAriaLabel}
                  tone={tone}
                  className={cn(
                    "min-h-11 px-4 text-[14px] ring-1 ring-inset",
                    dark
                      ? "bg-white/[0.03] text-white/85 ring-white/18 hover:bg-white/[0.08] hover:text-white"
                      : "bg-white text-graphite ring-graphite/15 hover:bg-paper",
                  )}
                />
              )}
            </div>

            <p className={cn("mt-4 max-w-sm text-[12.5px] leading-relaxed", dark ? "text-white/55" : "text-steel")}>{labels.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
