import { smallImage } from "../format";

type Props = { src: string | undefined; alt: string; sizes: string; className?: string; eager?: boolean };

export function ProductImage({ src, alt, sizes, className = "", eager }: Props) {
  if (!src) return <div className={`aspect-square bg-mist ${className}`} aria-hidden="true" />;
  return (
    <img
      src={src}
      srcSet={`${smallImage(src)} 400w, ${src} 800w`}
      sizes={sizes}
      alt={alt}
      width={800}
      height={800}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`aspect-square w-full object-cover ${className}`}
    />
  );
}
