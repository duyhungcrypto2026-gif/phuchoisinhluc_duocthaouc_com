import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

export function SectionHeading({ title, to, label = "Xem tất cả" }: { title: string; to?: string; label?: string }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-2">
      <h2 className="text-2xl md:text-3xl">{title}</h2>
      {to && (
        <Link to={to} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 font-bold text-forest hover:underline">
          {label}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
