import { useMutation } from "@tanstack/react-query";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { useRef, useState } from "react";
import { isSafeHref, plainText, toRichDoc } from "../../../../shared/rich-text";
import type { AdminApi } from "../../../shared/api";
import { button } from "../../../shared/ui/button";
import { ImageAdder } from "../ImageAdder";
import { uploadFile, uploadFromLink } from "../images";
import { extensions } from "./extensions";
import { InfographicForm } from "./InfographicForm";
import { Toolbar, type Panel } from "./Toolbar";

type Props = { id: string; label: string; api: AdminApi; value: string; error?: string; onChange(value: string): void; onBusy?(busy: boolean): void };

const isOwnImage = (src: string) => src.startsWith("/");
const imageFiles = (files: FileList | undefined) => [...(files ?? [])].filter((file) => file.type.startsWith("image/"));

/** Ảnh dán kèm từ Google Docs hay trang khác được chép về kho ảnh của trang. Ảnh không lấy được thì bỏ. */
async function adoptImages(editor: Editor, api: AdminApi) {
  const outside = new Set<string>();
  editor.state.doc.descendants((node) => {
    const src = node.type.name === "image" ? String(node.attrs.src ?? "") : "/";
    if (!isOwnImage(src)) outside.add(src);
  });
  let failed = 0;
  for (const src of outside) {
    const image = await uploadFromLink(api, src, "inline").catch(() => null);
    if (!image) failed += 1;
    editor.commands.command(({ tr }) => {
      const places: number[] = [];
      tr.doc.descendants((node, position) => void (node.type.name === "image" && node.attrs.src === src && places.push(position)));
      for (const position of places.reverse()) {
        if (image) tr.setNodeAttribute(position, "src", image);
        else tr.delete(position, position + 1);
      }
      return true;
    });
  }
  if (failed) throw new Error(`${failed} ảnh dán vào không lấy được nên đã bỏ. Hãy lưu ảnh về máy rồi chèn lại.`);
}

/** Trình soạn thảo: gõ và thấy ngay như trên trang. Dán được từ Google Docs và Word. */
export function RichTextEditor({ id, label, api, value, error, onChange, onBusy }: Props) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [words, setWords] = useState(() => countWords(value));
  const current = useRef<Editor | null>(null);
  const insertImages = (images: string[]) => current.current?.chain().focus().insertContent(images.map((src) => ({ type: "image", attrs: { src } }))).run();
  const work = useMutation({ mutationFn: (task: () => Promise<void>) => task(), onMutate: () => onBusy?.(true), onSettled: () => onBusy?.(false) });
  const addFiles = (files: File[]) => work.mutate(async () => {
    for (const file of files) insertImages([await uploadFile(api, file, "inline")]);
  });

  const editor = useEditor({
    extensions,
    content: toRichDoc(value),
    editorProps: {
      attributes: { id, role: "textbox", "aria-multiline": "true", "aria-label": label, class: "rich-editor min-h-80 px-4 py-4 text-lg leading-relaxed outline-none sm:px-6" },
      transformPastedHTML: (html) => html.replace(/<(\/?)h1\b/gi, "<$1h2").replace(/<(\/?)h[4-6]\b/gi, "<$1h3"),
      handlePaste: (_, event) => {
        const files = imageFiles(event.clipboardData?.files);
        if (files.length && !event.clipboardData?.getData("text/html").includes("<p")) {
          addFiles(files);
          return true;
        }
        setTimeout(() => current.current && work.mutate(() => adoptImages(current.current!, api)));
        return false;
      },
      handleDrop: (_, event) => {
        const files = imageFiles(event.dataTransfer?.files);
        if (!files.length) return false;
        event.preventDefault();
        addFiles(files);
        return true;
      },
    },
    onUpdate: ({ editor: changed }) => {
      const next = changed.isEmpty ? "" : JSON.stringify(changed.getJSON());
      setWords(countWords(next));
      onChange(next);
    },
  });
  current.current = editor;
  if (!editor) return null;
  return (
    <div>
      <p className="mb-1 font-bold">{label}</p>
      <div className={`rounded-md border bg-white ${error ? "border-danger" : "border-line"} focus-within:border-forest`}>
        <div className="sticky top-16 z-[5] overflow-hidden rounded-t-md">
          <Toolbar editor={editor} panel={panel} onPanel={setPanel} />
        </div>
        {panel && (
          <div className="border-b border-line p-4">
            {panel === "link" && <LinkForm editor={editor} onClose={() => setPanel(null)} />}
            {panel === "image" && (
              <ImageAdder
                id={`${id}-image-link`}
                api={api}
                shape="inline"
                multiple
                onAdd={(images) => {
                  insertImages(images);
                  setPanel(null);
                }}
              />
            )}
            {panel === "infographic" && (
              <InfographicForm
                onClose={() => setPanel(null)}
                onSave={(data) => {
                  editor.chain().focus().insertContent({ type: "infographic", attrs: { data } }).run();
                  setPanel(null);
                }}
              />
            )}
          </div>
        )}
        <ImageCaption editor={editor} />
        <EditorContent editor={editor} />
        <p className="border-t border-line px-4 py-2 text-sm text-muted">{work.isPending ? "Đang tải ảnh lên" : `${words} chữ`}</p>
      </div>
      {(error || work.isError) && (
        <p role="alert" className="mt-1 text-danger">
          {error ?? work.error?.message}
        </p>
      )}
    </div>
  );
}

const countWords = (value: string) => plainText(value).split(/\s+/).filter(Boolean).length;

function LinkForm({ editor, onClose }: { editor: Editor; onClose(): void }) {
  const [href, setHref] = useState(() => (editor.getAttributes("link").href as string | undefined) ?? "");
  const [error, setError] = useState("");
  const save = () => {
    const typed = href.trim();
    const url = /^(?:[a-z]+:|\/|#)/i.test(typed) ? typed : `https://${typed}`;
    if (!typed || !isSafeHref(url) || /\s/.test(url)) return setError("Link chưa đúng.");
    const chain = editor.chain().focus().extendMarkRange("link");
    if (editor.state.selection.empty && !editor.isActive("link")) chain.insertContent({ type: "text", text: typed, marks: [{ type: "link", attrs: { href: url } }] }).run();
    else chain.setLink({ href: url }).run();
    onClose();
  };
  return (
    <div className="grid gap-3">
      <div>
        <label htmlFor="editor-link" className="mb-1 block font-bold">
          Địa chỉ link
        </label>
        <input
          id="editor-link"
          inputMode="url"
          autoFocus
          value={href}
          placeholder="https://"
          onChange={(event) => setHref(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            save();
          }}
          className="h-12 w-full rounded-md border border-line px-4"
        />
        {error && (
          <p role="alert" className="mt-1 text-danger">
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} className={button.primary}>
          Gắn link
        </button>
        {editor.isActive("link") && (
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              onClose();
            }}
            className={button.outline}
          >
            Bỏ link
          </button>
        )}
      </div>
    </div>
  );
}

/** Khi chọn một ảnh thì hiện ô chú thích. */
function ImageCaption({ editor }: { editor: Editor }) {
  const image = useEditorState({ editor, selector: ({ editor: current }) => (current.isActive("image") ? (current.getAttributes("image") as { title?: string | null; src: string }) : null) });
  if (!image) return null;
  const { title, src } = image;
  const change = (text: string) => editor.commands.updateAttributes("image", { title: text, alt: text });
  return (
    <div className="flex items-end gap-3 border-b border-line bg-mist p-3">
      <div className="flex-1">
        <label htmlFor="editor-caption" className="mb-1 block font-bold">
          Chú thích ảnh đang chọn
        </label>
        <input key={src} id="editor-caption" value={title ?? ""} maxLength={300} onChange={(event) => change(event.target.value)} className="h-12 w-full rounded-md border border-line bg-white px-4" />
      </div>
      <button type="button" onClick={() => editor.chain().focus().deleteSelection().run()} className="min-h-12 px-2 text-danger underline underline-offset-4">
        Bỏ ảnh
      </button>
    </div>
  );
}
