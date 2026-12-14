import type { L10n } from "@/i18n/config";

/* -------------------------------------------------------------------------- */
/*  Ürün aileleri                                                              */
/* -------------------------------------------------------------------------- */

export type FamilyId = "astar" | "kaynak" | "sarma" | "testere" | "hadde";

export interface Family {
  id: FamilyId;
  name: L10n;
  short: L10n;
  description: L10n;
}

export const families: Family[] = [
  {
    id: "astar",
    name: { tr: "Astar Kesme Makasları", en: "Strip Cutting Shears" },
    short: { tr: "Astar Kesme", en: "Strip Cutting" },
    description: {
      tr: "Altın ve gümüş astarı istenen genişlikte, en fazla 0,1 mm hata payıyla keser.",
      en: "Cut gold and silver strip to width with no more than 0.1 mm deviation.",
    },
  },
  {
    id: "sarma",
    name: { tr: "Şarnel Sarma Makineleri", en: "Tube Winding Machines" },
    short: { tr: "Şarnel Sarma", en: "Tube Winding" },
    description: {
      tr: "Haddeden geçen astarı malafa üzerinde boşluksuz sararak içi boş şarnele dönüştürür.",
      en: "Wind strip through the die onto the mandrel to form flawless hollow tube.",
    },
  },
  {
    id: "testere",
    name: { tr: "Şarnel Testereleri", en: "Tube Saws" },
    short: { tr: "Şarnel Testeresi", en: "Tube Saws" },
    description: {
      tr: "Şarneli ölçülü ve temiz kesimlerle böler; maden tozunu kaybetmeden toplar.",
      en: "Part tube into precise, clean lengths while keeping precious dust contained.",
    },
  },
  {
    id: "kaynak",
    name: { tr: "Kaynak Kesme Makası", en: "Solder Cutting Shear" },
    short: { tr: "Kaynak Kesme", en: "Solder Cutting" },
    description: {
      tr: "İmalatta sıkça gereken kaynak astarını hızlı ve düzgün keser.",
      en: "Cut the solder strip you need every day — quickly and cleanly.",
    },
  },
  {
    id: "hadde",
    name: { tr: "Hadde ve Kalıplar", en: "Dies & Tooling" },
    short: { tr: "Hadde", en: "Dies" },
    description: {
      tr: "Şarnel sarma makineleri için farklı profil ve ölçülerde hadde setleri.",
      en: "Die sets in multiple profiles and sizes for our tube winding machines.",
    },
  },
];

export const familyById = (id: FamilyId) => families.find((f) => f.id === id)!;

/** Her aileyi temsil eden ürün render'ı (görsel anahtarı) */
export const familyHero: Record<FamilyId, string> = {
  astar: "products/astar-dort-bicakli-kollu/hero",
  sarma: "products/sarma-kollu/hero",
  testere: "products/testere-kabinli/hero",
  kaynak: "products/kaynak-kesme/hero",
  hadde: "products/haddeler/hero",
};

/* -------------------------------------------------------------------------- */
/*  Ürünler                                                                    */
/* -------------------------------------------------------------------------- */

export interface Feature {
  title: string;
  text: string;
}
export interface Spec {
  label: L10n;
  value: L10n;
}

export interface Product {
  /** Kalıcı kimlik — görsel klasörleri de bu adı kullanır (assets/products/<id>/) */
  id: string;
  /** Eski sitedeki urun_detay.php?ID=… değeri (301 yönlendirmeleri için) */
  legacyId: number;
  family: FamilyId;
  slug: L10n;
  name: L10n;
  variant?: L10n;
  tagline: L10n;
  summary: L10n;
  highlights: L10n<string[]>;
  features: L10n<Feature[]>;
  specs: Spec[];
  maintenance?: L10n;
  /** Görsel yönü — kart ve hero yerleşimini etkiler */
  orientation: "landscape" | "portrait";
  /** Orijinal (gerçek) atölye fotoğraflarının sayısı: g01…gNN */
  galleryCount: number;
  /** İçerik eski sitede yoksa ve yeniden yazıldıysa: müşteri onayı gerekir */
  needsReview?: boolean;
}

const drive = {
  manual: { tr: "Kollu", en: "Hand-cranked" },
  motor: { tr: "Motorlu", en: "Motorized" },
  motorSpeed: { tr: "Motorlu, hız ayarlı", en: "Motorized, variable speed" },
};
const L = (tr: string, en: string): L10n => ({ tr, en });

export const products: Product[] = [
  /* ----------------------------- Astar kesme ----------------------------- */
  {
    id: "astar-standart",
    legacyId: 7,
    family: "astar",
    slug: L("astar-kesme-makasi", "strip-cutting-shear"),
    name: L("Astar Kesme Makası", "Strip Cutting Shear"),
    variant: L("Standart", "Standard"),
    tagline: L("Atölyenin vazgeçilmezi. Her şerit, ölçüsünde.", "The workshop essential. Every strip, true to size."),
    summary: L(
      "Standart boy astar kesme makası. 0,7 mm kalınlığa kadar astarı en fazla 0,1 mm hata payıyla keser; kesim genişliği tablanın üzerindeki cetvelle saniyeler içinde ayarlanır.",
      "Our standard-size strip cutting shear. It cuts strip up to 0.7 mm thick with no more than 0.1 mm deviation, and the cutting width is set in seconds with the ruler on the table.",
    ),
    highlights: {
      tr: ["0,7 mm'ye kadar", "≤ 0,1 mm hata payı", "Cetvelle ayar"],
      en: ["Up to 0.7 mm", "≤ 0.1 mm deviation", "Ruler-set width"],
    },
    features: {
      tr: [
        { title: "0,7 mm kesim kapasitesi", text: "Standart boy gövdesiyle 0,7 mm kalınlığa kadar astarı keser." },
        { title: "En fazla 0,1 mm hata payı", text: "Kesilen her şerit, istenen genişliğe en fazla 0,1 mm sapmayla ulaşır." },
        { title: "Cetvelle hızlı ayar", text: "Kesilecek genişlik ölçüsü, tablanın üzerindeki cetvel yardımıyla ayarlanır." },
      ],
      en: [
        { title: "0.7 mm capacity", text: "The standard-size body cuts strip up to 0.7 mm thick." },
        { title: "Max. 0.1 mm deviation", text: "Every strip reaches the target width within 0.1 mm." },
        { title: "Quick ruler setting", text: "Set the cutting width with the ruler built into the table." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: drive.manual },
      { label: L("Maks. astar kalınlığı", "Max. strip thickness"), value: L("0,7 mm", "0.7 mm") },
      { label: L("Kesim hata payı", "Cutting deviation"), value: L("En fazla 0,1 mm", "Max. 0.1 mm") },
      { label: L("Genişlik ayarı", "Width setting"), value: L("Tabla üzerindeki cetvel", "Ruler on the table") },
    ],
    orientation: "landscape",
    galleryCount: 3,
  },
  {
    id: "astar-kumpasli",
    legacyId: 8,
    family: "astar",
    slug: L("kumpasli-astar-kesme-makasi", "strip-cutting-shear-with-caliper"),
    name: L("Kumpaslı Astar Kesme Makası", "Strip Cutting Shear with Caliper"),
    tagline: L("Ölçüyü kumpasla belirleyin. Gerisini makine halletsin.", "Set the width with a caliper. The machine does the rest."),
    summary: L(
      "Standart astar kesme makasının kumpaslı versiyonu; özel istek üzerine üretilir. Kumpas, kesilecek astarın genişliğini hassas biçimde ayarlamak için kullanılır. 0,7 mm kalınlığa kadar astarı en fazla 0,1 mm hata payıyla keser.",
      "The caliper-equipped version of our standard shear, made to order. The caliper is used to set the strip width precisely. It cuts strip up to 0.7 mm thick with no more than 0.1 mm deviation.",
    ),
    highlights: {
      tr: ["0,7 mm'ye kadar", "≤ 0,1 mm hata payı", "Kumpasla ayar"],
      en: ["Up to 0.7 mm", "≤ 0.1 mm deviation", "Caliper-set width"],
    },
    features: {
      tr: [
        { title: "Kumpasla hassas ayar", text: "Kesilecek astarın genişlik ölçüsü kumpas ile hassas biçimde ayarlanır." },
        { title: "0,7 mm kapasite", text: "0,7 mm kalınlığa kadar astarı en fazla 0,1 mm hata payıyla keser." },
        { title: "Siparişe özel üretim", text: "Kumpaslı model, özel isteğe bağlı olarak üretilmektedir." },
      ],
      en: [
        { title: "Precise caliper setting", text: "The strip width is set precisely with the caliper." },
        { title: "0.7 mm capacity", text: "Cuts strip up to 0.7 mm thick within 0.1 mm." },
        { title: "Made to order", text: "The caliper model is built on request." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: drive.manual },
      { label: L("Maks. astar kalınlığı", "Max. strip thickness"), value: L("0,7 mm", "0.7 mm") },
      { label: L("Kesim hata payı", "Cutting deviation"), value: L("En fazla 0,1 mm", "Max. 0.1 mm") },
      { label: L("Genişlik ayarı", "Width setting"), value: L("Kumpas", "Caliper") },
      { label: L("Üretim", "Availability"), value: L("Özel siparişle", "Made to order") },
    ],
    orientation: "portrait",
    galleryCount: 2,
  },
  {
    id: "astar-buyuk-kollu",
    legacyId: 20,
    family: "astar",
    slug: L("buyuk-boy-astar-kesme-makasi-kollu", "large-strip-cutting-shear-manual"),
    name: L("Büyük Boy Astar Kesme Makası", "Large Strip Cutting Shear"),
    variant: L("Kollu", "Manual"),
    tagline: L("Kalın astarda bile kararlı kesim.", "Steady cuts, even in thick strip."),
    summary: L(
      "Kalın astar kesmek için geliştirilmiş, standart modelden daha büyük yapıda bir makas. Gövdesi, kalın astarı kesebilmesi için özel federler ve uygun et kalınlıklarıyla tasarlanmıştır. 1,5 mm kalınlığa kadar astar keser.",
      "A larger shear built for thick strip. Its body is engineered with reinforced sections and generous wall thickness so it can cut strip up to 1.5 mm thick.",
    ),
    highlights: {
      tr: ["1,5 mm'ye kadar", "Güçlendirilmiş gövde", "Kollu"],
      en: ["Up to 1.5 mm", "Reinforced body", "Hand-cranked"],
    },
    features: {
      tr: [
        { title: "1,5 mm kalın astar", text: "Standart modelden daha büyük yapısıyla 1,5 mm kalınlığa kadar astar keser." },
        { title: "Kalın kesime göre tasarlanmış gövde", text: "Gövde, özel federler ve uygun et kalınlıklarıyla kalın astar kesimine göre tasarlanmıştır." },
        { title: "Kollu kullanım", text: "Motor gerektirmeyen kollu tahrik, atölyenin her noktasında kullanım imkânı sunar." },
      ],
      en: [
        { title: "1.5 mm thick strip", text: "Its larger build cuts strip up to 1.5 mm thick." },
        { title: "Built for thick cuts", text: "Reinforced sections and wall thickness designed for heavy strip." },
        { title: "Hand-cranked", text: "No motor needed — use it anywhere in the workshop." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: drive.manual },
      { label: L("Maks. astar kalınlığı", "Max. strip thickness"), value: L("1,5 mm", "1.5 mm") },
      { label: L("Gövde", "Body"), value: L("Kalın astar için güçlendirilmiş", "Reinforced for thick strip") },
    ],
    orientation: "landscape",
    galleryCount: 1,
  },
  {
    id: "astar-buyuk-motorlu",
    legacyId: 6,
    family: "astar",
    slug: L("buyuk-boy-astar-kesme-makasi-motorlu", "large-strip-cutting-shear-motorized"),
    name: L("Büyük Boy Astar Kesme Makası", "Large Strip Cutting Shear"),
    variant: L("Motorlu", "Motorized"),
    tagline: L("Kalın astar, motor gücüyle.", "Thick strip, motor-driven."),
    summary: L(
      "Kalın astar kesmek için yapılmış, standart boydan daha büyük yapıda motorlu bir makas. Gövdesi özel federler ve uygun et kalınlıklarıyla tasarlanmıştır; 1,5 mm kalınlığa kadar astar keser. Motor, isteğe bağlı olarak monofaze ya da trifaze seçilebilir.",
      "A larger, motorized shear for thick strip. Its reinforced body cuts strip up to 1.5 mm thick, and the motor can be specified as single-phase or three-phase.",
    ),
    highlights: {
      tr: ["1,5 mm'ye kadar", "Monofaze / trifaze", "Motorlu"],
      en: ["Up to 1.5 mm", "1- or 3-phase", "Motorized"],
    },
    features: {
      tr: [
        { title: "1,5 mm kalın astar", text: "Standart boydan daha büyük yapısıyla 1,5 mm kalınlığa kadar astar keser." },
        { title: "Monofaze ya da trifaze", text: "Motor, atölyenizin elektrik altyapısına göre monofaze veya trifaze tercih edilebilir." },
        { title: "Kalın kesime göre tasarlanmış gövde", text: "Özel federler ve uygun et kalınlıklarıyla güçlendirilmiş gövde." },
      ],
      en: [
        { title: "1.5 mm thick strip", text: "A larger build that cuts strip up to 1.5 mm thick." },
        { title: "Single- or three-phase", text: "Choose the motor that matches your workshop's power supply." },
        { title: "Built for thick cuts", text: "Reinforced sections and wall thickness for heavy strip." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: drive.motor },
      { label: L("Motor", "Motor"), value: L("Monofaze veya trifaze (tercihe göre)", "Single- or three-phase (your choice)") },
      { label: L("Maks. astar kalınlığı", "Max. strip thickness"), value: L("1,5 mm", "1.5 mm") },
      { label: L("Gövde", "Body"), value: L("Kalın astar için güçlendirilmiş", "Reinforced for thick strip") },
    ],
    orientation: "portrait",
    galleryCount: 2,
  },
  {
    id: "astar-dort-bicakli-kollu",
    legacyId: 19,
    family: "astar",
    slug: L("dort-bicakli-astar-kesme-makasi-kollu", "four-blade-strip-cutting-shear-manual"),
    name: L("Dört Bıçaklı Astar Kesme Makası", "Four-Blade Strip Cutting Shear"),
    variant: L("Kollu", "Manual"),
    tagline: L("İki kenar. Tek geçiş.", "Both edges. One pass."),
    summary: L(
      "İçi boş bilezik işleri ve kalıp bantları için tercih edilir. Astarı iki tarafından aynı anda keser; ortadan çıkan bant, istenen ölçüdeki banttır. En dar kesilebilecek ölçü bıçak kalınlıklarına bağlı olduğundan, siparişte istenen en dar astar genişliğinin bildirilmesi gerekir.",
      "The choice for hollow bangle work and die bands. It trims both edges of the strip at once — the band that comes out of the middle is exactly the width you need. As the narrowest width depends on blade thickness, please state your narrowest strip width when ordering.",
    ),
    highlights: {
      tr: ["Çift taraflı kesim", "6 mm'ye kadar dar bant", "≤ 0,1 mm paralellik"],
      en: ["Double-sided cut", "Bands down to 6 mm", "≤ 0.1 mm parallelism"],
    },
    features: {
      tr: [
        { title: "Çift taraflı kesim", text: "Astarı iki kenarından aynı anda keser; ortadan çıkan bant, istediğiniz ölçüdeki banttır." },
        { title: "İçi boş bilezik ve kalıp bantları", text: "İçi boş bilezik işleri ve kalıp bantları için tercih edilen makinedir." },
        { title: "En fazla 0,1 mm paralellik", text: "Kesilen bandın iki kenarı arasındaki paralellik toleransı en fazla 0,1 mm'dir." },
        { title: "Dar bant kesimi", text: "En fazla 0,5 mm kalınlıktaki astardan 6 mm'ye kadar dar bant kesilebilir." },
      ],
      en: [
        { title: "Double-sided cutting", text: "Both edges are trimmed at once; the band from the middle is your exact width." },
        { title: "Hollow bangles & die bands", text: "The go-to machine for hollow bangle work and die bands." },
        { title: "Max. 0.1 mm parallelism", text: "Edge-to-edge parallelism of the band stays within 0.1 mm." },
        { title: "Narrow bands", text: "Cut bands as narrow as 6 mm from strip up to 0.5 mm thick." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: drive.manual },
      { label: L("Bıçak düzeni", "Blade setup"), value: L("4 bıçak, çift taraflı", "4 blades, double-sided") },
      { label: L("Maks. astar kalınlığı", "Max. strip thickness"), value: L("1,5 mm (astar genişliği en az 15 mm)", "1.5 mm (min. strip width 15 mm)") },
      { label: L("Min. kesim genişliği", "Min. cutting width"), value: L("6 mm (en fazla 0,5 mm kalınlıkta)", "6 mm (at max. 0.5 mm thickness)") },
      { label: L("Paralellik toleransı", "Parallelism tolerance"), value: L("En fazla 0,1 mm", "Max. 0.1 mm") },
      { label: L("Kullanım alanı", "Applications"), value: L("İçi boş bilezik, kalıp bantları", "Hollow bangles, die bands") },
    ],
    orientation: "landscape",
    galleryCount: 5,
  },
  {
    id: "astar-dort-bicakli-motorlu",
    legacyId: 9,
    family: "astar",
    slug: L("dort-bicakli-astar-kesme-makasi-motorlu", "four-blade-strip-cutting-shear-motorized"),
    name: L("Dört Bıçaklı Astar Kesme Makası", "Four-Blade Strip Cutting Shear"),
    variant: L("Motorlu, Hız Ayarlı", "Motorized, Variable Speed"),
    tagline: L("İki kenar. Tek geçiş. Hızı siz belirleyin.", "Both edges. One pass. At your speed."),
    summary: L(
      "İçi boş bilezik işleri ve kalıp bantları için çift taraflı kesim yapan motorlu model. Kesim hızı, kontrol paneli üzerindeki potansiyometre ile istenen oranda artırılıp azaltılabilir. En dar kesim ölçüsü bıçak kalınlıklarına bağlıdır; siparişte istenen en dar genişliği belirtmeniz yeterli.",
      "The motorized double-sided shear for hollow bangle work and die bands. Cutting speed is raised or lowered with the potentiometer on the control panel. The narrowest width depends on blade thickness — just tell us yours when ordering.",
    ),
    highlights: {
      tr: ["Çift taraflı kesim", "Hız ayarlı", "≤ 0,1 mm paralellik"],
      en: ["Double-sided cut", "Variable speed", "≤ 0.1 mm parallelism"],
    },
    features: {
      tr: [
        { title: "Potansiyometre ile hız ayarı", text: "Kesim hızı, kontrol paneli üzerindeki potansiyometre ile istenen oranda artırılıp azaltılabilir." },
        { title: "Çift taraflı kesim", text: "Astarı iki kenarından aynı anda keser; ortadan çıkan bant, istediğiniz ölçüdeki banttır." },
        { title: "En fazla 0,1 mm paralellik", text: "Kesilen bandın paralellik toleransı en fazla 0,1 mm'dir." },
        { title: "Dar bant kesimi", text: "En fazla 0,5 mm kalınlıktaki astardan 6 mm'ye kadar dar bant kesilebilir." },
      ],
      en: [
        { title: "Potentiometer speed control", text: "Dial the cutting speed up or down on the control panel." },
        { title: "Double-sided cutting", text: "Both edges are trimmed at once; the band from the middle is your exact width." },
        { title: "Max. 0.1 mm parallelism", text: "Band parallelism stays within 0.1 mm." },
        { title: "Narrow bands", text: "Cut bands as narrow as 6 mm from strip up to 0.5 mm thick." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: drive.motorSpeed },
      { label: L("Hız kontrolü", "Speed control"), value: L("Kontrol panelinde potansiyometre", "Potentiometer on the control panel") },
      { label: L("Bıçak düzeni", "Blade setup"), value: L("4 bıçak, çift taraflı", "4 blades, double-sided") },
      { label: L("Maks. astar kalınlığı", "Max. strip thickness"), value: L("1,5 mm (astar genişliği en az 15 mm)", "1.5 mm (min. strip width 15 mm)") },
      { label: L("Min. kesim genişliği", "Min. cutting width"), value: L("6 mm (en fazla 0,5 mm kalınlıkta)", "6 mm (at max. 0.5 mm thickness)") },
      { label: L("Paralellik toleransı", "Parallelism tolerance"), value: L("En fazla 0,1 mm", "Max. 0.1 mm") },
    ],
    orientation: "portrait",
    galleryCount: 2,
  },

  /* ----------------------------- Kaynak kesme ---------------------------- */
  {
    id: "kaynak-kesme",
    legacyId: 13,
    family: "kaynak",
    slug: L("kaynak-kesme-makasi", "solder-cutting-shear"),
    name: L("Kaynak Kesme Makası", "Solder Cutting Shear"),
    tagline: L("Kaynak astarı, saniyeler içinde.", "Solder strip, in seconds."),
    summary: L(
      "İmalat sırasında sıkça ihtiyaç duyulan kaynak astarını hızlı ve düzgün biçimde kesmek için firmamız tarafından özel olarak tasarlandı. 0,3 mm kalınlığa kadar astarı en fazla 0,1 mm hata payıyla keser.",
      "Designed in-house to cut the solder strip you reach for all day — quickly and cleanly. It cuts strip up to 0.3 mm thick with no more than 0.1 mm deviation.",
    ),
    highlights: {
      tr: ["0,3 mm'ye kadar", "≤ 0,1 mm hata payı", "Hızlı kesim"],
      en: ["Up to 0.3 mm", "≤ 0.1 mm deviation", "Fast, clean cuts"],
    },
    features: {
      tr: [
        { title: "Kaynak astarı için tasarlandı", text: "Kaynak astarını hızlı ve düzgün kesmek için firmamız tarafından özel olarak tasarlanmıştır." },
        { title: "0,3 mm kapasite", text: "0,3 mm kalınlığa kadar kaynak astarını keser." },
        { title: "En fazla 0,1 mm hata payı", text: "Her kesimde ölçü sapması en fazla 0,1 mm'dir." },
      ],
      en: [
        { title: "Purpose-built for solder", text: "Designed in-house specifically for fast, clean solder strip." },
        { title: "0.3 mm capacity", text: "Cuts solder strip up to 0.3 mm thick." },
        { title: "Max. 0.1 mm deviation", text: "Every cut stays within 0.1 mm." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: L("Kollu", "Lever-operated") },
      { label: L("Maks. astar kalınlığı", "Max. strip thickness"), value: L("0,3 mm", "0.3 mm") },
      { label: L("Kesim hata payı", "Cutting deviation"), value: L("En fazla 0,1 mm", "Max. 0.1 mm") },
    ],
    orientation: "landscape",
    galleryCount: 3,
  },

  /* ----------------------------- Şarnel sarma ---------------------------- */
  {
    id: "sarma-kollu",
    legacyId: 4,
    family: "sarma",
    slug: L("sarnel-sarma-makinesi-kollu", "tube-winding-machine-manual"),
    name: L("Şarnel Sarma Makinesi", "Hollow Tube Winding Machine"),
    variant: L("Kollu", "Manual"),
    tagline: L("Masanızda, kusursuz şarnel.", "Flawless tube, right on your bench."),
    summary: L(
      "Masa üstü kullanıma uygun, yer avantajı sağlayan kompakt bir içi boş (şarnel) sarma makinesi. Kolu aşağıdaki ya da yukarıdaki mile takarak malafanın dönme oranını değiştirebilirsiniz. Lineer rulmanlı hadde yuvası, fosfor bronz yataklama ve satıh taşlamada taşlanmış yüzeyleriyle uzun yıllar boşluksuz çalışır.",
      "A compact, space-saving benchtop machine for winding hollow tube. Move the crank to the lower or upper shaft to change the mandrel's drive ratio. Linear-bearing die holder, phosphor bronze bearings and surface-ground faces keep it running play-free for years.",
    ),
    highlights: {
      tr: ["Masa üstü", "Lineer rulmanlı", "Ø 18 mm malafa yuvası"],
      en: ["Benchtop", "Linear bearings", "Ø 18 mm mandrel bore"],
    },
    features: {
      tr: [
        { title: "Lineer rulmanlı hadde yuvası", text: "Hadde yuvası, hassas taşlanmış ve sert yüzeyli miller üzerinde lineer rulmanlar sayesinde kolayca ve boşluk yapmadan hareket eder." },
        { title: "Açı ve yükseklik ayarı", text: "Hadde yuvasına aşağı–yukarı ve sağa–sola açı verilebilir; yüksekliği malafa çapına uygun ölçüde ayarlanabilir." },
        { title: "Boşluksuz sport hareketi", text: "Sport, öndeki elcik yardımıyla boşluksuz ve rahatça ileri–geri hareket ettirilir; hadde çubuğu malafa üzerinde en uygun konuma gelir. Boşluk ayarı kama ile yapılır." },
        { title: "Fosfor bronz yataklama", text: "Hareket mili, kısa vadede aşınma ve boşluk yapmaması için fosfor bronz (kızıl) yatak içinde çalışır." },
        { title: "T formlu rijit gövde", text: "Hareket mili ve karşılık puntası, esneme yapmayacak şekilde özel tasarlanmış T formlu rijit duvarlar içinde döner." },
        { title: "Satıh taşlama", text: "Hadde yuvası, sport ve ana tabla satıh taşlamada hassas olarak taşlanmıştır." },
      ],
      en: [
        { title: "Linear-bearing die holder", text: "The die holder glides play-free on precision-ground, hardened shafts thanks to linear bearings." },
        { title: "Angle & height adjustment", text: "Tilt the die holder up/down and left/right, and set its height to suit the mandrel diameter." },
        { title: "Play-free carriage", text: "The front handle moves the carriage smoothly so the die bar sits in the optimum spot on the mandrel. Play is adjusted with a gib." },
        { title: "Phosphor bronze bearings", text: "The drive shaft runs in phosphor bronze bushings to resist wear and play." },
        { title: "Rigid T-section frame", text: "Drive shaft and tailstock turn inside rigid T-section walls designed not to flex." },
        { title: "Surface ground", text: "Die holder, carriage and main table are precision surface-ground." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: L("Kollu, iki farklı dönme oranı", "Hand-cranked, two drive ratios") },
      { label: L("Malafa bağlantı deliği", "Mandrel bore"), value: L("Ø 18 mm", "Ø 18 mm") },
      { label: L("Karşılık punta", "Tailstock center"), value: L("Bilyalı, Ø 10 mm delik", "Ball-bearing, Ø 10 mm bore") },
      { label: L("Hadde yuvası", "Die holder"), value: L("Lineer rulmanlı; açı ve yükseklik ayarlı", "Linear bearings; angle & height adjustable") },
      { label: L("Hareket mili yatağı", "Drive shaft bearing"), value: L("Fosfor bronz", "Phosphor bronze") },
      { label: L("Gövde", "Frame"), value: L("T formlu rijit duvarlar", "Rigid T-section walls") },
      { label: L("Yüzeyler", "Surfaces"), value: L("Satıh taşlamada taşlanmış", "Precision surface-ground") },
      { label: L("Kullanım", "Use"), value: L("Masa üstü", "Benchtop") },
    ],
    maintenance: L(
      "Uzun ömürlü ve verimli kullanım için; kol tarafındaki T duvarda bulunan yağ deliklerinden kızak yağı ile yağlama yapın. Kullanım sırasında ve sonrasında ana tablanın sport ön–arka kısmını ve lineer rulmanların bulunduğu hadde yuvası millerini temiz bir bezle silin, ardından ince bir yağ filmi oluşturacak şekilde yağlayın.",
      "For a long, productive life: lubricate with slideway oil through the oil holes in the T-wall on the crank side. During and after use, wipe the front/back of the carriage on the main table and the die-holder shafts with a clean cloth, then apply a thin film of oil.",
    ),
    orientation: "landscape",
    galleryCount: 5,
  },
  {
    id: "sarma-motorlu",
    legacyId: 11,
    family: "sarma",
    slug: L("sarnel-sarma-makinesi-motorlu", "tube-winding-machine-motorized"),
    name: L("Şarnel Sarma Makinesi", "Hollow Tube Winding Machine"),
    variant: L("Motorlu, Hız Ayarlı", "Motorized, Variable Speed"),
    tagline: L("Seri üretimde kusursuz şarnel.", "Flawless tube, at production pace."),
    summary: L(
      "Motorlu, hız ayarlı içi boş bilezik sarma makinesi. Astarı haddeye ağızlattıktan sonra gereken düz çekme işlemi, makine üzerindeki çekme aparatıyla yapılabilir. Motor hareketi kayış–kasnak sistemiyle redüktöre aktarılır.",
      "A motorized, variable-speed machine for winding hollow bangle tube. After the strip is started into the die, the straight drawing step is done with the built-in drawing attachment. Motor power reaches the gear reducer through a belt-and-pulley drive.",
    ),
    highlights: {
      tr: ["Hız ayarlı", "Çekme aparatı", "Lineer rulmanlı"],
      en: ["Variable speed", "Drawing attachment", "Linear bearings"],
    },
    features: {
      tr: [
        { title: "Motorlu, hız ayarlı", text: "Motor hareketi kayış–kasnak sistemiyle redüktöre aktarılır; sarım hızı işe göre ayarlanabilir." },
        { title: "Dahili çekme aparatı", text: "Astarı haddeye ağızlattıktan sonra gereken düz çekme işlemi, makine üzerindeki çekme aparatıyla yapılır." },
        { title: "Lineer rulmanlı hadde yuvası", text: "Hassas taşlanmış, sert yüzeyli miller üzerinde lineer rulmanlarla kolay ve boşluksuz hareket." },
        { title: "Bilyalı ya da sabit punta", text: "Karşılık punta kısmında 10 mm delik çaplı bilyalı veya sabit punta bulunur." },
        { title: "Boşluksuz sport hareketi", text: "Öndeki elcik ile sport rahatça ileri–geri hareket eder; boşluk ayarı kama ile yapılır." },
        { title: "Satıh taşlama", text: "Hadde yuvası, sport ve ana tabla satıh taşlamada hassas olarak taşlanmıştır." },
      ],
      en: [
        { title: "Motorized, variable speed", text: "Belt-and-pulley drive to a gear reducer; set the winding speed to suit the job." },
        { title: "Built-in drawing attachment", text: "The straight drawing step after starting the strip into the die is done on the machine itself." },
        { title: "Linear-bearing die holder", text: "Smooth, play-free travel on precision-ground, hardened shafts." },
        { title: "Ball-bearing or fixed center", text: "The tailstock takes a ball-bearing or fixed center with a 10 mm bore." },
        { title: "Play-free carriage", text: "The front handle moves the carriage smoothly; play is adjusted with a gib." },
        { title: "Surface ground", text: "Die holder, carriage and main table are precision surface-ground." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: drive.motorSpeed },
      { label: L("Aktarma", "Transmission"), value: L("Kayış–kasnak ve redüktör", "Belt & pulley to gear reducer") },
      { label: L("Çekme aparatı", "Drawing attachment"), value: L("Dahili", "Built-in") },
      { label: L("Karşılık punta", "Tailstock center"), value: L("Bilyalı veya sabit, Ø 10 mm delik", "Ball-bearing or fixed, Ø 10 mm bore") },
      { label: L("Hadde yuvası", "Die holder"), value: L("Lineer rulmanlı", "Linear bearings") },
      { label: L("Yüzeyler", "Surfaces"), value: L("Satıh taşlamada taşlanmış", "Precision surface-ground") },
    ],
    maintenance: L(
      "Uzun ömürlü ve verimli kullanım için; kullanım sırasında ve sonrasında ana tablanın sport ön–arka kısmını ve lineer rulmanların bulunduğu hadde yuvası millerini temiz bir bezle silin, ardından ince bir yağ filmi oluşturacak şekilde yağlayın.",
      "For a long, productive life: during and after use, wipe the front/back of the carriage on the main table and the die-holder shafts with a clean cloth, then apply a thin film of oil.",
    ),
    orientation: "landscape",
    galleryCount: 3,
  },

  /* ---------------------------- Şarnel testere --------------------------- */
  {
    id: "testere-masaustu",
    legacyId: 5,
    family: "testere",
    slug: L("masa-ustu-sarnel-testeresi", "benchtop-tube-saw"),
    name: L("Masa Üstü Şarnel Testeresi", "Benchtop Tube Saw"),
    tagline: L("Kompakt. Temiz. Ölçülü kesim.", "Compact. Clean. Precise."),
    summary: L(
      "Müşterilerimizin talebi doğrultusunda geliştirdiğimiz, motordan direkt milli masa üstü şarnel testeresi. Özel tasarım alt tabla ve iki toplama kutusu, kesimde dökülen maden tozlarının uçmadan toplanmasını sağlar; dayama gönyesi ve yükseklik ayarlı tabla ile her kesim aynı ölçüde olur.",
      "A direct-drive benchtop tube saw we developed at our customers' request. A purpose-designed lower tray and two collection boxes keep metal dust from flying, while the length stop and height-adjustable table make every cut identical.",
    ),
    highlights: {
      tr: ["Direkt tahrik", "1400 d/dk", "Toz toplama"],
      en: ["Direct drive", "1400 rpm", "Dust collection"],
    },
    features: {
      tr: [
        { title: "Motordan direkt tahrik", text: "Testere mili motora doğrudan bağlıdır; motor, ana tabla üzerine cıvata ve pimlerle sabitlenir." },
        { title: "Salgısız mil", text: "Testere mili salgısız dönecek şekilde tasarlanmıştır; testerenin takıldığı kısmın çapı 13 mm'dir." },
        { title: "Maden tozu kaybolmaz", text: "Özel tasarım alt tabla ve üst tabla ile ana tablaya monte iki kutu, maden tozlarının uçmadan kolayca toplanmasını sağlar." },
        { title: "Dayama gönyesi", text: "Tabla üzerindeki dayama gönyesi ile düzgün ve ayarlanabilir boyda kesim yapılır." },
        { title: "Yükseklik ayarlı tabla", text: "Tabla, kesilecek şarnelin yüksekliğine göre aşağı–yukarı hareket ettirilerek testerenin tabladan çıkma miktarı ayarlanır." },
      ],
      en: [
        { title: "Direct drive", text: "The saw arbor couples straight to the motor, which is bolted and pinned to the main table." },
        { title: "Run-out free arbor", text: "The arbor is designed to spin true; the blade seat diameter is 13 mm." },
        { title: "No lost metal dust", text: "A special lower tray and two collection boxes gather precious dust before it can fly." },
        { title: "Length stop", text: "An adjustable stop on the table delivers clean, repeatable lengths." },
        { title: "Height-adjustable table", text: "Raise or lower the table to match the tube height and set blade exposure." },
      ],
    },
    specs: [
      { label: L("Tahrik", "Drive"), value: L("Motordan direkt", "Direct drive") },
      { label: L("Motor", "Motor"), value: L("Monofaze, 1400 d/dk", "Single-phase, 1400 rpm") },
      { label: L("Testere mil çapı", "Blade arbor diameter"), value: L("13 mm", "13 mm") },
      { label: L("Toz toplama", "Dust collection"), value: L("Özel alt tabla + 2 toplama kutusu", "Lower tray + 2 collection boxes") },
      { label: L("Boy ayarı", "Length setting"), value: L("Dayama gönyesi", "Adjustable length stop") },
      { label: L("Tabla", "Table"), value: L("Yükseklik ayarlı", "Height-adjustable") },
    ],
    orientation: "landscape",
    galleryCount: 2,
  },
  {
    id: "testere-kabinli",
    legacyId: 14,
    family: "testere",
    slug: L("kabinli-sarnel-testeresi", "cabinet-tube-saw"),
    name: L("Kabinli Şarnel Testeresi", "Cabinet Tube Saw"),
    variant: L("Hız Ayarlı", "Variable Speed"),
    tagline: L("Kapalı kabin. Temiz atölye.", "Enclosed cabinet. Clean workshop."),
    summary: L(
      "Kabinli, ayaklı tip, hız ayarlı şarnel testeresi. Motor hareketi mile kayış–kasnak ile iletilir; testere mili döküm yatak içinde bilyalı yataklarla çalışır. Pleksiglas muhafaza, kesilen maden tozlarının etrafa uçuşmasını engeller.",
      "A floor-standing, variable-speed cabinet tube saw. Belt-and-pulley drive to the arbor, which runs on ball bearings in a cast housing. A plexiglass hood keeps metal dust from scattering.",
    ),
    highlights: {
      tr: ["Hız ayarlı", "Pleksiglas koruma", "Kabinli"],
      en: ["Variable speed", "Plexiglass guard", "Cabinet type"],
    },
    features: {
      tr: [
        { title: "Kabinli, ayaklı tip", text: "Atölye zemininde sabit ve düzenli çalışma için kabinli, ayaklı gövde." },
        { title: "Hız ayarı", text: "Motorun dönme hızı ayarlanabilir; hareket mile kayış–kasnak ile iletilir." },
        { title: "Bilyalı yataklama", text: "Testere mili, döküm yatak içinde bilyalı yataklarla çalışır." },
        { title: "Pleksiglas koruma", text: "Pleksiglas muhafaza, kesilen maden tozlarının etrafa uçuşmasını engeller." },
        { title: "Gönye ve tabla ayarı", text: "Dayama gönyesiyle ayarlanabilir boyda kesim; şarnel yüksekliğine göre ayarlanabilir tabla." },
      ],
      en: [
        { title: "Floor-standing cabinet", text: "A stable, tidy cabinet base for the workshop floor." },
        { title: "Variable speed", text: "Adjust motor speed; power reaches the arbor through belt and pulley." },
        { title: "Ball-bearing arbor", text: "The arbor runs on ball bearings in a cast housing." },
        { title: "Plexiglass guard", text: "A plexiglass hood stops metal dust from scattering." },
        { title: "Stop & table adjustment", text: "Repeatable lengths with the stop; table height set to the tube." },
      ],
    },
    specs: [
      { label: L("Tip", "Type"), value: L("Kabinli, ayaklı", "Floor-standing cabinet") },
      { label: L("Hız", "Speed"), value: L("Ayarlanabilir", "Variable") },
      { label: L("Aktarma", "Transmission"), value: L("Kayış–kasnak", "Belt & pulley") },
      { label: L("Yataklama", "Bearings"), value: L("Döküm yatakta bilyalı", "Ball bearings in cast housing") },
      { label: L("Koruma", "Guard"), value: L("Pleksiglas muhafaza", "Plexiglass hood") },
      { label: L("Boy ayarı", "Length setting"), value: L("Dayama gönyesi", "Adjustable length stop") },
      { label: L("Tabla", "Table"), value: L("Yükseklik ayarlı", "Height-adjustable") },
    ],
    orientation: "landscape",
    galleryCount: 4,
  },

  /* -------------------------------- Hadde -------------------------------- */
  {
    id: "haddeler",
    legacyId: 10,
    family: "hadde",
    slug: L("sarnel-haddeleri", "tube-winding-dies"),
    name: L("Şarnel Haddeleri", "Tube Winding Dies"),
    tagline: L("Her profil için doğru hadde.", "The right die for every profile."),
    summary: L(
      "Şarnel sarma makinelerimizin hadde yuvasında kullanılan hadde setleri. Farklı şarnel profilleri ve ölçüleri için üretilir; ihtiyaç duyduğunuz ölçüyü bize iletmeniz yeterli.",
      "Die sets for the die holder of our tube winding machines, produced for different tube profiles and sizes — just tell us the size you need.",
    ),
    highlights: {
      tr: ["Şarnel sarma için", "Farklı profiller", "Ölçüye göre imalat"],
      en: ["For tube winding", "Multiple profiles", "Made to size"],
    },
    features: {
      tr: [
        { title: "Sarma makineleriyle uyumlu", text: "Kollu ve motorlu şarnel sarma makinelerimizin hadde yuvasıyla birlikte kullanılır." },
        { title: "Farklı profil ve ölçüler", text: "Üretmek istediğiniz şarnelin profiline ve ölçüsüne göre hadde seçimi yapılır." },
        { title: "Ölçüye göre imalat", text: "Standart dışı ölçüler için hadde imalatı konusunda bizimle görüşebilirsiniz." },
      ],
      en: [
        { title: "Made for our winders", text: "Fits the die holder of our manual and motorized tube winding machines." },
        { title: "Profiles & sizes", text: "Choose the die to match the profile and size of the tube you produce." },
        { title: "Made to size", text: "Talk to us about dies for non-standard sizes." },
      ],
    },
    specs: [
      { label: L("Kullanım", "Use"), value: L("Şarnel sarma makineleri", "Tube winding machines") },
      { label: L("Profil", "Profile"), value: L("Talebe göre", "On request") },
      { label: L("Ölçü", "Size"), value: L("Talebe göre", "On request") },
    ],
    orientation: "landscape",
    galleryCount: 4,
    needsReview: true,
  },
];

export const productById = (id: string) => products.find((p) => p.id === id);
export const productBySlug = (locale: "tr" | "en", slug: string) => products.find((p) => p.slug[locale] === slug);
export const productsInFamily = (family: FamilyId) => products.filter((p) => p.family === family);

/** Kart başlığı: "Büyük Boy Astar Kesme Makası — Kollu" */
export function fullName(p: Product, locale: "tr" | "en") {
  return p.variant ? `${p.name[locale]} — ${p.variant[locale]}` : p.name[locale];
}
