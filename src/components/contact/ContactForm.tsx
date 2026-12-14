"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Check, ChevronRight, Mail, WhatsApp } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

export interface ContactFormLabels {
  name: string;
  company: string;
  phone: string;
  email: string;
  product: string;
  productNone: string;
  message: string;
  consent: string;
  consentLink: string;
  submit: string;
  sending: string;
  success: string;
  error: string;
  errorRequired: string;
  errorContact: string;
  errorEmail: string;
  errorConsent: string;
  sendViaWhatsApp: string;
  sendViaEmail: string;
}

type Status = "idle" | "sending" | "success" | "error";
type FieldError = "name" | "contact" | "email" | "message" | "consent" | null;

const fieldBase =
  "w-full rounded-[14px] bg-paper/55 px-4 text-[16px] text-graphite ring-1 ring-graphite/[0.11] transition-[background-color,box-shadow] duration-200 outline-none placeholder:text-steel/60 hover:ring-graphite/[0.2] focus:bg-white focus:ring-2 focus:ring-gold-deep";

const fieldInvalid = "bg-[#fef6f5] ring-2 ring-[#b42318]/75 hover:ring-[#b42318] focus:bg-white focus:ring-[#b42318]";

export function ContactForm({
  locale,
  endpoint,
  products,
  labels,
  privacyHref,
  whatsapp,
  email,
}: {
  locale: "tr" | "en";
  endpoint: string;
  products: { id: string; label: string }[];
  labels: ContactFormLabels;
  privacyHref: string;
  whatsapp: string | null;
  email: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<FieldError>(null);
  const [product, setProduct] = useState("");
  const [fallback, setFallback] = useState<{ text: string; subject: string } | null>(null);
  const startedAt = useRef(Date.now());

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  
  const fallbackRef = useRef<HTMLDivElement>(null);

  const baseId = useId();
  const ids = {
    name: `${baseId}-name`,
    phone: `${baseId}-phone`,
    email: `${baseId}-email`,
    company: `${baseId}-company`,
    product: `${baseId}-product`,
    message: `${baseId}-message`,
    consent: `${baseId}-consent`,
    contactHint: `${baseId}-contact-hint`,
    alert: `${baseId}-alert`,
  };

  // ?urun=<id> veya ?product=<id> ile gelindiyse ilgili makineyi seç
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const primary = locale === "tr" ? "urun" : "product";
    const secondary = locale === "tr" ? "product" : "urun";
    const q = params.get(primary) ?? params.get(secondary);
    if (q && products.some((p) => p.id === q)) setProduct(q);
  }, [locale, products]);

  const selectProduct = (id: string) => {
    setProduct(id);
    // Kişisel bilgileri URL'ye yazmadan dil menüsünde seçili modeli koru.
    const url = new URL(window.location.href);
    url.searchParams.delete("urun");
    url.searchParams.delete("product");
    if (id) url.searchParams.set(locale === "tr" ? "urun" : "product", id);
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("quotechange"));
  };

  // İletim başarısız olduğunda alternatif kanalları göster.
  useEffect(() => {
    if (status === "error" && fallback) {
      fallbackRef.current?.focus();
    }
  }, [status, fallback]);

  const clearErrorFor = (target: Exclude<FieldError, null>) => {
    if (fieldError === target || (target === "contact" && fieldError === "email")) {
      setError(null);
      setFieldError(null);
    }
  };

  const failValidation = (messageText: string, which: Exclude<FieldError, null>, focusEl?: HTMLElement | null) => {
    setStatus("idle");
    setFallback(null);
    setError(messageText);
    setFieldError(which);
    focusEl?.focus();
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const mail = String(fd.get("email") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();
    const consent = fd.get("consent") === "on";

    if (!name) return failValidation(labels.errorRequired, "name", nameRef.current);
    if (!message) return failValidation(labels.errorRequired, "message", messageRef.current);
    if (!phone && !mail) return failValidation(labels.errorContact, "contact", phoneRef.current);
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return failValidation(labels.errorEmail, "email", emailRef.current);
    if (!consent) return failValidation(labels.errorConsent, "consent", consentRef.current);

    setError(null);
    setFieldError(null);
    setFallback(null);

    const productLabel = products.find((p) => p.id === product)?.label ?? labels.productNone;
    const summary = [
      `${labels.name}: ${name}`,
      fd.get("company") ? `${labels.company.replace(/\s*\(.*\)/, "")}: ${String(fd.get("company")).trim()}` : "",
      phone ? `${labels.phone}: ${phone}` : "",
      mail ? `${labels.email}: ${mail}` : "",
      `${labels.product}: ${productLabel}`,
      "",
      message,
    ]
      .filter((l, i) => l !== "" || i === 5)
      .join("\n");
    const subject = `${productLabel} — ${name}`;

    fd.set("product", productLabel);
    fd.set("locale", locale);
    fd.set("elapsed", String(Math.max(0, Math.round((Date.now() - startedAt.current) / 1000))));
    setStatus("sending");

    try {
      const res = await fetch(endpoint, { signal: AbortSignal.timeout(15000), method: "POST", body: fd, headers: { Accept: "application/json" } });
      const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;

      if (!res.ok || !json?.ok) {
        if (res.status === 422 && json?.error === "required") {
          if (!name) return failValidation(labels.errorRequired, "name", nameRef.current);
          if (!message) return failValidation(labels.errorRequired, "message", messageRef.current);
          if (!consent) return failValidation(labels.errorConsent, "consent", consentRef.current);
          return failValidation(labels.errorRequired, "name", nameRef.current);
        }
        if (res.status === 422 && json?.error === "contact") {
          return failValidation(labels.errorContact, "contact", phoneRef.current);
        }
        if (res.status === 422 && json?.error === "email") {
          return failValidation(labels.errorEmail, "email", emailRef.current);
        }
        throw new Error(json?.error ?? "send-failed");
      }

      setStatus("success");
      setFallback(null);
      form.reset();
      selectProduct("");
    } catch {
      setFallback({ text: summary, subject });
      setStatus("error");
    }
  };

  const resetForm = () => {
    setStatus("idle");
    setError(null);
    setFieldError(null);
    setFallback(null);
    startedAt.current = Date.now();
  };

  const contactHintText =
    locale === "tr" ? "Size ulaşabilmemiz için telefon veya e-posta alanlarından en az birini girin." : "Enter at least a phone number or an email address so we can reach you.";
  const sendAnotherLabel = locale === "tr" ? "Yeni mesaj gönder" : "Send another message";

  return (
    <div className="relative [color-scheme:light]">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="ok"
            ref={node => { node?.focus(); }}
            tabIndex={-1}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-h-[420px] flex-col items-center justify-center rounded-[16px] bg-paper/60 px-6 py-12 text-center ring-1 ring-graphite/[0.06] outline-none"
            role="status"
            aria-live="polite"
          >
            <span className="grid size-16 place-items-center rounded-[16px] bg-gold-deep text-[30px] text-white shadow-[0_14px_30px_-14px_rgba(138,100,36,0.65)]">
              <Check />
            </span>
            <p className="mt-6 max-w-md text-[18px] leading-relaxed font-medium text-graphite">{labels.success}</p>
            <button
              type="button"
              onClick={resetForm}
              className="mt-8 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[14px] bg-white px-5 text-[14px] font-semibold text-graphite ring-1 ring-graphite/15 transition-[background-color,box-shadow,transform] duration-200 hover:bg-paper hover:ring-graphite/30 active:scale-[0.98]"
            >
              {sendAnotherLabel}
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={onSubmit}
            noValidate
            aria-busy={status === "sending"}
            initial={false}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="grid gap-4 sm:grid-cols-2 sm:gap-5"
          >
            {/* Bal küpü — insanlar görmez, botlar doldurur */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="grid gap-2 sm:col-span-2">
              <label htmlFor={ids.name} className="text-[13.5px] font-medium text-graphite/85">
                {labels.name}{" "}
                <span aria-hidden="true" className="text-gold-deep">
                  *
                </span>
              </label>
              <input
                ref={nameRef}
                id={ids.name}
                name="name"
                required
                aria-required="true"
                aria-invalid={fieldError === "name" || undefined}
                aria-describedby={fieldError === "name" ? ids.alert : undefined}
                autoComplete="name"
                maxLength={80}
                onChange={() => clearErrorFor("name")}
                className={cn(fieldBase, "h-12", fieldError === "name" && fieldInvalid)}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor={ids.phone} className="text-[13.5px] font-medium text-graphite/85">
                {labels.phone}
              </label>
              <input
                ref={phoneRef}
                id={ids.phone}
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                maxLength={30}
                aria-invalid={fieldError === "contact" || undefined}
                aria-describedby={fieldError === "contact" ? `${ids.contactHint} ${ids.alert}` : ids.contactHint}
                onChange={() => clearErrorFor("contact")}
                className={cn(fieldBase, "h-12", fieldError === "contact" && fieldInvalid)}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor={ids.email} className="text-[13.5px] font-medium text-graphite/85">
                {labels.email}
              </label>
              <input
                ref={emailRef}
                id={ids.email}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                maxLength={120}
                aria-invalid={fieldError === "contact" || fieldError === "email" || undefined}
                aria-describedby={fieldError === "contact" || fieldError === "email" ? `${ids.contactHint} ${ids.alert}` : ids.contactHint}
                onChange={() => clearErrorFor("contact")}
                className={cn(fieldBase, "h-12", (fieldError === "contact" || fieldError === "email") && fieldInvalid)}
              />
            </div>

            <p id={ids.contactHint} className="-mt-2 text-[12.5px] leading-snug text-steel sm:col-span-2">
              {contactHintText}
            </p>

            <div className="grid gap-2">
              <label htmlFor={ids.company} className="text-[13.5px] font-medium text-graphite/85">
                {labels.company}
              </label>
              <input id={ids.company} name="company" autoComplete="organization" maxLength={100} className={cn(fieldBase, "h-12")} />
            </div>

            <div className="grid gap-2">
              <label htmlFor={ids.product} className="text-[13.5px] font-medium text-graphite/85">
                {labels.product}
              </label>
              <div className="relative">
                <select
                  id={ids.product}
                  name="productId"
                  value={product}
                  onChange={(e) => selectProduct(e.target.value)}
                  className={cn(fieldBase, "h-12 cursor-pointer appearance-none pr-10")}
                >
                  <option value="">{labels.productNone}</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <ChevronRight aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 rotate-90 text-[16px] text-steel" />
              </div>
            </div>

            <div className="grid gap-2 sm:col-span-2">
              <label htmlFor={ids.message} className="text-[13.5px] font-medium text-graphite/85">
                {labels.message}{" "}
                <span aria-hidden="true" className="text-gold-deep">
                  *
                </span>
              </label>
              <textarea
                ref={messageRef}
                id={ids.message}
                name="message"
                required
                aria-required="true"
                aria-invalid={fieldError === "message" || undefined}
                aria-describedby={fieldError === "message" ? ids.alert : undefined}
                rows={5}
                maxLength={4000}
                onChange={() => clearErrorFor("message")}
                className={cn(fieldBase, "resize-y py-3 leading-relaxed", fieldError === "message" && fieldInvalid)}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor={ids.consent}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-[14px] p-3 -mx-3 transition-colors duration-200",
                  fieldError === "consent" ? "bg-[#fef6f5] ring-1 ring-[#b42318]/40" : "hover:bg-paper/60",
                )}
              >
                <input
                  ref={consentRef}
                  id={ids.consent}
                  name="consent"
                  type="checkbox"
                  required
                  aria-required="true"
                  aria-invalid={fieldError === "consent" || undefined}
                  aria-describedby={fieldError === "consent" ? ids.alert : undefined}
                  onChange={() => clearErrorFor("consent")}
                  className="mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-[#8a6424]"
                />
                <span className="text-[13.5px] leading-relaxed text-steel">
                  {labels.consent}{" "}
                  <Link href={privacyHref} className="font-medium text-gold-deep underline decoration-gold-deep/40 underline-offset-4 transition-colors hover:text-graphite hover:decoration-graphite">
                    {labels.consentLink}
                  </Link>
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-3.5 pt-1 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <div id={ids.alert} role="alert" aria-live="assertive" className="min-h-[1.25rem] flex-1">
                {error && (
                  <p className="inline-flex items-center rounded-[14px] bg-[#fef3f2] px-3.5 py-2 text-[13.5px] leading-snug font-medium text-[#b42318] ring-1 ring-[#b42318]/20">
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex min-h-[52px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-navy px-8 text-[15.5px] font-semibold text-white shadow-[0_12px_30px_-12px_rgba(0,0,0,0.3)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-navy-deep active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "sending" && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                <span>{status === "sending" ? labels.sending : labels.submit}</span>
              </button>
            </div>

            <AnimatePresence>
              {status === "error" && fallback && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden sm:col-span-2"
                >
                  <div
                    ref={fallbackRef}
                    tabIndex={-1}
                    role="alert"
                    aria-live="assertive"
                    className="rounded-[16px] bg-paper p-5 ring-1 ring-gold-deep/25 outline-none"
                  >
                    <p className="text-[14.5px] leading-relaxed font-medium text-graphite">{labels.error}</p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {whatsapp && (
                        <a
                          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(fallback.text)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 rounded-[14px] bg-[#168a42] px-5 text-[14px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#127337] active:scale-[0.98]"
                        >
                          <WhatsApp className="text-[17px]" />
                          <span>{labels.sendViaWhatsApp}</span>
                        </a>
                      )}
                      <a
                        href={`mailto:${email}?subject=${encodeURIComponent(fallback.subject)}&body=${encodeURIComponent(fallback.text)}`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-[14px] bg-graphite px-5 text-[14px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-navy active:scale-[0.98]"
                      >
                        <Mail className="text-[17px]" />
                        <span>{labels.sendViaEmail}</span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
