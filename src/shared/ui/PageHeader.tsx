import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";

export type Crumb = { label: string; to: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Đường dẫn" className="flex flex-wrap items-center text-muted">
      {[{ label: "Trang chủ", to: "/" }, ...items].map((item, index) => (
        <span key={item.to} className="inline-flex items-center">
          {index > 0 && <ChevronRight className="mx-1 size-4 shrink-0" aria-hidden />}
          <Link to={item.to} className="inline-flex min-h-11 items-center hover:text-forest hover:underline">
            {item.label}
          </Link>
        </span>
      ))}
    </nav>
  );
}

/** Dải đầu trang dùng chung cho các trang danh sách. */
export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-cream">
      <div className="container-page pb-7 pt-2 md:pb-10">
        <Breadcrumbs items={[]} />
        <h1 className="mt-1 text-3xl md:text-4xl">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-lg">{lead}</p>}
        {children}
      </div>
    </div>
  );
}
