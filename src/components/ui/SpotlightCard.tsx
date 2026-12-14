"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";
import { cn } from "@/lib/cn";

/**
 * İmleci takip eden yumuşak ışık halkası ve hafif 3B eğim.
 * React yeniden render etmeden CSS değişkenleriyle çalışır.
 */
export function SpotlightCard({
  children,
  className,
  tone = "light",
  tilt = true,
}: {
  children: ReactNode;
  className?: string;
  tone?: "light" | "dark";
  tilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (tilt) {
      el.style.setProperty("--rx", `${(0.5 - y) * 3}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * 4}deg`);
    }
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn(
        "group/spot relative [transform:perspective(1200px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] transition-transform duration-500 ease-[var(--ease-out-quint)] will-change-transform",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100",
        )}
        style={{
          background:
            tone === "light"
              ? "radial-gradient(520px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.55), transparent 42%)"
              : "radial-gradient(520px circle at var(--mx,50%) var(--my,50%), rgba(241,217,164,0.10), transparent 45%)",
          mixBlendMode: tone === "light" ? "soft-light" : "screen",
        }}
      />
      {children}
    </div>
  );
}
