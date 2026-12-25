import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import { Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import StarterKit from "@tiptap/starter-kit";
import { isSafeHref } from "../../../../shared/rich-text";
import { InfographicNode } from "./InfographicNode";

/** Giữ nguồn của ảnh lấy từ kho ảnh miễn phí khi sửa bài. */
const ArticleImage = Image.extend({
  addAttributes() {
    return { ...this.parent?.(), credit: { default: null, rendered: false } };
  },
});

/** Chỉ bật những gì trang hiển thị được. Thêm công cụ mới thì sửa cả rich-text-schema.ts và RichText.tsx. */
export const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    link: { openOnClick: false, defaultProtocol: "https", isAllowedUri: (url) => isSafeHref(url) },
  }),
  TextStyle,
  Color,
  FontSize,
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
  ArticleImage.configure({ allowBase64: true }),
  TableKit.configure({ table: { resizable: false } }),
  InfographicNode,
];
