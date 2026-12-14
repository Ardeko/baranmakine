import { cn } from "@/lib/cn";

/** Sitedeki yatay logo. Özgün imzalı sürüm public/brand/logo-color.svg içinde saklanır. */
export function Logo({ className, title = "Baran Makine" }: { className?: string; title?: string }) {
  return (
    <span className={cn("brand", className)} role="img" aria-label={title}>
      <img src="/brand/monogram.svg" alt="" width="52" height="60" />
      <span aria-hidden="true">
        <b>BARAN</b>
        <span>MAKİNE</span>
      </span>
    </span>
  );
}
