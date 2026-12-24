import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { CheckIcon } from "../../shared/ui/icons";
import { useCartAdditions } from "./cart-store";

/** Báo ngắn sau khi thêm hàng, tự tắt sau 5 giây hoặc khi sang trang khác. */
export function CartNotice() {
  const additions = useCartAdditions();
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(additions);
  const visible = additions !== dismissed;

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setDismissed(additions), 5000);
    return () => clearTimeout(timer);
  }, [additions, visible]);
  useEffect(() => setDismissed(additions), [pathname]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[calc(4.500rem+env(safe-area-inset-top))] z-30 flex justify-center px-4">
      {visible && (
        <p className="pointer-events-auto flex w-full max-w-sm items-center gap-2 rounded-md bg-forest px-4 py-1 text-white shadow-lg">
          <CheckIcon className="size-5 shrink-0" />
          Đã thêm vào giỏ
          <Link to="/gio-hang" className="ml-auto flex min-h-11 items-center font-bold underline underline-offset-4">
            Xem giỏ hàng
          </Link>
        </p>
      )}
    </div>
  );
}
