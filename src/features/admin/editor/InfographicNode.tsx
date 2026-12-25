import { mergeAttributes, Node } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { useState } from "react";
import type { InfographicData } from "../../../../shared/rich-text";
import { Infographic } from "../../../shared/ui/Infographic";
import { InfographicForm } from "./InfographicForm";

/** Khối biểu đồ trong trình soạn thảo: hiện đúng như trên trang, bấm để sửa. */
export const InfographicNode = Node.create({
  name: "infographic",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({
    data: {
      default: null,
      parseHTML: (element: HTMLElement) => JSON.parse(element.getAttribute("data-infographic") ?? "null") as unknown,
      renderHTML: ({ data }: { data: unknown }) => ({ "data-infographic": JSON.stringify(data) }),
    },
  }),
  parseHTML: () => [{ tag: "div[data-infographic]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes)],
  addNodeView: () => ReactNodeViewRenderer(InfographicView),
});

function InfographicView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const [editing, setEditing] = useState(false);
  const data = node.attrs.data as InfographicData | null;
  if (!data) return <NodeViewWrapper />;
  return (
    <NodeViewWrapper contentEditable={false} className={`rounded-lg ${selected ? "outline-2 outline-forest" : ""}`}>
      {editing ? (
        <InfographicForm
          data={data}
          onClose={() => setEditing(false)}
          onSave={(next) => {
            updateAttributes({ data: next });
            setEditing(false);
          }}
        />
      ) : (
        <>
          <Infographic data={data} />
          <div className="flex gap-4 text-base">
            <button type="button" onClick={() => setEditing(true)} className="min-h-11 font-bold text-forest underline underline-offset-4">
              Sửa biểu đồ
            </button>
            <button type="button" onClick={deleteNode} className="min-h-11 text-danger underline underline-offset-4">
              Bỏ
            </button>
          </div>
        </>
      )}
    </NodeViewWrapper>
  );
}
