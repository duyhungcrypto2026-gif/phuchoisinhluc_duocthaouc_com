import type { StoredArticle } from "../../application/ports";

export const muoiMeItMan: StoredArticle = {
  slug: "muoi-me-it-man",
  topic: "vao-bep",
  title: "Muối mè ít mặn: tỉ lệ và cách làm",
  summary: "Cách rang, giã muối mè thơm với ít muối hơn, cách bảo quản và lượng dùng mỗi bữa.",
  image: "/images/articles/muoi-me-it-man.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Giảm natri", url: "https://www.who.int/news-room/fact-sheets/detail/sodium-reduction" },
    { name: "Cục Quản lý Thực phẩm và Dược phẩm Hoa Kỳ: Mè là chất gây dị ứng chính", url: "https://www.fda.gov/food/food-allergies/faster-act-sesame-ninth-major-food-allergen" },
  ],
  body: `
Muối mè thơm và dễ làm, nhưng vẫn là món mặn. Làm theo tỉ lệ 1 phần muối với 20 phần mè, mỗi muỗng canh khoảng 10 gam có chừng nửa gam muối.

## Nguyên liệu cho một hũ nhỏ

- 200 gam mè, chọn mè còn vỏ, hạt mẩy, không mùi mốc.
- 10 gam muối, khoảng 2 muỗng cà phê gạt.

Muốn nhạt hơn nữa, bạn có thể giảm còn 6 đến 7 gam muối. Đong muối bằng cân sẽ đều tay hơn.

## Cách làm

- Đãi mè cho sạch cát, để thật ráo.
- Rang muối trên lửa nhỏ một đến hai phút cho khô.
- Rang mè từng mẻ mỏng, lửa nhỏ, đảo liên tục. Mè phồng, thơm và dễ bóp vụn bằng hai ngón tay là chín.
- Giã muối mịn trước, rồi cho mè vào giã nhẹ đến khi vỡ khoảng ba phần tư. Đừng giã đến khi ra dầu.
- Để nguội hẳn rồi mới đậy nắp.

## Bảo quản

Cất trong hũ thủy tinh khô, kín, để nơi mát. Làm lượng dùng trong một đến hai tuần vì mè xay dễ hôi dầu. Có mùi khét, đắng hoặc ẩm mốc thì bỏ cả hũ.

## Dùng bao nhiêu?

Một đến hai muỗng cà phê mỗi bữa là đủ thơm. Tổ chức Y tế Thế giới khuyên người lớn ăn dưới 5 gam muối mỗi ngày từ mọi nguồn. Khi đã ăn muối mè, hãy bớt nước mắm và nước tương trong cùng bữa.

## Đừng chỉ ăn cơm với muối mè

Cơm gạo lứt với muối mè là món phụ ngon, không phải bữa ăn đủ chất. Hãy thêm rau và một món giàu đạm như đậu phụ, cá hoặc trứng.

## Ai cần thận trọng

- Người dị ứng mè không được dùng. Mè là một trong chín nhóm thực phẩm gây dị ứng chính ở Hoa Kỳ.
- Người tăng huyết áp, bệnh tim hoặc bệnh thận nên hỏi bác sĩ về lượng muối cả ngày.
- Trẻ dưới 1 tuổi không cần thêm muối, nên không dùng muối mè.
`.trim(),
};
