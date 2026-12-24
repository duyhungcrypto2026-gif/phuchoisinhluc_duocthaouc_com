import { srcSet } from "../../../shared/images";

type Props = { src: string | undefined; alt: string; sizes: string; className?: string; eager?: boolean };

export function ProductImage({ src, alt, sizes, className = "", eager }: Props) {
  if (!src) return <div className={`aspect-square bg-mist ${className}`} aria-hidden="true" />;
  return (
    <img
      src={src}
      srcSet={srcSet(src)}
      sizes={sizes}
      alt={alt}
      width={800}
      height={800}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`aspect-square w-full object-cover ${className}`}
    />
  );
}
