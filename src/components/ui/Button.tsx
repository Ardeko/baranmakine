import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronRight } from "./Icons";
import { LiquidGlass } from "./LiquidGlass";

type Variant = "light" | "dark" | "gold" | "glass-dark" | "glass-light" | "outline-dark" | "outline-light";

const styles: Record<Variant, string> = {
  light: "bg-white text-graphite hover:bg-white/90",
  dark: "bg-graphite text-white hover:bg-black",
  gold: "bg-gold text-ink hover:bg-gold-light",
  "glass-dark": "text-white",
  "glass-light": "text-graphite",
  "outline-dark": "text-white ring-1 ring-inset ring-white/25 hover:ring-white/60",
  "outline-light": "text-graphite ring-1 ring-inset ring-graphite/20 hover:ring-graphite/50",
};

const sizes = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-[15px]",
  lg: "h-[52px] px-7 text-[16px]",
};

interface BtnProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: keyof typeof sizes;
  className?: string;
  external?: boolean;
  icon?: ReactNode;
  iconEnd?: ReactNode;
  ariaLabel?: string;
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

export function Button({ href, children, variant = "light", size = "md", className, external, icon, iconEnd, ariaLabel }: BtnProps) {
  const ext = external ?? isExternal(href);
  const inner = (
    <>
      {icon && <span className="-ml-0.5 text-[1.15em]">{icon}</span>}
      <span>{children}</span>
      {iconEnd && (
        <span className="-mr-0.5 text-[1.05em] transition-transform duration-300 group-hover/btn:translate-x-0.5">{iconEnd}</span>
      )}
    </>
  );
  const cls = cn(
    "group/btn relative inline-flex select-none items-center justify-center gap-2 rounded-[9px] font-semibold tracking-[-0.01em] transition-[background-color,box-shadow,filter,transform] duration-300 ease-[var(--ease-apple)] active:scale-[0.97]",
    sizes[size],
    styles[variant],
    className,
  );
  const linkProps = ext
    ? { href, target: href.startsWith("http") ? "_blank" : undefined, rel: href.startsWith("http") ? "noopener noreferrer" : undefined }
    : { href };

  if (variant === "glass-dark" || variant === "glass-light") {
    const glass = (
      <LiquidGlass as="span" tone={variant === "glass-light" ? "light" : "clear"} className={cls} bezel={12} strength={36}>
        {inner}
      </LiquidGlass>
    );
    const wrapCls = "inline-flex rounded-full";
    return ext ? (
      <a {...linkProps} aria-label={ariaLabel} className={wrapCls}>
        {glass}
      </a>
    ) : (
      <Link href={href} aria-label={ariaLabel} className={wrapCls}>
        {glass}
      </Link>
    );
  }
  if (ext) {
    return (
      <a {...linkProps} aria-label={ariaLabel} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} aria-label={ariaLabel} className={cls}>
      {inner}
    </Link>
  );
}

/** Apple tarzı metin bağlantısı: "Daha fazla bilgi ›" */
export function ChevronLink({
  href,
  children,
  className,
  tone = "gold-dark",
}: {
  href: string;
  children: ReactNode;
  className?: string;
  tone?: "gold-dark" | "gold-light" | "white" | "graphite";
}) {
  const color = {
    "gold-dark": "text-gold-light hover:text-white",
    "gold-light": "text-gold-deep hover:text-graphite",
    white: "text-white hover:text-gold-light",
    graphite: "text-graphite hover:text-gold-deep",
  }[tone];
  const ext = isExternal(href);
  const content = (
    <>
      <span className="underline-offset-4 group-hover/cl:underline">{children}</span>
      <ChevronRight className="translate-y-[0.5px] text-[0.95em] transition-transform duration-300 group-hover/cl:translate-x-0.5" />
    </>
  );
  const cls = cn("group/cl inline-flex items-center gap-0.5 font-medium transition-colors duration-300", color, className);
  return ext ? (
    <a href={href} className={cls} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}
