import type { StoredArticle } from "../../application/ports";

export const anChayDuChat: StoredArticle = {
  slug: "an-chay-du-chat",
  topic: "an-uong",
  title: "Ăn chay thế nào cho đủ chất?",
  summary: "Những chất người ăn chay dễ thiếu, nguồn thực phẩm quen thuộc và khi nào cần bổ sung vitamin B12.",
  image: "/images/articles/an-chay-du-chat.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Dịch vụ Y tế Quốc gia Anh: Chế độ ăn thuần chay", url: "https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/" },
    { name: "Trường Y tế Công cộng Harvard: Các loại đậu", url: "https://nutritionsource.hsph.harvard.edu/legumes-pulses/" },
  ],
  body: `
Ăn chay có thể đủ chất nếu bữa ăn đa dạng và có kế hoạch. Người ăn thuần chay, không dùng trứng và sữa, cần để ý nhất đến vitamin B12, sắt, canxi, i-ốt và vitamin D.

## Vitamin B12: đừng bỏ qua

Rất ít thực phẩm từ cây có vitamin B12. Người ăn thuần chay thường cần thực phẩm có bổ sung B12 hoặc viên uống bổ sung. Hãy hỏi bác sĩ hoặc chuyên gia dinh dưỡng về liều phù hợp.

## Chất đạm

Mỗi bữa nên có ít nhất một món giàu đạm:

- Đậu phụ, đậu nành, sữa đậu nành.
- Đậu đen, đậu đỏ, đậu xanh, đậu lăng.
- Lạc, mè và các loại hạt.

## Sắt

Sắt có trong các loại đậu, rau lá xanh đậm, các loại hạt và trái cây khô. Cơ thể hấp thu sắt từ cây kém hơn sắt từ thịt. Hai mẹo nhỏ giúp ích:

- Ăn kèm thực phẩm có vitamin C như cam, ổi, ớt chuông, cà chua.
- Không uống trà hoặc cà phê ngay trong và sau bữa chính.

## Canxi, vitamin D và i-ốt

- **Canxi:** đậu phụ làm bằng muối canxi, mè, bắp cải, đậu bắp, sữa đậu nành có bổ sung canxi.
- **Vitamin D:** ánh nắng và thực phẩm có bổ sung.
- **I-ốt:** dùng muối i-ốt với lượng ít. Rong biển có lượng i-ốt rất khác nhau, không nên ăn quá nhiều.

## Chất béo omega-3

Hạt chia, hạt lanh xay và quả óc chó có omega-3. Mỗi ngày bạn có thể thêm một ít vào cháo hoặc sữa hạt.

## Một ngày ăn chay mẫu

- Sáng: cháo yến mạch với sữa đậu nành và hạt chia.
- Trưa: cơm gạo lứt, đậu phụ sốt cà, rau muống luộc, một quả cam.
- Tối: canh rau củ nấm, đậu đen kho, cơm, rau trộn mè.

## Ai cần hỏi bác sĩ trước

Người mang thai, cho con bú, trẻ em, người lớn tuổi gầy yếu và người có bệnh mạn tính nên hỏi bác sĩ trước khi ăn thuần chay. Hãy đi khám nếu bạn mệt kéo dài, da xanh, tê tay chân hoặc hay quên.
`.trim(),
};
