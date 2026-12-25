import type { StoredArticle } from "../../application/ports";

export const hieuDungVeThucDuong: StoredArticle = {
  slug: "hieu-dung-ve-thuc-duong",
  topic: "an-uong",
  title: "Hiểu đúng về thực dưỡng",
  summary: "Thực dưỡng là gì, điểm nào đáng học, điểm nào cần thận trọng và vì sao không nên ăn kiêng cực đoan.",
  image: "/images/articles/hieu-dung-ve-thuc-duong.webp",
  updatedAt: "2026-12-24",
  legacySlugs: [
    "33-cau-hoi-thuc-duong-chua-benh-phsl",
    "cac-nha-thuc-duong-phuong-tay-khong-thuc-duong-7-vi-biet-bi-mat-cua-ohsawa",
    "hoi-nhap-thuc-duong-p1-gia-dinh-ong-luong-trung-hung",
    "gia-dinh-viet-kieu-khoe-manh-3-doi-nho-thuc-duong-hoi-nhap",
    "phong-van-dac-biet-nha-thuc-duong-luong-trung-hung-vatv-news",
  ],
  sources: [
    { name: "Cancer Research UK: Chế độ ăn thực dưỡng", url: "https://www.cancerresearchuk.org/about-cancer/treatment/complementary-alternative-therapies/individual-therapies/macrobiotic" },
    { name: "Tổ chức Y tế Thế giới: Chế độ ăn lành mạnh", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ],
  body: `
Thực dưỡng là lối ăn và sống phổ biến từ Nhật Bản, gắn với tên tuổi George Ohsawa. Cách ăn này đề cao ngũ cốc nguyên hạt, rau, đậu và sự cân bằng âm dương theo quan niệm phương Đông.

## Điểm đáng học

- Ăn nhiều rau, đậu và ngũ cốc nguyên hạt.
- Bớt đường, đồ chế biến sẵn và thịt đỏ.
- Nấu ăn đơn giản, ăn chậm, vận động và nghỉ ngơi đều đặn.

Một chế độ ăn lành mạnh thông thường cũng mang lại những lợi ích này.

## Thực dưỡng có chữa bệnh không?

Không. Thực dưỡng là cách ăn uống, không phải phương pháp điều trị. Cancer Research UK cho biết chưa có bằng chứng khoa học cho thấy chế độ ăn này phòng hoặc chữa được ung thư.

## "Số 7" là gì và vì sao nên tránh?

"Số 7" là cách ăn chỉ gồm ngũ cốc. Những phiên bản chỉ ăn ngũ cốc từng gây suy dinh dưỡng nặng, có trường hợp tử vong. Đừng tự áp dụng, kể cả trong thời gian ngắn.

## Có cần bỏ hẳn thịt cá không?

Không bắt buộc. Nếu ăn chay trường, bạn cần chú ý đạm, sắt, canxi và đặc biệt là vitamin B12. Hãy hỏi chuyên gia dinh dưỡng về việc bổ sung.

## Ai cần thận trọng?

- Người đang điều trị ung thư hoặc bệnh mạn tính.
- Trẻ em, người mang thai hoặc cho con bú.
- Người đang gầy yếu, sụt cân.

Nếu muốn thử, hãy giữ nguyên việc điều trị và báo cho bác sĩ biết bạn định đổi cách ăn.
`.trim(),
};
