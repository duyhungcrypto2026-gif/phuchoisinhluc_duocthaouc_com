import type { StoredArticle } from "../../application/ports";

export const benhDoVirusVaKhangSinh: StoredArticle = {
  slug: "benh-do-virus-va-khang-sinh",
  topic: "suc-khoe",
  title: "Bệnh do virus: cảm, cúm, viêm gan và HIV",
  summary: "Vì sao kháng sinh không diệt virus, bệnh nào có vắc xin, bệnh nào đã có thuốc và khi nào cần khám ngay.",
  image: "/images/articles/benh-do-virus-va-khang-sinh.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "virus-sieu-vi-lam-sao-chua",
    "hoi-nhap-thuc-duong-p2-thuc-duong-chua-hiv",
  ],
  sources: [
    { name: "Tổ chức Y tế Thế giới: Viêm gan C", url: "https://www.who.int/news-room/fact-sheets/detail/hepatitis-c" },
    { name: "Tổ chức Y tế Thế giới: Viêm gan B", url: "https://www.who.int/news-room/fact-sheets/detail/hepatitis-b" },
    { name: "Tổ chức Y tế Thế giới: HIV và AIDS", url: "https://www.who.int/news-room/fact-sheets/detail/hiv-aids" },
    { name: "CDC Hoa Kỳ: Dự phòng HIV sau phơi nhiễm", url: "https://www.cdc.gov/hiv/prevention/pep.html" },
  ],
  body: `
Mỗi loại virus gây một bệnh khác nhau và cần cách xử lý khác nhau. Không có thực phẩm nào diệt được virus trong cơ thể, và ăn đồ có tính kiềm không làm thay đổi độ pH của máu.

## Cảm lạnh và cúm

Cảm lạnh thường tự khỏi. Hãy nghỉ ngơi, uống đủ nước và hạ sốt theo hướng dẫn. Kháng sinh không có tác dụng với virus.

Vắc xin cúm hằng năm giúp giảm nguy cơ bệnh nặng. Người lớn tuổi, người mang thai, trẻ nhỏ và người có bệnh nền nên khám sớm khi nghi cúm.

## Viêm gan B

Đã có vắc xin phòng bệnh. Người mang virus cần theo dõi định kỳ, một số người cần thuốc lâu dài để giảm nguy cơ xơ gan và ung thư gan.

## Viêm gan C

Chưa có vắc xin, nhưng thuốc kháng virus trực tiếp có thể chữa khỏi hơn 95% người bệnh, thường trong 12 đến 24 tuần.

## HIV

Hiện chưa có cách chữa khỏi HIV. Thuốc kháng virus giúp người bệnh sống khỏe và lâu dài. Khi điều trị đều và không còn phát hiện virus trong máu, người bệnh không lây HIV qua đường tình dục.

**Nếu vừa bị kim đâm hoặc có tiếp xúc nguy cơ, hãy tới cơ sở y tế ngay để hỏi về thuốc dự phòng sau phơi nhiễm.** Thuốc này cần bắt đầu càng sớm càng tốt, trong vòng 72 giờ.

## Sốt xuất huyết và sốt rét

Đây là những bệnh cần theo dõi tại cơ sở y tế. Khi nghi sốt xuất huyết, không tự dùng aspirin hoặc ibuprofen. Sốt rét do ký sinh trùng gây ra, không phải virus, và cần thuốc đặc hiệu.

## Đi khám ngay khi

Khó thở, lơ mơ, sốt cao không hạ, đau bụng nhiều, chảy máu bất thường, vàng da hoặc không uống được nước.
`.trim(),
};
