import { lazy, Suspense, type ComponentProps } from "react";
import { Loading } from "../../shared/ui/Status";

/** Trình soạn thảo nặng nên chỉ tải khi mở một bài hoặc sản phẩm để sửa. */
const Editor = lazy(async () => ({ default: (await import("./editor/RichTextEditor")).RichTextEditor }));

export const LazyEditor = (props: ComponentProps<typeof Editor>) => (
  <Suspense fallback={<Loading />}>
    <Editor {...props} />
  </Suspense>
);
