import { linksOf, plainText } from "../../../../shared/rich-text";

export type ArticleText = { title: string; summary: string; body: string; sources: { name: string; url: string }[] };

/** Lời quảng cáo thực phẩm không được dùng. Đây là lưới chặn cơ bản, không thay việc đọc duyệt. */
const FORBIDDEN = /thần dược|thần hiệu|đặc trị|chữa dứt|trị dứt|khỏi hẳn|khỏi 100%|cam kết khỏi|tốt nhất|số một|duy nhất|hiệu quả cao/i;
const STOP_MEDICINE = /(?<!(?:không|đừng|chớ)(?: nên| được)?(?: tự(?: ý)?)? |(?:không|đừng|chớ)(?: nên| được)? tự [^.,;\n]{0,40})(?:ngưng|ngừng|bỏ|dừng) (?:uống |dùng )?thuốc(?! lá)/i;
const SELLING = /\/san-pham|shopee|lazada|tiktok shop|\b0\d{9}\b/i;
const SEE_DOCTOR = /bác sĩ|đi khám|cơ sở y tế|115/i;
const MIN_WORDS = 150;

/** Những điều phải sửa trước khi đăng. Danh sách rỗng nghĩa là bài đạt các luật kiểm tra tự động. */
export function findIssues({ title, summary, body, sources }: ArticleText): string[] {
  const content = plainText(body);
  const text = `${title}\n${summary}\n${content}`;
  const issues: string[] = [];
  const claim = FORBIDDEN.exec(text)?.[0];
  if (claim) issues.push(`Có cụm từ quảng cáo không được dùng: "${claim}".`);
  const stop = STOP_MEDICINE.exec(text)?.[0];
  if (stop) issues.push(`Có câu dễ bị hiểu là khuyên ngừng thuốc: "${stop}". Hãy viết rõ là không tự ngừng thuốc.`);
  if (SELLING.test(`${text}\n${linksOf(body).join("\n")}`)) issues.push("Bài không được dẫn tới sản phẩm, gian hàng hay số điện thoại bán hàng.");
  if (!sources.length) issues.push("Cần ít nhất một nguồn tham khảo.");
  if (!SEE_DOCTOR.test(content)) issues.push("Cần có câu nhắc hỏi bác sĩ hoặc đi khám khi cần.");
  if (content.split(/\s+/).length < MIN_WORDS) issues.push(`Bài quá ngắn, cần ít nhất ${MIN_WORDS} chữ.`);
  if (/<\/?[a-z][^>]*>/i.test(content)) issues.push("Bài có mã HTML lẫn trong chữ.");
  return issues;
}

/** Con số có trong bài nhưng không thấy trong nguồn, để người duyệt kiểm tra lại. */
export function findUnsupportedNumbers(body: string, sourceText: string): string[] {
  const numbers = (text: string) => new Set((text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((value) => value.replace(/[.,]/g, "")));
  const known = numbers(sourceText);
  return [...numbers(plainText(body))].filter((value) => !known.has(value));
}
