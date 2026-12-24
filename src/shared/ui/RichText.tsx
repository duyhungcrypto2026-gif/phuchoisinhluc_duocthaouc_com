import { foldText } from "../../../shared/text";

const inline = (text: string) => text.split(/\*\*(.+?)\*\*/).map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part));

const HEADING = "## ";
export const headingsOf = (text: string) => text.split(/\n{2,}/).map((block) => block.trim()).filter((block) => block.startsWith(HEADING)).map((block) => block.slice(HEADING.length));
export const headingId = (heading: string) => foldText(heading).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Đoạn văn cách nhau một dòng trống; "## " là tiêu đề, "- " là danh sách, **chữ** là in đậm. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="mt-4 space-y-4 text-lg leading-relaxed">
      {text.trim().split(/\n{2,}/).map((block, index) => {
        if (block.startsWith(HEADING))
          return (
            <h2 key={index} id={headingId(block.slice(HEADING.length))} className="pt-4 text-2xl leading-snug">
              {block.slice(HEADING.length)}
            </h2>
          );
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- ")))
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, position) => (
                <li key={position}>{inline(line.slice(2))}</li>
              ))}
            </ul>
          );
        return (
          <p key={index} className="whitespace-pre-line">
            {inline(block)}
          </p>
        );
      })}
    </div>
  );
}
