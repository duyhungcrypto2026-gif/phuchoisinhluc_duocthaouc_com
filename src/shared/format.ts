const money = new Intl.NumberFormat("vi-VN");
const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

export const formatPrice = (value: number) => `${money.format(value)}₫`;
export const formatDate = (iso: string) => date.format(new Date(iso));
export const smallImage = (path: string) => path.replace(/\.webp$/, "-400.webp");
