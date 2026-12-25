import { AppError } from "../kernel/errors";
import { PRODUCT_IMAGE_SIZES, srcSet } from "../../shared/images";
import { videos } from "../../shared/videos";
import { plainText } from "../../shared/rich-text";
import { INITIAL_DATA_ID, type InitialData } from "../../shared/queries";
import { home, site } from "../../shared/site";
import type { PageServices } from "./initial-data";

type PageMeta = { title: string; description: string; image?: string; noindex?: boolean; status: 200 | 404; jsonLd?: object[]; type?: "website" | "product" | "article"; canonical?: string; preload?: string };

const preloadImage = (path: string) => (srcSet(path) ? `imagesrcset="${srcSet(path)}" imagesizes="${PRODUCT_IMAGE_SIZES}"` : `href="${path}"`);
const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const shorten = (value: string) => (value.length > 160 ? `${value.slice(0, 157).trimEnd()}...` : value);
const page = (title: string, extra: Partial<PageMeta> = {}): PageMeta => ({ title: `${title} | ${site.name}`, description: site.description, status: 200, ...extra });

const breadcrumb = (origin: string, ...items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [["Trang chủ", "/"], ...items].map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: origin + path })),
});
const organization = (origin: string, shop: boolean) => ({
  "@context": "https://schema.org",
  "@type": shop ? "OnlineStore" : "Organization",
  name: site.name,
  url: origin,
  logo: `${origin}/images/logo.png`,
  telephone: site.phone.href.replace("tel:0", "+84"),
  sameAs: [site.facebook, site.youtube, site.shopee],
});

export async function resolveMeta(url: URL, { catalog, articles, shop }: PageServices): Promise<PageMeta> {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/") return { title: site.title, description: site.description, status: 200, image: home.hero.image, preload: `href="${home.hero.image}"`, jsonLd: [organization(url.origin, shop)] };
  if (path === "/san-pham") {
    const slug = url.searchParams.get("danh-muc");
    const category = slug ? (await catalog.listCategories()).find((item) => item.slug === slug) : undefined;
    return page(category?.name ?? "Sản phẩm", category ? {
      image: category.image,
      canonical: `/san-pham?danh-muc=${category.slug}`,
      description: `${category.productCount} sản phẩm ${category.name}: xem ${shop ? "giá, " : ""}thành phần, cách dùng và nơi mua.`,
      jsonLd: [breadcrumb(url.origin, ["Sản phẩm", "/san-pham"], [category.name, `/san-pham?danh-muc=${category.slug}`])],
    } : {});
  }
  if (path === "/huong-dan-mua-hang") return page("Hướng dẫn mua hàng", { description: "Cách đặt hàng, xác nhận đơn, hỗ trợ khi đơn có vấn đề và cách dùng thông tin cá nhân." });
  if (path === "/tra-cuu-don") return page("Tra cứu đơn hàng", { description: "Xem tình trạng đơn hàng bằng mã đơn và số điện thoại đã đặt." });
  if (path === "/video") return page("Video nấu ăn", { description: "Video nấu món thực dưỡng tại nhà từ kênh Thực Dưỡng Ngày Nay.", image: videos[0]?.image });
  if (path === "/tim-kiem") return page("Tìm kiếm", { noindex: true });
  if (path === "/lien-he") return page("Liên hệ và nơi bán", { description: "Danh sách cửa hàng và trang bán sản phẩm theo khu vực, kèm địa chỉ và số điện thoại." });
  if (path === "/bai-viet") return page("Bài viết", { description: "Ăn uống cân bằng, nấu nướng, an toàn thực phẩm, vận động, nghỉ ngơi và kiến thức sức khỏe có dẫn nguồn." });
  if (path === "/gio-hang") return page("Giỏ hàng", { noindex: true });
  if (path === "/dat-hang" || path === "/dat-hang/hoan-tat") return page("Đặt hàng", { noindex: true });
  if (path === "/admin") return page("Quản trị", { noindex: true });
  const slug = /^\/san-pham\/([^/]+)$/.exec(path)?.[1];
  if (slug) {
    try {
      const product = await catalog.getProduct(decodeURIComponent(slug));
      return page(product.name, {
        image: product.images[0],
        type: "product",
        preload: product.images[0] && preloadImage(product.images[0]),
        description: shorten(product.summary || plainText(product.description)) || `${product.name}. ${site.description}`,
        jsonLd: [breadcrumb(url.origin, ["Sản phẩm", "/san-pham"], [product.name, path]), {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          image: product.images.map((image) => new URL(image, url.origin).href),
          ...(product.price === undefined ? {} : { offers: { "@type": "Offer", price: product.price, priceCurrency: "VND", availability: "https://schema.org/InStock", url: url.origin + path } }),
        }],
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
      type: "article",
      jsonLd: [breadcrumb(url.origin, ["Bài viết", "/bai-viet"], [article.title, path]), { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.summary, publisher: { "@type": "Organization", name: site.name } }],
    });
  }
  return page("Không tìm thấy trang", { noindex: true, status: 404 });
}

export function renderHead(template: string, meta: PageMeta, url: URL, data: InitialData) {
  const canonical = escape(url.origin + (meta.canonical ?? url.pathname));
  const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");
  const tags = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}">`,
    `<meta property="og:title" content="${escape(meta.title)}">`,
    `<meta property="og:description" content="${escape(meta.description)}">`,
    `<meta property="og:type" content="${meta.type ?? "website"}">`,
    `<meta property="og:site_name" content="${escape(site.name)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(meta.image ? [`<meta property="og:image" content="${escape(new URL(meta.image, url.origin).href)}">`] : []),
    meta.noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${canonical}">`,
    ...(meta.preload ? [`<link rel="preload" as="image" fetchpriority="high" ${meta.preload}>`] : []),
    ...(meta.jsonLd ?? []).map((item) => `<script type="application/ld+json">${json(item)}</script>`),
    ...(data.length ? [`<script type="application/json" id="${INITIAL_DATA_ID}">${json(data)}</script>`] : []),
  ].join("\n    ");
  return template.replace("<!--head-->", () => tags);
}

export async function renderSitemap(origin: string, { catalog, articles, shop }: PageServices) {
  const paths = ["/", "/san-pham", "/bai-viet", "/video", "/lien-he", ...(shop ? ["/huong-dan-mua-hang"] : []), ...(await catalog.listCategories()).map((category) => `/san-pham?danh-muc=${category.slug}`), ...(await articles.listArticles()).map((article) => `/bai-viet/${article.slug}`)];
  for (let current = 1; ; current += 1) {
    const { items, total, pageSize } = await catalog.findProducts({ page: current, pageSize: 50 });
    paths.push(...items.map((product) => `/san-pham/${encodeURIComponent(product.slug)}`));
    if (current * pageSize >= total) break;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${escape(origin + path)}</loc></url>`).join("\n")}\n</urlset>\n`;
}
