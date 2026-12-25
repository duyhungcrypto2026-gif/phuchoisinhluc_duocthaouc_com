import { Apple, CookingPot, Footprints, HeartPulse, ShieldCheck, ShoppingBasket, UsersRound, type LucideIcon } from "lucide-react";
import type { ArticleSummary, ArticleTopic } from "../../../shared/contracts";
import { articleSrcSet } from "../../../shared/images";

export const TOPIC_ICONS: Record<ArticleTopic, LucideIcon> = {
  "an-uong": Apple,
  "nguyen-lieu": ShoppingBasket,
  "vao-bep": CookingPot,
  "an-toan": ShieldCheck,
  "loi-song": Footprints,
  "gia-dinh": UsersRound,
  "suc-khoe": HeartPulse,
};

type Props = { article: Pick<ArticleSummary, "image" | "topic">; sizes?: string; eager?: boolean; className?: string };

export function ArticleCover({ article, sizes = "(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw", eager, className = "" }: Props) {
  if (article.image)
    return (
      <img
        src={article.image}
        srcSet={articleSrcSet(article.image)}
        sizes={sizes}
        alt=""
        width={1200}
        height={675}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        className={`aspect-video w-full bg-mist object-cover ${className}`}
      />
    );
  const Icon = TOPIC_ICONS[article.topic];
  return (
    <div className={`grid aspect-video w-full place-items-center overflow-hidden bg-mist text-forest ${className}`}>
      <span className="grid aspect-square h-[62%] place-items-center rounded-full bg-white">
        <Icon className="size-[52%]" strokeWidth={1.25} aria-hidden />
      </span>
    </div>
  );
}
