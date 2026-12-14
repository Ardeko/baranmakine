import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/** Sonsuz kayan şerit — saf CSS, hover'da yavaşlar */
export function Marquee({
  items,
  className,
  itemClassName,
  duration = 48,
  separator,
  reverse,
}: {
  items: ReactNode[];
  className?: string;
  itemClassName?: string;
  duration?: number;
  separator?: ReactNode;
  reverse?: boolean;
}) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <div key={i} className="flex items-center">
          <span className={itemClassName}>{it}</span>
          {separator ?? <span className="mx-[0.6em] inline-block size-[0.22em] rounded-full bg-current opacity-30" />}
        </div>
      ))}
    </div>
  );
  return (
    <div className={cn("mask-fade-x overflow-hidden", className)}>
      <div
        className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{ ["--marquee-duration" as string]: `${duration}s`, animationDirection: reverse ? "reverse" : undefined }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
