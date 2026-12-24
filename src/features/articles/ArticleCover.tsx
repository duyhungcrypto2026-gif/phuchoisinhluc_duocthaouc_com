import { Activity, Bone, BookOpen, Brain, Bug, Droplet, Flame, HeartPulse, Pill, Ribbon, Scissors, ShieldCheck, Siren, Sparkles, UserRound, Wind, type LucideIcon } from "lucide-react";
import type { ArticleSummary } from "../../../shared/contracts";

/** Bài chưa có ảnh thật thì dùng hình vẽ, để danh sách vẫn đều nhau. */
const ICONS: Record<string, LucideIcon> = {
  "nhan-biet-dot-quy": Siren,
  "an-uong-khi-bi-dai-thao-duong": Droplet,
  "cham-soc-khop-va-benh-gut": Activity,
  "giu-xuong-chac-khoe": Bone,
  "song-khoe-cho-tim-mach": HeartPulse,
  "cham-soc-khi-viem-mui-xoang": Wind,
  "giam-trao-nguoc-da-day": Flame,
  "vi-khuan-hp-dieu-can-biet": Bug,
  "tuyen-giap-va-i-ot": Pill,
  "cham-soc-da-mun": Sparkles,
  "gau-va-rung-toc": Scissors,
  "khi-ban-hoac-nguoi-than-tram-cam": Brain,
  "benh-do-virus-va-khang-sinh": Pill,
  "ung-thu-phat-hien-som-va-dinh-duong": Ribbon,
  "roi-loan-cuong-duong": UserRound,
  "kiem-tra-thuc-pham-bao-ve-suc-khoe": ShieldCheck,
};

export function ArticleCover({ article }: { article: ArticleSummary }) {
  if (article.image) return <img src={article.image} alt="" width={800} height={450} loading="lazy" decoding="async" className="aspect-video w-full bg-mist object-cover" />;
  const Icon = ICONS[article.slug] ?? BookOpen;
  return (
    <div className="grid aspect-video w-full place-items-center overflow-hidden bg-mist text-forest">
      <span className="grid aspect-square h-[62%] place-items-center rounded-full bg-white">
        <Icon className="size-[52%]" strokeWidth={1.25} aria-hidden />
      </span>
    </div>
  );
}
