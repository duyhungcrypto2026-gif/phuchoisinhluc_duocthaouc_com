import type { StoredArticle } from "../../application/ports";

export const meVaCacLoaiHat: StoredArticle = {
  slug: "me-va-cac-loai-hat",
  topic: "nguyen-lieu",
  title: "Mè và các loại hạt: ăn mỗi ngày một nắm",
  summary: "Khẩu phần hợp lý, cách rang và bảo quản để hạt không hôi dầu, cùng lưu ý về dị ứng.",
  image: "/images/articles/me-va-cac-loai-hat.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Trường Y tế Công cộng Harvard: Các loại hạt và tim mạch", url: "https://nutritionsource.hsph.harvard.edu/nuts-for-the-heart/" },
    { name: "Cục Quản lý Thực phẩm và Dược phẩm Hoa Kỳ: Mè là chất gây dị ứng chính", url: "https://www.fda.gov/food/food-allergies/faster-act-sesame-ninth-major-food-allergen" },
  ],
  body: `
Một nắm hạt khoảng 28 gam là khẩu phần hợp lý cho một ngày. Hạt giàu chất béo không bão hòa, vitamin E, folate, kali và chất xơ. Hạt cũng nhiều năng lượng, trung bình khoảng 185 kilocalo mỗi 28 gam, nên hãy dùng để thay món ăn vặt khác chứ không ăn thêm.

## Mỗi loại một nét riêng

- **Mè đen, mè trắng:** thơm, có canxi, hợp để rắc và làm muối mè.
- **Óc chó:** có omega-3.
- **Hạnh nhân, hạt điều:** dễ ăn, hợp làm sữa hạt.
- **Lạc:** giàu đạm, giá rẻ. Lạc rất dễ mốc nên cần chọn kỹ.
- **Hạt bí, hạt hướng dương:** bùi, tiện mang theo.

## Rang hạt tại nhà

- Dùng chảo dày, lửa nhỏ, đảo đều tay.
- Mè chín nhanh. Khi hạt phồng, thơm và nổ lách tách nhẹ thì tắt bếp.
- Trút ngay ra đĩa để hạt không cháy tiếp.
- Chọn hạt nguyên vị. Hạn chế loại tẩm muối, đường hoặc sô cô la.

## Bảo quản

- Để nguội hẳn rồi cho vào hũ kín, tránh nắng.
- Mua lượng vừa dùng trong vài tuần. Để ngăn mát sẽ giữ được lâu hơn.
- Bỏ ngay hạt có mùi hôi dầu, vị đắng lạ, mốc, nhăn hoặc đổi màu. Không cắt bỏ phần mốc để ăn phần còn lại.

## Cách dùng trong bữa ăn

- Rắc mè lên rau luộc thay một phần nước chấm.
- Thêm hạt vào cháo, sữa chua, rau trộn.
- Xay lạc hoặc mè làm nước xốt ít muối.

## Dị ứng và hóc nghẹn

Mè, lạc và các loại hạt cây là những thứ hay gây dị ứng. Nổi mề đay, sưng môi, nôn hoặc khó thở sau khi ăn là dấu hiệu nguy hiểm. Khó thở thì gọi 115 ngay.

Không cho trẻ nhỏ ăn hạt nguyên vì dễ hóc. Người từng dị ứng nên hỏi bác sĩ trước khi thử loại hạt mới.
`.trim(),
};
