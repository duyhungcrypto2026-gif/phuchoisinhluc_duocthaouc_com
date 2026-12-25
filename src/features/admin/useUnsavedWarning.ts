import { useEffect } from "react";

export const DISCARD_QUESTION = "Bỏ những thay đổi chưa lưu?";

/** Trình duyệt hỏi lại khi đóng trang mà còn thay đổi chưa lưu. */
export function useUnsavedWarning(changed: boolean) {
  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);
}
