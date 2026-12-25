import type { StoredArticle } from "../../application/ports";

export const baoQuanThucAnAnToan: StoredArticle = {
  slug: "bao-quan-thuc-an-an-toan",
  topic: "an-toan",
  title: "Năm thói quen giữ bữa ăn an toàn",
  summary: "Rửa tay, tách đồ sống, nấu chín kỹ, giữ đúng nhiệt độ và dùng nguyên liệu sạch, kèm các con số dễ nhớ.",
  image: "/images/articles/bao-quan-thuc-an-an-toan.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Năm chìa khóa để có thực phẩm an toàn", url: "https://www.who.int/activities/promoting-safe-food-handling/five-key-to-safer-food" },
    { name: "Tổ chức Y tế Thế giới: Áp phích năm chìa khóa", url: "https://cdn.who.int/media/docs/default-source/infographics-pdf/food-safety/five-keys-to-safer-food.pdf?sfvrsn=1cf1f432_2" },
  ],
  body: `
Phần lớn ngộ độc thực phẩm tại nhà có thể tránh được bằng năm thói quen của Tổ chức Y tế Thế giới. Ba con số nên nhớ là 70 độ khi nấu, dưới 5 độ khi cất lạnh và không quá 2 giờ ở nhiệt độ phòng.

## 1. Giữ sạch

- Rửa tay trước khi nấu, trong lúc nấu và sau khi đi vệ sinh.
- Rửa sạch mặt bếp, dao, thớt.
- Che đậy thức ăn, không để ruồi, gián và vật nuôi lại gần.

## 2. Tách đồ sống và đồ chín

- Dùng dao và thớt riêng cho thịt, cá sống.
- Trong tủ lạnh, để thịt cá sống trong hộp kín ở ngăn dưới cùng.
- Không bày món chín lên đĩa vừa đựng thịt sống.

## 3. Nấu chín kỹ

- Món nước cần sôi bùng để đạt ít nhất 70 độ C.
- Thịt gà chín khi nước chảy ra trong, không còn hồng.
- Hâm lại đồ ăn cũ cho nóng đều, không chỉ ấm.

## 4. Giữ đúng nhiệt độ

- Không để đồ ăn chín ngoài nhiệt độ phòng quá 2 giờ.
- Cất tủ lạnh sớm, dưới 5 độ C. Chia hộp nhỏ để nguội nhanh.
- Thức ăn chờ dọn cần giữ nóng trên 60 độ C.
- Không rã đông trên bàn bếp. Hãy rã đông trong ngăn mát hoặc lò vi sóng rồi nấu ngay.

## 5. Nước và nguyên liệu an toàn

- Dùng nước sạch. Chọn thực phẩm tươi, sữa đã tiệt trùng.
- Rửa kỹ rau và trái cây, nhất là khi ăn sống.
- Không dùng thực phẩm quá hạn.

## Mẹo cho tủ lạnh gia đình

- Dán ngày nấu lên hộp.
- Đừng chất kín tủ, khí lạnh cần chỗ lưu thông.
- Nghi ngờ thì bỏ. Mùi vị bình thường không chắc là an toàn.

## Khi nào cần đi khám

Khi bị tiêu chảy hoặc nôn, hãy uống từng ngụm nước hoặc dung dịch bù nước. Đi khám sớm nếu có máu trong phân, sốt cao, nôn liên tục, tiểu rất ít, hoặc kéo dài quá vài ngày. Trẻ nhỏ, người lớn tuổi, người mang thai và người suy giảm miễn dịch nên gặp bác sĩ ngay từ đầu.
`.trim(),
};
