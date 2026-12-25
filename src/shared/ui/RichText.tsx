import type { CSSProperties, ReactNode } from "react";
import { isAiImage } from "../../../shared/images";
import { isSafeHref, nodeText, toRichDoc, type Mark, type RichNode } from "../../../shared/rich-text";
import { slugify } from "../../../shared/text";
import { Infographic } from "./Infographic";

export const headingsOf = (text: string) => toRichDoc(text).content.filter((node) => node.type === "heading" && node.attrs?.level !== 3).map(nodeText).filter(Boolean);
export const headingId = slugify;

function marked(text: ReactNode, mark: Mark): ReactNode {
  switch (mark.type) {
    case "bold":
      return <strong>{text}</strong>;
    case "italic":
      return <em>{text}</em>;
    case "underline":
      return <u>{text}</u>;
    case "strike":
      return <s>{text}</s>;
    case "highlight":
      return (
        <mark className="text-inherit" style={{ backgroundColor: mark.attrs?.color ?? "#fff0bf" }}>
          {text}
        </mark>
      );
    case "textStyle":
      return <span style={{ color: mark.attrs?.color ?? undefined, fontSize: mark.attrs?.fontSize ?? undefined }}>{text}</span>;
    case "link":
      return isSafeHref(mark.attrs.href) ? (
        <a href={mark.attrs.href} className="text-forest underline underline-offset-4">
          {text}
        </a>
      ) : (
        text
      );
    default:
      return text;
  }
}

const alignment = (node: RichNode): CSSProperties | undefined => (node.attrs?.textAlign ? { textAlign: node.attrs.textAlign } : undefined);
const children = (node: RichNode) => node.content?.map((child, index) => <Node key={index} node={child} />);

function Node({ node }: { node: RichNode }): ReactNode {
  const { attrs } = node;
  switch (node.type) {
    case "text":
      return (node.marks ?? []).reduce<ReactNode>(marked, node.text);
    case "hardBreak":
      return <br />;
    case "paragraph":
      return node.content?.length ? <p style={alignment(node)}>{children(node)}</p> : null;
    case "heading":
      return attrs?.level === 3 ? (
        <h3 className="pt-2 text-xl leading-snug" style={alignment(node)}>
          {children(node)}
        </h3>
      ) : (
        <h2 id={headingId(nodeText(node))} className="pt-4 text-2xl leading-snug" style={alignment(node)}>
          {children(node)}
        </h2>
      );
    case "bulletList":
      return <ul className="list-disc space-y-1 pl-5">{children(node)}</ul>;
    case "orderedList":
      return (
        <ol start={attrs?.start ?? undefined} className="list-decimal space-y-1 pl-6">
          {children(node)}
        </ol>
      );
    case "listItem":
      return <li className="space-y-1">{children(node)}</li>;
    case "blockquote":
      return <blockquote className="space-y-3 rounded-lg bg-mist px-5 py-4">{children(node)}</blockquote>;
    case "horizontalRule":
      return <hr className="border-line" />;
    case "image":
      return attrs?.src ? (
        <figure>
          <img src={attrs.src} alt={attrs.alt ?? ""} loading="lazy" decoding="async" className="mx-auto max-h-[80vh] max-w-full rounded-lg" />
          <Caption text={attrs.title} byAi={isAiImage(attrs.src)} />
        </figure>
      ) : null;
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-base">
            <tbody>{children(node)}</tbody>
          </table>
        </div>
      );
    case "tableRow":
      return <tr>{children(node)}</tr>;
    case "tableHeader":
    case "tableCell": {
      const Cell = node.type === "tableHeader" ? "th" : "td";
      return (
        <Cell colSpan={attrs?.colspan} rowSpan={attrs?.rowspan} className={`min-w-28 border border-line px-3 py-2 text-left align-top ${Cell === "th" ? "bg-mist font-bold" : ""}`}>
          {children(node)}
        </Cell>
      );
    }
    case "infographic":
      return attrs?.data ? <Infographic data={attrs.data} /> : null;
    default:
      return null;
  }
}

function Caption({ text, byAi }: { text?: string | null; byAi: boolean }) {
  const caption = [text, byAi && "Ảnh minh hoạ do AI tạo."].filter(Boolean).join(" · ");
  return caption && <figcaption className="mt-2 text-center text-sm text-muted">{caption}</figcaption>;
}

/** Hiện nội dung đã lưu. Mọi thứ đi qua React nên không có HTML lạ nào lọt vào trang. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="mt-4 space-y-4 text-lg leading-relaxed">
      {toRichDoc(text).content.map((node, index) => (
        <Node key={index} node={node} />
      ))}
    </div>
  );
}
