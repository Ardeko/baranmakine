import "./globals.css";
import type { Metadata } from "next";
import "@/lib/fonts";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "404 — Baran Makine",
  description: "Aradığınız sayfa bulunamadı. / Page not found.",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="tr">
      <body className="min-h-svh bg-ink text-white">
        <main className="relative flex min-h-svh flex-col overflow-hidden">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(212,174,106,0.14),transparent_70%)]" />
          <header className="relative container-x pt-8">
            <a href="/" aria-label="Ana sayfa">
              <Logo />
            </a>
          </header>
          <div className="relative container-x flex flex-1 flex-col items-center justify-center py-16 text-center">
            <p
              aria-hidden
              className="bg-[linear-gradient(180deg,rgba(241,217,164,0.9),rgba(212,174,106,0.05))] bg-clip-text font-display text-[clamp(7rem,4rem+18vw,18rem)] leading-[0.85] font-semibold tracking-[-0.07em] text-transparent"
            >
              404
            </p>
            <h1 className="mt-8 font-display text-[clamp(2rem,1.4rem+2.4vw,3.5rem)] leading-[1.05] font-semibold tracking-display">
              Bu sayfa kesimden <span className="font-serif font-normal text-gold italic">geçemedi.</span>
            </h1>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-white/55">
              Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.
              <span className="mt-1 block text-[15px] text-white/35">This page didn&apos;t make the cut — it may have moved.</span>
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a href="/" className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-graphite hover:bg-white/90">
                Ana sayfaya dön
              </a>
              <a href="/urunler/" className="inline-flex h-12 items-center rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/25 ring-inset hover:ring-white/60">
                Makinelere göz atın
              </a>
              <a href="/en/" className="inline-flex h-12 items-center rounded-full px-5 text-[14px] font-semibold tracking-[0.1em] text-white/50 hover:text-white">
                ENGLISH
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
