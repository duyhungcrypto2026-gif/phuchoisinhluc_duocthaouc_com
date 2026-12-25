import type { Source, SourceReader } from "../application/ports";

/** Chỉ đọc trang của cơ quan y tế và viện nghiên cứu công lập, gồm cả tên miền con. */
const TRUSTED = ["who.int", "moh.gov.vn", "vfa.gov.vn", "viendinhduong.vn", "vncdc.gov.vn", "nhs.uk", "nih.gov", "medlineplus.gov", "cdc.gov", "fda.gov", "fao.org", "efsa.europa.eu", "nutritionsource.hsph.harvard.edu", "cancerresearchuk.org"];
const MAX_TEXT = 9000;
const MAX_HTML = 600_000;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 15_000;
const SEARCH_RESULTS = 2;

const isTrusted = (url: string) => {
  if (!URL.canParse(url)) return false;
  const { protocol, hostname, port } = new URL(url);
  return protocol === "https:" && !port && TRUSTED.some((host) => hostname === host || hostname.endsWith(`.${host}`));
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", deg: "°" };
const decode = (text: string) =>
  text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (match, decimal?: string, hex?: string, name?: string) => {
    const code = decimal ? Number(decimal) : hex ? Number.parseInt(hex, 16) : 0;
    if (code) return code <= 0x10ffff ? String.fromCodePoint(code) : "";
    return ENTITIES[name ?? ""] ?? match;
  });

export function htmlToText(html: string) {
  return decode(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(script|style|noscript|svg|nav|header|footer|form|aside)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<li\b[^>]*>/gi, "\n- ")
      .replace(/<\/?(?:p|div|h[1-6]|ul|ol|br|tr|section)\b[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n[\s]*/g, "\n")
    .trim();
}

async function get(url: string, redirects = 0): Promise<Response> {
  if (!isTrusted(url)) throw new Error(`Nguồn không nằm trong danh sách tin cậy: ${url}`);
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: "text/html,application/xhtml+xml,application/xml", "User-Agent": "Mozilla/5.0 (compatible; ArticleSourceReader/1.0)" } });
  const location = response.headers.get("location");
  if (response.status >= 300 && response.status < 400 && location && redirects < MAX_REDIRECTS) return get(new URL(location, url).href, redirects + 1);
  if (!response.ok) throw new Error(`Nguồn trả về mã ${response.status}: ${url}`);
  return response;
}

export class WebSourceReader implements SourceReader {
  isTrusted = isTrusted;

  async read(url: string): Promise<Source> {
    const response = await get(url);
    if (!/html/.test(response.headers.get("content-type") ?? "")) throw new Error(`Nguồn không phải trang web: ${url}`);
    const html = (await response.text()).slice(0, MAX_HTML);
    const name = htmlToText(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").replace(/\s+/g, " ").slice(0, 150) || new URL(url).hostname;
    const main = /<main\b[\s\S]*<\/main>/i.exec(html)?.[0] ?? /<body\b[\s\S]*/i.exec(html)?.[0] ?? html;
    const text = htmlToText(main).slice(0, MAX_TEXT);
    if (text.length < 500) throw new Error(`Nguồn không có đủ nội dung: ${url}`);
    return { name, url, text };
  }

  /** Tìm trong MedlinePlus, dịch vụ tra cứu công khai của Thư viện Y khoa Quốc gia Hoa Kỳ. */
  async search(englishTerm: string): Promise<Source[]> {
    const term = englishTerm.replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
    if (!term) return [];
    // Dịch vụ này ở nih.gov nên cũng đi qua danh sách tin cậy.
    const xml = await (await get(`https://wsearch.nlm.nih.gov/ws/query?${new URLSearchParams({ db: "healthTopics", term, retmax: String(SEARCH_RESULTS) })}`)).text();
    return [...xml.matchAll(/<document\b[^>]*\burl="([^"]+)"[^>]*>([\s\S]*?)<\/document>/g)].flatMap(([, url = "", content = ""]) => {
      const field = (name: string) => htmlToText(decode(new RegExp(`<content name="${name}">([\\s\\S]*?)</content>`).exec(content)?.[1] ?? ""));
      const text = field("FullSummary").slice(0, MAX_TEXT);
      return isTrusted(url) && text.length > 300 ? [{ name: `MedlinePlus: ${field("title")}`, url, text }] : [];
    });
  }
}
