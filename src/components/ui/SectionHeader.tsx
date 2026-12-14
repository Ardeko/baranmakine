import { cn } from "@/lib/cn";
import { Reveal, WordReveal } from "./reveal";

export function SectionHeader({
  eyebrow,
  title,
  lede,
  tone = "dark",
  align = "center",
  className,
  as = "h2",
  size = "display",
  immediate,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  tone?: "dark" | "light";
  align?: "center" | "left";
  className?: string;
  as?: "h1" | "h2";
  size?: "display" | "headline";
  /** Sayfa yüklenirken hemen oynat (sayfa başı başlıklar). h1'de varsayılan açık. */
  immediate?: boolean;
}) {
  const dark = tone === "dark";
  const now = immediate ?? as === "h1";
  return (
    <header className={cn(align === "center" ? "mx-auto text-center" : "text-left", "max-w-[54rem]", className)}>
      {eyebrow && (
        <Reveal as="p" y={12} blur={6} onLoad={now} className={cn("eyebrow", dark ? "text-gold" : "text-gold-deep")}>
          {eyebrow}
        </Reveal>
      )}
      <WordReveal
        as={as}
        text={title}
        trigger={now ? "mount" : "inView"}
        delay={now ? 0.1 : 0}
        className={cn(
          "mt-5 font-display font-semibold",
          size === "display"
            ? "text-[length:var(--text-display)] leading-[1.02] tracking-hero"
            : "text-[length:var(--text-headline)] leading-[1.06] tracking-display",
          dark ? "text-white" : "text-graphite",
        )}
        emClassName={cn("font-serif italic font-normal tracking-[-0.01em] pr-[0.03em]", dark ? "text-gold" : "text-gold-deep")}
      />
      {lede && (
        <Reveal
          as="p"
          delay={now ? 0.35 : 0.15}
          onLoad={now}
          className={cn(
            "mt-6 text-[length:var(--text-lede)] leading-[1.45]",
            align === "center" && "mx-auto",
            "max-w-[40rem]",
            dark ? "text-white/55" : "text-steel",
          )}
        >
          {lede}
        </Reveal>
      )}
    </header>
  );
}
