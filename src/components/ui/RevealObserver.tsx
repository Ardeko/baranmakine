"use client";

import { useEffect } from "react";

/** Başlangıçtaki HTML ile ilk React ağacını eş tutmak için görünürlüğü bağlandıktan sonra değiştir. */
export function RevealObserver() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    }, { threshold: .06, rootMargin: "0px 0px -3% 0px" });
    const selector = '[data-reveal=""]:not(.is-in),[data-reveal-words=""]:not(.is-in)';
    const scan = (root: Element) => {
      if (root.matches(selector)) observer.observe(root);
      root.querySelectorAll(selector).forEach(el => observer.observe(el));
    };
    document.body.querySelectorAll(selector).forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-in");
    });
    document.documentElement.classList.add("js");
    scan(document.body);
    const changes = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach(node => { if (node instanceof Element) scan(node); });
      }
    });
    changes.observe(document.body, { childList: true, subtree: true });
    return () => {
      changes.disconnect();
      document.documentElement.classList.remove("js");
      observer.disconnect();
    };
  }, []);
  return null;
}
