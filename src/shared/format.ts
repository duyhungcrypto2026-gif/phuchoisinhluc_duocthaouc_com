const money = new Intl.NumberFormat("vi-VN");
const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

export const formatPrice = (value: number) => `${money.format(value)}₫`;
/** 0912345678 thành 0912 345 678; số bàn Hà Nội và TP.HCM có mã vùng 3 chữ số. */
export const formatPhone = (value: string) => value.replace(/^(02[48])(\d{4})(\d{4})$/, "$1 $2 $3").replace(/^(0\d{3})(\d{3})(\d{3,4})$/, "$1 $2 $3");
export const formatDate = (iso: string) => date.format(new Date(iso));
