import type { StoredArticle } from "../../application/ports";

export const dinhDuongKhiMangThai: StoredArticle = {
  slug: "dinh-duong-khi-mang-thai",
  topic: "gia-dinh",
  title: "Ăn uống khi mang thai: đủ chất và an toàn",
  summary: "Axit folic, món nên ăn, món cần tránh và lưu ý về trà thảo mộc, cam thảo trong thai kỳ.",
  image: "/images/articles/dinh-duong-khi-mang-thai.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Dịch vụ Y tế Quốc gia Anh: Ăn uống lành mạnh khi mang thai", url: "https://www.nhs.uk/pregnancy/keeping-well/have-a-healthy-diet/" },
    { name: "Dịch vụ Y tế Quốc gia Anh: Thực phẩm cần tránh khi mang thai", url: "https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/" },
    { name: "Dịch vụ Y tế Quốc gia Anh: Vitamin và chất bổ sung khi mang thai", url: "https://www.nhs.uk/pregnancy/keeping-well/pregnancy-vitamins-and-supplements/" },
  ],
  body: `
Khi mang thai, bạn không cần ăn cho hai người. Bạn cần bữa ăn đa dạng, thực phẩm chín và sạch, cùng axit folic theo hướng dẫn của bác sĩ.

## Axit folic và các vi chất

- **Axit folic:** thường dùng 400 microgam mỗi ngày, lý tưởng là từ 3 tháng trước khi mang thai đến hết 12 tuần đầu. Một số người cần liều cao hơn do bác sĩ kê.
- **Sắt:** bác sĩ sẽ xét nghiệm và cho bổ sung nếu bạn thiếu.
- **Vitamin A:** không tự uống viên có vitamin A hoặc dầu gan cá, vì quá nhiều có thể hại thai nhi.

Mang mọi loại viên uống và thảo mộc bạn đang dùng đến buổi khám thai để bác sĩ xem.

## Mỗi ngày nên có

- Nhiều loại rau và trái cây đã rửa sạch.
- Tinh bột, ưu tiên ngũ cốc nguyên hạt.
- Món giàu đạm: thịt nạc, cá, trứng chín, đậu phụ, các loại đậu.
- Sữa, sữa chua tiệt trùng hoặc sữa đậu nành có bổ sung canxi.

## Những món cần tránh

- Thịt, cá, hải sản sống hoặc tái, gồm cả gỏi cá và sushi cá sống.
- Trứng còn lòng đào.
- Sữa và phô mai chưa tiệt trùng.
- Gan và món làm từ gan, vì có nhiều vitamin A.
- Cá kiếm, cá mập, cá cờ.
- Rượu bia ở mọi mức.

## Cà phê, trà và thảo mộc

- Caffeine dưới 200 mg mỗi ngày. Một tách cà phê hòa tan có khoảng 100 mg, một tách trà có khoảng 75 mg.
- Trà thảo mộc thông thường không quá 4 tách mỗi ngày.
- Tránh trà rễ cam thảo. Nhiều loại trà phối thảo mộc có cam thảo, hãy đọc nhãn.

## Có nên ăn kiêng khi mang thai?

Không ăn kiêng khắt khe, không áp dụng thực đơn chỉ có ngũ cốc. Nếu bạn ăn chay, hãy báo bác sĩ để được kiểm tra sắt và vitamin B12.

## Khi nào cần đi khám ngay

- Nôn nhiều, không ăn uống được, tiểu ít.
- Sốt, tiêu chảy sau khi ăn món nghi không an toàn.
- Đau bụng dữ dội, ra máu, đau đầu nhiều, nhìn mờ hoặc phù nhanh.
- Thai máy ít đi.
`.trim(),
};
