import type { StoredArticle } from "../../application/ports";

export const chaoKeBiDo: StoredArticle = {
  slug: "chao-ke-bi-do",
  topic: "vao-bep",
  title: "Cháo kê bí đỏ mềm thơm cho bữa sáng",
  summary: "Công thức cháo kê bí đỏ cho 4 người, cách nấu không vón và vài biến tấu cho cả nhà.",
  image: "/images/articles/chao-ke-bi-do.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Trường Y tế Công cộng Harvard: Bí đỏ và các loại bí mùa đông", url: "https://nutritionsource.hsph.harvard.edu/food-features/winter-squash/" },
    { name: "Trường Y tế Công cộng Harvard: Ngũ cốc nguyên hạt", url: "https://nutritionsource.hsph.harvard.edu/what-should-you-eat/whole-grains/" },
  ],
  body: `
Cháo kê bí đỏ có vị ngọt tự nhiên, mềm và dễ ăn. Kê là một loại ngũ cốc nguyên hạt nấu nhanh. Bí đỏ có beta-caroten, vitamin C, chất xơ và kali.

## Nguyên liệu cho 4 người

- 150 gam hạt kê.
- 400 gam bí đỏ đã gọt vỏ.
- 1,5 lít nước.
- Một nhúm muối nhỏ.
- Mè rang hoặc hạt bí để rắc.

## Cách nấu

- Vo kê nhẹ tay hai đến ba lần. Ngâm 30 phút cho nhanh mềm.
- Cắt bí thành miếng khoảng 2 cm.
- Cho kê, bí và nước vào nồi, đun sôi rồi hạ nhỏ lửa.
- Khuấy đáy nồi vài lần trong 10 phút đầu để kê không vón và không cháy.
- Nấu thêm 20 đến 25 phút đến khi kê nở và bí mềm.
- Tán một phần bí cho cháo sánh. Nêm chút muối, rắc mè rồi ăn nóng.

## Đổi vị

- **Mặn:** thêm nấm rơm, hành lá, đậu phụ hoặc thịt bằm.
- **Ngọt:** thêm táo cắt nhỏ hoặc vài quả chà là, không cần đường.
- **Đủ đạm hơn:** ăn kèm trứng luộc hoặc một ly sữa đậu nành.

## Chọn và cất bí đỏ

Chọn quả chắc, vỏ cứng và mờ, cuống khô không mốc. Quả nguyên để nơi khô mát dùng trong khoảng một tháng. Miếng đã cắt thì bọc kín, để ngăn mát và nấu sớm.

## Cất cháo còn lại

Không để cháo ngoài nhiệt độ phòng quá 2 giờ. Chia hộp nhỏ, cất tủ lạnh và hâm sôi lại trước khi ăn.

## Lưu ý

Người có đái tháo đường nên tính cháo kê và bí vào phần tinh bột của bữa ăn. Người có bệnh thận phải hạn chế kali nên hỏi bác sĩ, vì một chén bí chín có thể có khoảng 500 mg kali. Nấu cho trẻ dưới 1 tuổi thì không thêm muối.
`.trim(),
};
