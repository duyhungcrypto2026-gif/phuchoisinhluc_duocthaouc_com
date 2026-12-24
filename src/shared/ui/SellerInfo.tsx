import { site } from "../../../shared/site";

export function SellerInfo({ className = "" }: { className?: string }) {
  if (!site.seller) return null;
  const { name, address, taxCode } = site.seller;
  return (
    <address className={`not-italic ${className}`}>
      {name}
      <br />
      {address}
      <br />
      Mã số thuế: {taxCode}
    </address>
  );
}
