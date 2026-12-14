/**
 * Firma bilgileri — tek kaynak. Telefon, adres vb. değişirse yalnızca burayı güncelleyin.
 */
export const site = {
  name: "Baran Makine",
  legalName: "Baran Makine",
  formerName: "Baran Kardeşler",
  founded: 1979,
  url: "https://www.kuyumcuelaletleri.com",
  email: "info@kuyumcuelaletleri.com",
  phone: { display: "0212 581 15 28", e164: "+902125811528" },
  mobile: { display: "0506 551 74 85", e164: "+905065517485" },
  /** WhatsApp, GSM numarası üzerinden. Numara WhatsApp kullanmıyorsa `whatsapp: null` yapın. */
  whatsapp: "905065517485" as string | null,
  address: {
    street: "Yenidoğan Mahallesi Uluyol Caddesi",
    building: "Muhtarbey Sanayi Sitesi D. No: 18",
    district: "Bayrampaşa",
    city: "İstanbul",
    country: "TR",
  },
  /** Çalışma saatleri */
  hours: {
    tr: "08:30 – 17:00",
    en: "08:30 – 17:00",
  },
  /** İletişim formunun gönderileceği uç nokta (public/api/contact.php) */
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "/api/contact.php",
  /** Önizleme derlemesi (ör. Cloudflare Pages): arama motorlarına kapalıdır. Canlı derlemede ayarlamayın. */
  preview: process.env.NEXT_PUBLIC_SITE_PREVIEW === "1",
} as const;

export const fullAddress = `${site.address.street}, ${site.address.building}, ${site.address.district} / ${site.address.city}`;

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
export const mapsDirections = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&z=16&output=embed`;

export function whatsappLink(text?: string) {
  if (!site.whatsapp) return null;
  return `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const yearsOfCraft = () => new Date().getFullYear() - site.founded;
