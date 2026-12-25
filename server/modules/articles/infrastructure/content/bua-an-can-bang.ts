import type { StoredArticle } from "../../application/ports";

export const buaAnCanBang: StoredArticle = {
  slug: "bua-an-can-bang",
  topic: "an-uong",
  title: "Bữa ăn cân bằng gồm những gì?",
  summary: "Gợi ý chia đĩa ăn, lượng rau, muối và đường theo khuyến nghị của Tổ chức Y tế Thế giới, kèm cách nhận biết mình đang ăn uống ổn.",
  image: "/images/articles/bua-an-can-bang.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "nao-la-1-co-quan-binh",
    "cac-thuc-thuc-duong-duoc-trong-thoi-gian-dang-benh",
    "nghe-thuat-song-thuc-duong",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
    { name: "Tổ chức Y tế Thế giới: Vận động thể lực", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" },
  ],
  body: `
Không có món ăn nào tự nó làm nên sức khỏe. Điều có ích là cả tuần ăn đa dạng, vừa đủ và ít đồ chế biến sẵn.

## Chia đĩa ăn thật đơn giản

- Nửa đĩa là rau và trái cây.
- Một phần tư là ngũ cốc, ưu tiên nguyên hạt.
- Một phần tư là món giàu đạm như đậu, cá, trứng, thịt nạc.

## Vài con số dễ nhớ cho người lớn

- Rau và trái cây: ít nhất 400 g mỗi ngày.
- Muối: dưới 5 g mỗi ngày, tính cả muối trong nước mắm, tương và đồ hộp.
- Đường thêm vào: dưới 10% năng lượng, khoảng 50 g cho khẩu phần 2.000 kcal. Dưới 25 g còn tốt hơn.
- Vận động vừa sức: ít nhất 150 phút mỗi tuần.

## Khi ăn

- Ăn chậm, nhai kỹ và dừng khi vừa đủ no.
- Uống nước khi khát, chọn nước lọc thay cho nước ngọt.
- Nấu ở nhà nhiều hơn để tự kiểm soát muối và dầu.

## Khi đang bệnh

Người bệnh thường cần thêm năng lượng và chất đạm, không phải kiêng bớt. Một số bệnh có chế độ ăn riêng. Hãy hỏi bác sĩ hoặc chuyên gia dinh dưỡng trước khi bỏ hẳn một nhóm thực phẩm.

## Khi nào nên đi khám

Sụt cân không rõ lý do, mệt kéo dài, mất ngủ nhiều tuần hoặc thay đổi thói quen đại tiện là những lý do nên đi khám. Màu phân hay màu nước tiểu không đủ để kết luận cơ thể khỏe hay yếu.
`.trim(),
};
