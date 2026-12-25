import { useEditorState, type Editor } from "@tiptap/react";
import { AlignCenter, AlignLeft, AlignRight, Bold, ChartNoAxesColumn, ImagePlus, Italic, Link, List, ListOrdered, Minus, Quote, Redo2, RemoveFormatting, Strikethrough, Table, Underline, Undo2, type LucideIcon } from "lucide-react";
import { FONT_SIZES, HIGHLIGHT_COLORS, TEXT_COLORS } from "../../../../shared/rich-text";

export type Panel = "link" | "image" | "infographic";

const select = "h-11 max-w-24 shrink-0 md:max-w-none rounded-md border border-line bg-white px-2 text-base";
const Divider = () => <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-line" />;

function Tool({ icon: Icon, label, active, disabled, onClick }: { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean; onClick(): void }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={active} disabled={disabled} onMouseDown={(event) => event.preventDefault()} onClick={onClick} className={`grid size-11 shrink-0 place-items-center rounded-md disabled:opacity-35 md:size-10 ${active ? "bg-forest text-white" : "hover:bg-mist"}`}>
      <Icon className="size-5" aria-hidden />
    </button>
  );
}

function Swatches({ label, name, colors, value, onChange }: { label: string; name: string; colors: Record<string, string>; value: string; onChange(color: string): void }) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={select} style={name === "color" ? { color: value || undefined } : { backgroundColor: value || undefined }}>
      <option value="">{label}</option>
      {Object.entries(colors).map(([color, title]) => (
        <option key={color} value={color} style={name === "color" ? { color } : { backgroundColor: color }}>
          {title}
        </option>
      ))}
    </select>
  );
}

export function Toolbar({ editor, panel, onPanel }: { editor: Editor; panel: Panel | null; onPanel(panel: Panel | null): void }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      block: current.isActive("heading", { level: 2 }) ? "2" : current.isActive("heading", { level: 3 }) ? "3" : "0",
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      bullets: current.isActive("bulletList"),
      numbers: current.isActive("orderedList"),
      quote: current.isActive("blockquote"),
      link: current.isActive("link"),
      table: current.isActive("table"),
      center: current.isActive({ textAlign: "center" }),
      right: current.isActive({ textAlign: "right" }),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
      size: (current.getAttributes("textStyle").fontSize as string | undefined) ?? "",
      color: (current.getAttributes("textStyle").color as string | undefined) ?? "",
      highlight: (current.getAttributes("highlight").color as string | undefined) ?? "",
    }),
  });
  const chain = () => editor.chain().focus();
  const toggle = (name: Panel) => onPanel(panel === name ? null : name);
  return (
    <div className="border-b border-line bg-white">
      <div role="toolbar" aria-label="Công cụ soạn thảo" className="flex items-center gap-0.5 overflow-x-auto p-1.5 md:flex-wrap">
        <Tool icon={Undo2} label="Hoàn tác" disabled={!state.canUndo} onClick={() => chain().undo().run()} />
        <Tool icon={Redo2} label="Làm lại" disabled={!state.canRedo} onClick={() => chain().redo().run()} />
        <Divider />
        <select
          aria-label="Kiểu đoạn"
          value={state.block}
          onChange={(event) => (event.target.value === "0" ? chain().setParagraph().run() : chain().setHeading({ level: Number(event.target.value) as 2 | 3 }).run())}
          className={select}
        >
          <option value="0">Đoạn văn</option>
          <option value="2">Tiêu đề mục</option>
          <option value="3">Tiêu đề nhỏ</option>
        </select>
        <select aria-label="Cỡ chữ" value={state.size} onChange={(event) => (event.target.value ? chain().setFontSize(event.target.value).run() : chain().unsetFontSize().run())} className={select}>
          <option value="">Cỡ thường</option>
          {Object.entries(FONT_SIZES).map(([size, name]) => (
            <option key={size} value={size}>
              {name}
            </option>
          ))}
        </select>
        <Divider />
        <Tool icon={Bold} label="In đậm" active={state.bold} onClick={() => chain().toggleBold().run()} />
        <Tool icon={Italic} label="In nghiêng" active={state.italic} onClick={() => chain().toggleItalic().run()} />
        <Tool icon={Underline} label="Gạch chân" active={state.underline} onClick={() => chain().toggleUnderline().run()} />
        <Tool icon={Strikethrough} label="Gạch ngang" active={state.strike} onClick={() => chain().toggleStrike().run()} />
        <Swatches label="Màu chữ" name="color" colors={TEXT_COLORS} value={state.color} onChange={(color) => (color ? chain().setColor(color).run() : chain().unsetColor().run())} />
        <Swatches label="Tô nền" name="highlight" colors={HIGHLIGHT_COLORS} value={state.highlight} onChange={(color) => (color ? chain().setHighlight({ color }).run() : chain().unsetHighlight().run())} />
        <Divider />
        <Tool icon={AlignLeft} label="Căn trái" active={!state.center && !state.right} onClick={() => chain().unsetTextAlign().run()} />
        <Tool icon={AlignCenter} label="Căn giữa" active={state.center} onClick={() => chain().setTextAlign("center").run()} />
        <Tool icon={AlignRight} label="Căn phải" active={state.right} onClick={() => chain().setTextAlign("right").run()} />
        <Divider />
        <Tool icon={List} label="Danh sách chấm" active={state.bullets} onClick={() => chain().toggleBulletList().run()} />
        <Tool icon={ListOrdered} label="Danh sách số" active={state.numbers} onClick={() => chain().toggleOrderedList().run()} />
        <Tool icon={Quote} label="Khung ghi nhớ" active={state.quote} onClick={() => chain().toggleBlockquote().run()} />
        <Divider />
        <Tool icon={Link} label="Chèn link" active={state.link || panel === "link"} onClick={() => toggle("link")} />
        <Tool icon={ImagePlus} label="Chèn ảnh" active={panel === "image"} onClick={() => toggle("image")} />
        <Tool icon={ChartNoAxesColumn} label="Chèn biểu đồ" active={panel === "infographic"} onClick={() => toggle("infographic")} />
        <Tool icon={Table} label="Chèn bảng" disabled={state.table} onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
        <Tool icon={Minus} label="Đường kẻ ngang" onClick={() => chain().setHorizontalRule().run()} />
        <Tool icon={RemoveFormatting} label="Xoá định dạng" onClick={() => chain().unsetAllMarks().clearNodes().run()} />
      </div>
      {state.table && (
        <div role="toolbar" aria-label="Công cụ bảng" className="flex gap-4 overflow-x-auto border-t border-line px-3">
          {(
            [
              ["Thêm hàng", () => chain().addRowAfter().run()],
              ["Thêm cột", () => chain().addColumnAfter().run()],
              ["Xoá hàng", () => chain().deleteRow().run()],
              ["Xoá cột", () => chain().deleteColumn().run()],
              ["Gộp hoặc tách ô", () => chain().mergeOrSplit().run()],
              ["Xoá bảng", () => chain().deleteTable().run()],
            ] as const
          ).map(([label, run]) => (
            <button key={label} type="button" onClick={run} className="min-h-11 shrink-0 text-forest underline underline-offset-4">
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
