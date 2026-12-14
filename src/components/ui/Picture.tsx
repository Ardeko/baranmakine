import manifest from "@/generated/images.json";
import { cn } from "@/lib/cn";

export interface ImageEntry {
  src: string;
  width: number;
  height: number;
  widths: number[];
  alpha: boolean;
  blur: string | null;
}

const images = manifest as Record<string, ImageEntry>;

export function getImage(key: string): ImageEntry {
  const entry = images[key];
  if (!entry) throw new Error(`Görsel bulunamadı: ${key} — assets/ klasörünü ve "npm run images" çıktısını kontrol edin.`);
  return entry;
}

export function hasImage(key: string) {
  return key in images;
}

export function imageUrl(key: string, maxWidth = 1280, fmt: "webp" | "avif" = "webp") {
  const e = getImage(key);
  const w = [...e.widths].reverse().find((x) => x <= maxWidth) ?? e.widths[0];
  return `${e.src}-${w}.${fmt}`;
}

export function aspectOf(key: string) {
  const e = getImage(key);
  return e.width / e.height;
}

interface PictureProps {
  k: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Görseli kapsayıcıyı dolduracak şekilde konumlar (object-fit ile) */
  fill?: boolean;
  draggable?: boolean;
  /** Bulanık yer tutucu (yalnızca görselin kutuyu tamamen kapladığı durumlarda uygun) */
  placeholder?: boolean;
}

export function Picture({ k, alt, sizes, className, imgClassName, priority, fill, draggable = false, placeholder = true }: PictureProps) {
  const e = getImage(k);
  const srcSet = (fmt: string) => e.widths.map((w) => `${e.src}-${w}.${fmt} ${w}w`).join(", ");
  const fallbackW = e.widths[Math.min(e.widths.length - 1, 2)];
  return (
    <picture className={cn(fill && "absolute inset-0 block", className)}>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      <img
        src={`${e.src}-${fallbackW}.webp`}
        alt={alt}
        width={e.width}
        height={e.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        draggable={draggable}
        className={cn(fill && "h-full w-full", imgClassName)}
        style={
          e.blur && !priority && placeholder
            ? { backgroundImage: `url(${e.blur})`, backgroundSize: "cover", backgroundPosition: "center" }
            : undefined
        }
      />
    </picture>
  );
}
