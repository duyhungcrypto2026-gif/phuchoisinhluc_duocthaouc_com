import type { StoredArticle } from "../../application/ports";

export const docNhanThucPham: StoredArticle = {
  slug: "doc-nhan-thuc-pham",
  topic: "an-toan",
  title: "Đọc nhãn thực phẩm trong một phút",
  summary: "Bốn chỗ cần nhìn trên bao bì để biết món đồ nhiều muối, nhiều đường hay có chất gây dị ứng.",
  image: "/images/articles/doc-nhan-thuc-pham.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Cục Quản lý Thực phẩm và Dược phẩm Hoa Kỳ: Cách đọc bảng dinh dưỡng", url: "https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label" },
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ],
  body: `
Khi cầm một gói thực phẩm, hãy nhìn theo thứ tự: hạn sử dụng, khẩu phần, bảng dinh dưỡng, rồi thành phần. Bốn chỗ này cho bạn biết nhiều hơn những dòng chữ lớn ở mặt trước.

## 1. Hạn sử dụng và cách bảo quản

Không mua gói phồng, rách, chảy nước hoặc nhãn bị tẩy sửa. Đọc cả cách bảo quản sau khi mở, vì hạn in trên bao thường chỉ đúng khi chưa mở.

## 2. Khẩu phần

Các con số trên nhãn thường tính cho một khẩu phần hoặc cho 100 gam. Nếu gói có hai khẩu phần và bạn ăn hết, hãy nhân đôi mọi con số.

## 3. Bảng dinh dưỡng

Hãy xem ba thứ nên hạn chế trước:

- **Natri:** người lớn nên dưới 2.000 mg mỗi ngày, tương đương khoảng 5 gam muối.
- **Đường:** với người ăn khoảng 2.000 kilocalo, đường tự do nên dưới 50 gam mỗi ngày. Mật ong, si-rô và nước ép cô đặc cũng tính là đường.
- **Chất béo bão hòa.**

Nhiều nhãn nhập khẩu có cột "% giá trị hằng ngày". Từ 5% trở xuống là thấp, từ 20% trở lên là cao. Với muối và đường, hãy chọn số thấp. Với chất xơ, canxi, sắt, hãy chọn số cao.

## 4. Danh sách thành phần

- Thành phần thường được ghi theo thứ tự từ nhiều đến ít. Đường đứng đầu danh sách nghĩa là món đó chủ yếu là đường.
- Tìm chất gây dị ứng: sữa, trứng, cá, tôm cua, lạc, các loại hạt, lúa mì, đậu nành, mè.
- "Ngũ cốc nguyên hạt" nên nằm ở vị trí đầu hoặc thứ hai.

## Những chữ dễ gây hiểu lầm

- "Tự nhiên" không có nghĩa là ít đường hay ít muối.
- "Không thêm đường" vẫn có thể nhiều đường sẵn có.
- Thực phẩm hứa chữa bệnh là dấu hiệu cần tránh.

## Khi nào nên hỏi chuyên môn

Nếu bạn có đái tháo đường, tăng huyết áp, bệnh thận hoặc dị ứng thực phẩm, hãy hỏi bác sĩ hoặc chuyên gia dinh dưỡng mức muối, đường và đạm phù hợp với mình.
`.trim(),
};
