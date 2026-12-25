import { parseBlocks, type InfographicData, type InfographicKind, type RichNode } from "../../../../shared/rich-text";
import { infographicSchema } from "../../../../shared/rich-text-schema";

export type Draft = { title: string; summary: string; picture: string; body: string };

/** Đọc câu trả lời theo mẫu trong prompts.ts. Trả về null khi mô hình không theo mẫu. */
export function parseDraft(answer: string): Draft | null {
  const text = answer.replace(/^```\w*\n|\n```\s*$/g, "").replace(/\r/g, "").normalize("NFC");
  const line = (label: string) => new RegExp(`^[*#\\s]*${label}\\s*:?[*]*\\s*:?\\s*(.+)$`, "im").exec(text)?.[1]?.replace(/^\*+|\*+$/g, "").trim() ?? "";
  const start = /^[*#\s]*NỘI DUNG\s*:?[*]*\s*:?[ \t]*/im.exec(text);
  const title = line("TIÊU ĐỀ");
  const summary = line("TÓM TẮT");
  if (!start || !title || !summary) return null;
  return { title, summary, picture: line("ẢNH"), body: tidyBody(text.slice(start.index + start[0].length)) };
}

/** Đưa cách trình bày thường gặp của mô hình về đúng dạng mà trang hiển thị được. */
function tidyBody(body: string) {
  const lines = body.split("\n").map((line) => line.trim().replace(/^#{1,6}\s+/, "## ").replace(/^[*•]\s+/, "- "));
  let result = "";
  let previous = "";
  for (const line of lines) {
    if (!line) {
      previous = "";
      continue;
    }
    const sameList = [/^- /, /^\d+[.)] /].some((marker) => marker.test(line) && marker.test(previous));
    result += result ? (sameList ? "\n" : "\n\n") : "";
    result += line;
    previous = line;
  }
  return result;
}

export type Piece = { type: "text"; nodes: RichNode[] } | { type: "drawing"; description: string; caption: string } | { type: "chart"; data: InfographicData };

const KINDS: Record<string, InfographicKind> = { cột: "bars", bước: "steps", số: "numbers" };
const DRAWING = /^\[\[\s*ẢNH\s*:\s*(.+?)\s*\]\]$/i;
const CHART = /^\[\[\s*BIỂU ĐỒ\s*:\s*(.+?)\s*\]\]$/i;
const ANY_MARK = /^\[\[.*\]\]$/;

/** Tách thân bài thành chữ, chỗ cần vẽ và biểu đồ. Dấu viết sai mẫu thì bỏ, không để lọt ra trang. */
export function splitBody(body: string): Piece[] {
  const pieces: Piece[] = [];
  let text: string[] = [];
  const flush = () => {
    const nodes = parseBlocks(text.join("\n"));
    if (nodes.length) pieces.push({ type: "text", nodes });
    text = [];
  };
  const lines = body.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]!.trim();
    const drawing = DRAWING.exec(line)?.[1];
    const chart = CHART.exec(line)?.[1];
    if (drawing) {
      flush();
      const [description = "", caption = ""] = drawing.split("|").map((part) => part.trim());
      pieces.push({ type: "drawing", description, caption: caption.slice(0, 300) });
    } else if (chart) {
      flush();
      const rows: string[] = [];
      while (index + 1 < lines.length && (/^(?:- .*\|.*)?$/.test(lines[index + 1]!.trim()))) rows.push(lines[++index]!.trim());
      const data = readChart(chart, rows.filter(Boolean));
      if (data) pieces.push({ type: "chart", data });
    } else if (!ANY_MARK.test(line)) text.push(lines[index]!);
  }
  flush();
  return pieces;
}

function readChart(header: string, rows: string[]): InfographicData | null {
  const [kind = "", title = "", unit = ""] = header.split("|").map((part) => part.trim());
  const items = rows.map((row) => {
    const [label = "", ...value] = row.slice(2).split("|").map((part) => part.trim().replace(/\*\*/g, ""));
    return { label, value: value.join(" ") };
  });
  const result = infographicSchema.safeParse({ kind: KINDS[kind.toLowerCase()], title, unit, items });
  return result.success ? result.data : null;
}
