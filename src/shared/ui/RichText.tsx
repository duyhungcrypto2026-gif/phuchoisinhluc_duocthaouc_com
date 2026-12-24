const inline = (text: string) => text.split(/\*\*(.+?)\*\*/).map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part));

/** Đoạn văn cách nhau một dòng trống; "## " là tiêu đề, "- " là danh sách, **chữ** là in đậm. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="mt-4 space-y-4 text-lg leading-relaxed">
      {text.split(/\n{2,}/).map((block, index) => {
        if (block.startsWith("## "))
          return (
            <h2 key={index} className="pt-4 text-2xl leading-snug">
              {block.slice(3)}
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
