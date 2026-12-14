"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

async function writeClipboard(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      /* güvenli olmayan bağlamda veya izin yoksa yedek yönteme geç */
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const el = document.createElement("textarea");
    el.value = value;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.top = "-9999px";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.focus();
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  value,
  labels,
  ariaLabel,
  tone = "light",
  className,
}: {
  value: string;
  labels: { copy: string; copied: string };
  ariaLabel?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const ok = await writeClipboard(value);
    if (!ok) return;
    setDone(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setDone(false);
      timerRef.current = null;
    }, 2000);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={done ? labels.copied : (ariaLabel ?? labels.copy)}
        data-copied={done ? "true" : undefined}
        className={cn(
          "inline-flex min-h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] px-3.5 py-1.5 text-[13px] font-medium transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97]",
          className,
          tone === "dark"
            ? "data-[copied=true]:bg-gold/20 data-[copied=true]:text-gold-light data-[copied=true]:ring-1 data-[copied=true]:ring-gold/40"
            : "data-[copied=true]:bg-gold/20 data-[copied=true]:text-gold-deep data-[copied=true]:ring-1 data-[copied=true]:ring-gold-deep/30",
        )}
      >
        <span className="text-[15px]">{done ? <Check /> : <Copy />}</span>
        <span>{done ? labels.copied : labels.copy}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {done ? labels.copied : ""}
      </span>
    </>
  );
}
