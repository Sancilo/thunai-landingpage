import Image from "next/image";

type Props = {
  size?: number;
  className?: string;
  /** "preload" for the one above-the-fold LCP image, "eager" for other visible logos */
  load?: "preload" | "eager" | "lazy";
  alt?: string;
};

/** The approved circular THUNAI logo (Amma on the phone, care radiating outward). */
export function Logo({ size = 40, className = "", load = "lazy", alt = "Thunai" }: Props) {
  return (
    <Image
      src="/brand/thunai-logo.webp"
      width={size}
      height={size}
      alt={alt}
      preload={load === "preload"}
      loading={load === "lazy" ? "lazy" : "eager"}
      className={`logo ${className}`.trim()}
      sizes={`${size}px`}
    />
  );
}
