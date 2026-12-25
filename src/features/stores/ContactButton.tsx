import { useQueryClient } from "@tanstack/react-query";
import { useId, useRef, useState } from "react";
import { button } from "../../shared/ui/button";
import { CloseIcon } from "../../shared/ui/icons";
import { storesQuery } from "./queries";
import { StoreList } from "./StoreList";

/** Nút mở danh sách nơi bán ngay trên trang đang xem. */
export function ContactButton({ label = "Liên hệ mua hàng", className = "", onOpen }: { label?: string; className?: string; onOpen?(): void }) {
  const queryClient = useQueryClient();
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [open, setOpen] = useState(false);
  const prefetch = () => void queryClient.prefetchQuery(storesQuery);
  const show = () => {
    setOpen(true);
    dialog.current?.showModal();
    onOpen?.();
  };
  return (
    <>
      <button type="button" onPointerEnter={prefetch} onFocus={prefetch} onClick={show} className={`${button.accent} ${className}`}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={headingId}
        onClose={() => setOpen(false)}
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none overscroll-contain rounded-t-xl bg-white text-ink backdrop:bg-ink/60 sm:inset-0 sm:m-auto sm:max-h-[80dvh] sm:max-w-xl sm:rounded-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white py-2 pl-4 pr-2 sm:pl-6">
          <h2 id={headingId} className="text-2xl">
            Nơi bán sản phẩm
          </h2>
          <button type="button" aria-label="Đóng" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center">
            <CloseIcon />
          </button>
        </div>
        <div className="px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6">{open && <StoreList />}</div>
      </dialog>
    </>
  );
}
