import type { StoredArticle } from "../../application/ports";

export const songKhoeChoTimMach: StoredArticle = {
  slug: "song-khoe-cho-tim-mach",
  topic: "suc-khoe",
  title: "Ăn uống và sinh hoạt tốt cho tim mạch",
  summary: "Bớt muối, không hút thuốc, vận động đều, đo huyết áp và uống thuốc đúng chỉ định.",
  image: "/images/articles/song-khoe-cho-tim-mach.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "phong-va-chua-benh-lien-quan-den-tim-mach",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Bệnh tim mạch", url: "https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)" },
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ],
  body: `
Nguy cơ bệnh tim mạch đến từ nhiều yếu tố: ăn uống, ít vận động, thuốc lá, rượu bia, huyết áp, đường huyết, mỡ máu và cả di truyền. Bạn có thể thay đổi nhiều yếu tố trong số đó.

## Ăn uống

- Giữ muối dưới 5 g mỗi ngày. Nếm trước khi chấm thêm nước mắm.
- Ăn ít nhất 400 g rau và trái cây mỗi ngày.
- Thay mỡ động vật và đồ chiên bằng dầu thực vật, cá, đậu, hạt.
- Chọn ngũ cốc nguyên hạt thay cho một phần cơm trắng, bánh mì trắng.

## Sinh hoạt

- Vận động vừa sức ít nhất 150 phút mỗi tuần.
- Bỏ thuốc lá và tránh khói thuốc.
- Hạn chế rượu bia.
- Ngủ đủ và giữ cân nặng hợp lý.

## Kiểm tra định kỳ

Tăng huyết áp thường không có triệu chứng. Hãy đo huyết áp đều và xét nghiệm đường huyết, mỡ máu theo lời khuyên của bác sĩ.

Nếu đã được kê thuốc, uống đều kể cả khi thấy khỏe. Chế độ ăn hỗ trợ thuốc, không thay thế thuốc.

## Gọi 115 ngay khi

- Đau, nặng hoặc ép giữa ngực, có thể lan ra tay, vai, hàm hoặc lưng.
- Khó thở, vã mồ hôi lạnh, buồn nôn hoặc choáng.
- Yếu nửa người, méo miệng hoặc nói khó đột ngột.

Phụ nữ có thể khó thở, buồn nôn hoặc đau lưng, đau hàm nhiều hơn là đau ngực rõ.
`.trim(),
};
