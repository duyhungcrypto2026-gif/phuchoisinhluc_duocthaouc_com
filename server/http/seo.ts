import type { ArticleService } from "../modules/articles";
import type { CatalogService } from "../modules/catalog";
import { AppError } from "../kernel/errors";
import { site } from "../../shared/site";

type PageMeta = { title: string; description: string; image?: string; noindex?: boolean; status: 200 | 404; jsonLd?: object };

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const shorten = (value: string) => (value.length > 160 ? `${value.slice(0, 157).trimEnd()}...` : value);
const page = (title: string, extra: Partial<PageMeta> = {}): PageMeta => ({ title: `${title} | ${site.name}`, description: site.description, status: 200, ...extra });

export async function resolveMeta(url: URL, catalog: CatalogService, articles: ArticleService): Promise<PageMeta> {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return { title: site.title, description: site.description, status: 200, image: "/images/hero-thuc-duong-hien-dai.webp" };
  if (path === "/san-pham") {
    const slug = url.searchParams.get("danh-muc");
    const category = slug ? (await catalog.listCategories()).find((item) => item.slug === slug) : undefined;
    return page(category?.name ?? "Sản phẩm", category ? { image: category.image } : {});
  }
  if (path === "/lien-he") return page("Liên hệ");
  if (path === "/bai-viet") return page("Bài viết", { description: "Cách nấu ăn, chọn nguyên liệu và kiến thức sức khỏe có dẫn nguồn." });
  if (path === "/gio-hang") return page("Giỏ hàng", { noindex: true });
  if (path === "/dat-hang" || path === "/dat-hang/hoan-tat") return page("Đặt hàng", { noindex: true });
  if (path === "/quan-tri") return page("Quản trị", { noindex: true });
  const slug = /^\/san-pham\/([^/]+)$/.exec(path)?.[1];
  if (slug) {
    try {
      const product = await catalog.getProduct(decodeURIComponent(slug));
      return page(product.name, {
        image: product.images[0],
        description: shorten(product.summary || product.description) || `${product.name}. ${site.description}`,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          image: product.images.map((image) => new URL(image, url.origin).href),
          offers: { "@type": "Offer", price: product.price, priceCurrency: "VND", url: url.origin + path },
        },
      });
    } catch (error) {
      if (!(error instanceof AppError || error instanceof URIError)) throw error;
    }
  }
  const articleSlug = /^\/bai-viet\/([^/]+)$/.exec(path)?.[1];
  const article = articleSlug && (await articles.listArticles()).find((item) => item.slug === articleSlug);
  if (article) {
    return page(article.title, {
      description: article.summary,
      image: article.image,
      jsonLd: { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.summary, publisher: { "@type": "Organization", name: site.name } },
    });
  }
  return page("Không tìm thấy trang", { noindex: true, status: 404 });
}

export function renderHead(template: string, meta: PageMeta, url: URL) {
  const tags = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}">`,
    `<meta property="og:title" content="${escape(meta.title)}">`,
    `<meta property="og:description" content="${escape(meta.description)}">`,
    `<meta property="og:type" content="website">`,
    ...(meta.image ? [`<meta property="og:image" content="${escape(new URL(meta.image, url.origin).href)}">`] : []),
    meta.noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${escape(url.origin + url.pathname)}">`,
    ...(meta.jsonLd ? [`<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>`] : []),
  ].join("\n    ");
  return template.replace("<!--head-->", () => tags);
}

export async function renderSitemap(origin: string, catalog: CatalogService, articles: ArticleService) {
  const paths = ["/", "/san-pham", "/bai-viet", "/lien-he", ...(await articles.listArticles()).map((article) => `/bai-viet/${article.slug}`)];
  for (let current = 1; ; current += 1) {
    const { items, total, pageSize } = await catalog.findProducts({ page: current, pageSize: 50 });
    paths.push(...items.map((product) => `/san-pham/${encodeURIComponent(product.slug)}`));
    if (current * pageSize >= total) break;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${escape(origin + path)}</loc></url>`).join("\n")}\n</urlset>\n`;
}
