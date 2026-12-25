import type { StoredArticle } from "../../application/ports";

export const ungThuPhatHienSomVaDinhDuong: StoredArticle = {
  slug: "ung-thu-phat-hien-som-va-dinh-duong",
  topic: "suc-khoe",
  title: "Ung thư: dấu hiệu cần khám sớm và dinh dưỡng khi điều trị",
  summary: "Những thay đổi không nên bỏ qua, cách ăn để giữ sức khi điều trị và vì sao không nên thay điều trị bằng chế độ ăn.",
  image: "/images/articles/ung-thu-phat-hien-som-va-dinh-duong.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "cach-tu-nhan-biet-ung-thu-de-dieu-tri-som-bang-thuc-duong",
    "nu-thac-si-chien-thang-ung-thu-nho-thuc-duong-va-thien",
    "chao-gao-lut-cuu-song-benh-nhan-ung-thu-vu-da-xay-mo-cho-chet",
    "hay-den-voi-thuc-duong-truoc-khi-qua-muon",
  ],
  sources: [
    { name: "NHS: Ung thư", url: "https://www.nhs.uk/conditions/cancer/" },
    { name: "Viện Ung thư Quốc gia Hoa Kỳ: Dinh dưỡng khi điều trị ung thư", url: "https://www.cancer.gov/about-cancer/treatment/side-effects/nutrition" },
    { name: "Cancer Research UK: Chế độ ăn thực dưỡng", url: "https://www.cancerresearchuk.org/about-cancer/treatment/complementary-alternative-therapies/individual-therapies/macrobiotic" },
  ],
  body: `
Phát hiện sớm giúp việc điều trị nhiều loại ung thư hiệu quả hơn. Không có chế độ ăn, loại gạo hay thực phẩm bảo vệ sức khỏe nào chữa được ung thư.

## Dấu hiệu nên đi khám

- Khối u hoặc chỗ sưng mới xuất hiện.
- Sụt cân, mệt kéo dài không rõ lý do.
- Ho kéo dài, ho ra máu hoặc khàn tiếng nhiều tuần.
- Chảy máu bất thường, có máu trong phân hoặc nước tiểu.
- Nuốt khó, thay đổi thói quen đại tiện kéo dài.
- Nốt ruồi đổi màu, đổi hình dạng hoặc vết loét lâu lành.

Phần lớn các dấu hiệu này không phải do ung thư, nhưng chỉ khám mới biết. Hãy hỏi bác sĩ về tầm soát phù hợp với tuổi và tiền sử gia đình.

## Ăn uống khi đang điều trị

Người bệnh thường cần thêm năng lượng và chất đạm để giữ cân và chịu được điều trị.

- Chia nhiều bữa nhỏ, ăn khi thấy dễ chịu nhất trong ngày.
- Thêm đạm từ trứng, cá, thịt, sữa hoặc đậu phụ.
- Nếu đau miệng hoặc khó nuốt, chọn cháo, súp, món mềm và nguội.
- Giữ vệ sinh, ăn chín để giảm nguy cơ nhiễm trùng.
- Báo cho bác sĩ khi sụt cân, nôn nhiều hoặc không ăn được.

## Về thực dưỡng và ăn kiêng

Cancer Research UK không ủng hộ dùng chế độ thực dưỡng cho người bệnh ung thư. Ăn quá kiêng có thể làm thiếu năng lượng, đạm, sắt, canxi và gây sụt cân. Nguy hiểm nhất là dùng chế độ ăn thay cho điều trị.

Nhịn ăn không "bỏ đói" được khối u. Hãy hỏi bác sĩ điều trị trước khi dùng bất kỳ thảo dược hay thực phẩm bảo vệ sức khỏe nào, vì chúng có thể tương tác với thuốc.

## Với người thân

Câu chuyện khỏi bệnh truyền miệng thường thiếu thông tin về chẩn đoán và những điều trị đã dùng. Hãy cùng người bệnh ghi câu hỏi, đi khám và tìm ý kiến thứ hai tại bệnh viện chuyên khoa nếu còn phân vân.
`.trim(),
};
