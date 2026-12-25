import type { StoredArticle } from "../../application/ports";

export const buaAnChoNguoiCaoTuoi: StoredArticle = {
  slug: "bua-an-cho-nguoi-cao-tuoi",
  topic: "gia-dinh",
  title: "Bữa ăn cho người cao tuổi: đủ đạm, dễ nhai, đủ nước",
  summary: "Cách nấu cho ông bà ăn ngon miệng hơn, giữ cơ bắp và nhận ra khi việc ăn uống có vấn đề.",
  image: "/images/articles/bua-an-cho-nguoi-cao-tuoi.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Viện Lão hóa Quốc gia Hoa Kỳ: Lên thực đơn cho người cao tuổi", url: "https://www.nia.nih.gov/health/healthy-eating-nutrition-and-diet/healthy-meal-planning-tips-older-adults" },
    { name: "Viện Lão hóa Quốc gia Hoa Kỳ: Vượt qua trở ngại khi ăn uống", url: "https://www.nia.nih.gov/health/overcoming-roadblocks-healthy-eating" },
  ],
  body: `
Người cao tuổi thường ăn ít hơn nhưng vẫn cần đủ đạm để giữ cơ, đủ nước và đủ vitamin. Hãy ưu tiên món mềm, thơm, ít muối và chia đều đạm cho các bữa trong ngày.

## Mỗi bữa có một món giàu đạm

- Cá kho nhạt, cá hấp gỡ xương.
- Đậu phụ non, đậu hầm nhừ.
- Trứng hấp, thịt bằm nấu canh.
- Sữa, sữa chua hoặc sữa đậu nành có bổ sung canxi.

## Khi nhai khó

- Đưa ông bà đi khám răng, chỉnh lại răng giả nếu lỏng.
- Cắt nhỏ, hầm mềm, thêm canh cho dễ nuốt.
- Chọn trái cây mềm như chuối, đu đủ, xoài chín.

Nuốt nghẹn hoặc hay sặc không phải là chuyện bình thường của tuổi già. Hãy đi khám.

## Khi ăn không thấy ngon

Tuổi tác, răng miệng và thuốc có thể làm thay đổi vị giác. Thay vì thêm muối, hãy dùng hành, gừng, rau thơm hoặc chút chanh. Món nhiều màu và còn ấm cũng giúp ngon miệng hơn.

## Uống nước cả khi chưa khát

Để sẵn ly nước trong tầm tay và nhắc uống từng ít một trong ngày. Canh, cháo và trái cây cũng góp thêm nước. Người bị suy tim hoặc bệnh thận cần theo lượng nước bác sĩ dặn.

## Vitamin B12

Một số người lớn tuổi khó hấp thu đủ vitamin B12. Hãy hỏi bác sĩ xem có cần thực phẩm bổ sung hay viên uống không, đừng tự mua uống.

## Bữa cơm có người ngồi cùng

Ăn một mình dễ làm người già bỏ bữa. Nếu không ở gần, cả nhà có thể gọi điện vào giờ cơm, nấu sẵn vài hộp chia phần hoặc rủ hàng xóm ăn chung.

## Thuốc và thức ăn

Một số món có thể tương tác với thuốc, như bưởi, cam thảo và rượu. Mỗi khi có thuốc mới, hãy hỏi bác sĩ hoặc dược sĩ về món cần tránh.

## Khi nào cần đi khám

- Sụt cân không rõ lý do hoặc quần áo rộng dần.
- Bỏ bữa nhiều ngày, ăn rất ít.
- Lú lẫn, tiểu ít, môi khô.
- Hay ngã hoặc yếu đi rõ rệt.
`.trim(),
};
