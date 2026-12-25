import type { StoredArticle } from "../../application/ports";

export const thucDonBonMua: StoredArticle = {
  slug: "thuc-don-bon-mua",
  topic: "an-uong",
  title: "Thực đơn nhà nấu theo bốn mùa",
  summary: "Gợi ý ba ngày ăn cho mỗi mùa với ngũ cốc nguyên hạt, đậu và rau theo mùa, dễ mua ở chợ Việt Nam.",
  image: "/images/articles/thuc-don-bon-mua.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "ca-doi-khong-lo-benh-tim-mach-neu-biet-cach-uong-nhu-nay",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ],
  body: `
Ăn theo mùa giúp bữa cơm đỡ nhàm, rau tươi hơn và thường rẻ hơn. Bạn có thể đổi món trong cùng một mùa, thêm cá, trứng hoặc thịt nạc theo khẩu phần của gia đình.

## Mùa xuân

- Ngày 1: sáng cháo yến mạch và chuối; trưa cơm gạo lứt, đậu phụ kho, cải xanh luộc; tối phở gạo lứt với nấm và rau thơm.
- Ngày 2: sáng bánh mì nguyên cám và trứng; trưa cơm trộn đậu đen, canh cải cúc; tối canh miso nấu củ cải, cá hấp gừng.
- Ngày 3: sáng xôi đậu xanh; trưa bún gạo lứt xào rau củ; tối cơm gạo lứt, súp lơ xào đậu phụ.

## Mùa hè

- Ngày 1: sáng bắp luộc và sữa đậu nành ít đường; trưa cơm gạo lứt, canh bí đao, cá kho nhạt; tối bún gạo lứt với đậu phụ và rau sống.
- Ngày 2: sáng cháo đậu xanh; trưa cơm, dưa leo trộn mè, thịt nạc rim; tối canh rau ngót, trứng hấp.
- Ngày 3: sáng bánh mì nguyên cám với bơ trái cây; trưa mì kiều mạch lạnh với rong biển; tối cơm gạo lứt, canh chua cá.

## Mùa thu

- Ngày 1: sáng cháo kê bí đỏ; trưa cơm đậu đỏ, củ sen kho; tối súp cà rốt khoai môn và bánh mì nguyên cám.
- Ngày 2: sáng xôi bắp; trưa cơm gạo lứt chiên hành và trứng; tối canh miso đậu phụ, cải thảo xào nấm.
- Ngày 3: sáng yến mạch với hạt; trưa phở gạo lứt; tối cơm hạt sen, cá áp chảo, rau luộc.

## Mùa đông

- Ngày 1: sáng cháo gạo lứt đậu đỏ; trưa cơm, củ cải kho cá; tối lẩu nấm, đậu phụ và rau cải.
- Ngày 2: sáng bánh mì nguyên cám với bơ đậu phộng; trưa cơm gạo lứt, canh khoai mỡ; tối súp bí đỏ, trứng hấp nấm.
- Ngày 3: sáng yến mạch nấu gừng; trưa bún gạo lứt nước rau củ; tối cơm kê, cải xoăn xào tỏi, thịt nạc luộc.

## Lưu ý

Tương, miso, dưa muối và mơ muối đều nhiều muối. Trong một bữa chỉ nên có một món mặn như vậy.

Đây là gợi ý cho người khỏe mạnh. Người đang điều trị bệnh tim mạch, đái tháo đường hoặc bệnh thận cần thực đơn theo chỉ định của bác sĩ.
`.trim(),
};
