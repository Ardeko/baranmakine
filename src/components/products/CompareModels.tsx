"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Close } from "@/components/ui/Icons";
import { Picture } from "@/components/ui/Picture";
import type { GridItem } from "./ProductGrid";

export function CompareModels({ items, visible, labels }: {
  items: GridItem[];
  visible: GridItem[];
  labels: { compare: string; close: string; explore: string; model: string; missing: string };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pair, setPair] = useState<GridItem[]>([]);
  const rows = [...new Set(pair.flatMap(p => Object.keys(p.specs)))];
  useEffect(() => {
    if (pair.length) {
      window.__lenis?.stop();
      return () => window.__lenis?.start();
    }
  }, [pair.length]);

  const open = () => {
    setPair([visible[0], visible[1] ?? items.find(p => p !== visible[0])!]);
    dialog.current?.showModal();
  };

  return (
    <>
      <button className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] border border-black/20 px-4 text-sm font-semibold transition-colors hover:border-graphite hover:bg-white max-sm:w-full"
        type="button" aria-haspopup="dialog" onClick={open}>
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 7h17l-4-4M21 17H4l4 4" />
        </svg>
        {labels.compare}
      </button>
      <dialog className="m-auto w-[min(96vw,960px)] overscroll-contain rounded-2xl bg-white text-graphite [color-scheme:light] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
        ref={dialog} data-lenis-prevent aria-labelledby="compare-title"
        onClose={() => setPair([])}
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-mist bg-white px-5 py-3 sm:px-9">
            <h2 id="compare-title" className="text-xl font-semibold tracking-tight sm:text-2xl">{labels.compare}</h2>
            <button className="grid size-10 place-items-center rounded-full bg-paper text-xl hover:bg-mist"
              type="button" aria-label={labels.close} onClick={() => dialog.current?.close()}><Close /></button>
          </div>
          <div className="p-4 sm:p-9">
            <div className="grid grid-cols-2 gap-3 sm:gap-8">
              {pair.map((p, i) => (
                <div key={i} className="min-w-0">
                  <select aria-label={labels.model + " " + (i + 1)} value={p.id}
                    className="h-11 w-full cursor-pointer truncate rounded-lg border border-mist bg-paper px-2 text-sm"
                    onChange={e => {
                      const selected = items.find(x => x.id === e.target.value);
                      if (selected) setPair(pair.map((x, n) => n === i ? selected : x));
                    }}>
                    {items.map(item => (
                      <option key={item.id} value={item.id} disabled={item.id === pair[1 - i].id}>
                        {[item.name, item.variant].filter(Boolean).join(" – ")}
                      </option>
                    ))}
                  </select>
                  <Link href={p.href} onClick={() => dialog.current?.close()} className="group block py-5">
                    <Picture key={p.id} priority k={p.imageKey} alt="" sizes="(max-width:640px) 40vw, 300px"
                      className="flex h-28 justify-center sm:h-44" imgClassName="h-full w-auto object-contain" />
                    <h3 className="mt-4 text-base leading-tight font-semibold tracking-tight sm:text-xl">{p.name}</h3>
                    {p.variant && <p className="mt-1 text-sm text-steel">{p.variant}</p>}
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-gold-deep group-hover:underline">
                      {labels.explore}<ArrowUpRight />
                    </span>
                  </Link>
                </div>
              ))}
            </div>
            <dl className="border-b border-mist">
              {rows.map(row => (
                <div key={row} className="border-t border-mist py-3">
                  <dt className="text-xs font-semibold tracking-wide text-gold-deep uppercase">{row}</dt>
                  <dd className="mt-1.5 grid grid-cols-2 gap-3 text-sm [overflow-wrap:anywhere] sm:gap-8 sm:text-base">
                    {pair.map(p => <span key={p.id}><span className="sr-only">{p.name} {p.variant} </span>{p.specs[row] ?? "—"}</span>)}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-steel">{labels.missing}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
