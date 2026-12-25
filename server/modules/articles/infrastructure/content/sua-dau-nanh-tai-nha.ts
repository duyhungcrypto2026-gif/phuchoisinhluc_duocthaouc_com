import type { StoredArticle } from "../../application/ports";

export const suaDauNanhTaiNha: StoredArticle = {
  slug: "sua-dau-nanh-tai-nha",
  topic: "vao-bep",
  title: "Sữa đậu nành nấu tại nhà",
  summary: "Công thức sữa đậu nành thơm, không hăng, vì sao phải đun sôi kỹ và cách giữ được lâu.",
  image: "/images/articles/sua-dau-nanh-tai-nha.webp",
  updatedAt: "2026-12-25",
  legacySlugs: [],
  sources: [
    { name: "Trung tâm Quốc gia về Sức khỏe Bổ sung và Tích hợp Hoa Kỳ: Đậu nành", url: "https://www.nccih.nih.gov/health/soy" },
    { name: "Trường Y tế Công cộng Harvard: Đậu nành", url: "https://nutritionsource.hsph.harvard.edu/soy/" },
  ],
  body: `
Một ly sữa đậu nành có khoảng 7 gam đạm và dễ nấu tại nhà. Hai điều cần nhớ là nấu chín kỹ và nêm ít đường.

## Nguyên liệu cho khoảng 1,5 lít

- 200 gam đậu nành khô.
- 1,8 lít nước.
- Vài lá dứa, nếu thích.
- Đường tùy ý, càng ít càng tốt cho cả nhà.

## Cách nấu

- Nhặt bỏ hạt mốc, hạt lép. Ngâm 6 đến 8 giờ, trời nóng thì để tủ lạnh.
- Đãi bớt vỏ, xả sạch.
- Xay với nước thành hai lượt cho mịn.
- Lọc qua túi vải, vắt kỹ.
- Đun lửa vừa, khuấy đáy nồi liên tục để không khét. Sữa rất dễ trào.
- Khi sữa sôi bùng lần đầu, hạ lửa và đun sôi nhẹ thêm ít nhất 10 phút. Bọt nổi lên sớm chưa có nghĩa là sữa đã chín.
- Cho lá dứa vào 5 phút cuối rồi vớt ra.

Sữa đậu nành còn sống dễ gây đầy bụng, buồn nôn. Hãy đun đủ thời gian và không uống khi còn mùi hăng.

## Cất giữ

Để nguội nhanh, rót vào chai sạch và cho vào tủ lạnh trong vòng 2 giờ. Dùng trong 2 đến 3 ngày. Sữa tách lớp là bình thường. Sữa có mùi chua hoặc sánh nhớt thì bỏ.

## Đừng bỏ bã đậu

Bã đậu còn nhiều chất xơ. Bạn có thể trộn với trứng và hành lá để rán, hoặc nấu cùng cháo.

## Sữa đậu nành có thay được sữa bò không?

Sữa nấu tại nhà có đạm nhưng ít canxi hơn loại có bổ sung canxi. Nếu cả nhà không uống sữa động vật, hãy lấy thêm canxi từ đậu phụ, mè và rau xanh. Không dùng sữa đậu nành nấu tại nhà thay sữa mẹ hoặc sữa công thức cho trẻ dưới 1 tuổi.

## Ai nên hỏi bác sĩ

- Người dị ứng đậu nành không được uống.
- Người đang dùng thuốc chống trầm cảm nhóm ức chế MAO, vì một số món đậu nành có thể tương tác.
- Người có bệnh tuyến giáp hoặc đang uống thuốc tuyến giáp.
- Người mang thai chỉ nên dùng ở mức món ăn thông thường, không dùng viên chiết xuất.
`.trim(),
};
