# Kiến trúc

Đây là một module monolith: một ứng dụng, một lần triển khai, bên trong chia thành các module độc lập.

```
shared/                 Kiểu dữ liệu và luật kiểm tra dùng chung cho giao diện và API
server/
  kernel/               Cổng cơ sở dữ liệu, cổng AI, lỗi, xử lý chữ
  modules/
    catalog/            Danh mục, nhãn, sản phẩm
    orders/             Đặt hàng và xử lý đơn
    stores/             Danh sách nơi bán
    media/              Kho ảnh tải lên, lấy ảnh từ link, dọn ảnh không dùng
    ai/                 Chọn model, khoá API đã mã hoá, các nhà cung cấp AI
    suggestions/        Gợi ý sản phẩm trong bài viết, đếm lượt bấm Xem nơi bán
    photos/             Tìm ảnh miễn phí cho bài, lưu Google Drive, AI thiết kế lại ảnh
    articles/           Bài viết gốc trong mã, bài thêm hoặc sửa trong D1, tự viết bài, link bài cũ
  http/                 Đăng nhập quản trị, SEO, chuyển hướng link cũ
  platform/             Cloudflare (D1, Workers AI, lịch chạy) và Node (SQLite)
  app.ts                Ghép các module thành ứng dụng
src/
  app/                  Khung trang và đường dẫn
  features/             Mỗi tính năng một thư mục
  shared/               Gọi API, thành phần giao diện dùng chung
migrations/             Cấu trúc bảng và dữ liệu, chạy theo thứ tự tên tệp
```

## Các lớp trong một module

- `domain`: luật nghiệp vụ thuần, ví dụ tính tổng tiền và các bước chuyển trạng thái đơn.
- `application`: các việc module làm được, và cổng (interface) tới bên ngoài.
- `infrastructure`: hiện thực cổng bằng SQL.
- `http`: đường dẫn API.
- `index.ts`: cửa duy nhất để nơi khác dùng module.

Lớp trong không import lớp ngoài. Module này không import tệp bên trong module kia. `tests/architecture.test.ts` kiểm tra các luật này.

Module `orders` cần giá sản phẩm nên tự khai báo cổng `ProductPrices`; `app.ts` nối cổng đó với `catalog`.

## Chế độ giới thiệu và chế độ bán hàng

`SHOP_ENABLED` trong `shared/site.ts` quyết định chế độ. Khi là `false`, máy chủ bỏ giá khỏi mọi dữ liệu gửi cho khách, không nhận đơn, và chuyển các trang mua hàng về `/lien-he`. Giao diện ẩn các nút tương ứng. Quản trị vẫn đọc được đơn cũ. `tests/introduction.test.ts` kiểm tra các luật này.

## Tự viết bài

`ArticleWriter` nhận chủ đề từ `IdeaRepository`, đọc nguồn qua `SourceReader`, gọi cổng `Ai` trong `kernel/ai.ts`, kiểm tra bằng `domain/content-rules.ts`, vẽ ảnh vào kho `ImageStore`, rồi lưu qua `ArticleEditor`. Mặc định là bản nháp; chế độ Tự động đăng chỉ đăng bài đạt mọi kiểm tra. `ArticleEditor` chặn đăng khi bài còn phạm luật nội dung, dù do người hay AI viết. Model lấy từ module `ai`. Thêm nhà cung cấp: viết một hiện thực của `AiProvider` trong `server/modules/ai/infrastructure/`, khai báo trong `index.ts`, `aiProviderSchema` và `AiPanel.tsx`. Lịch chạy gọi `runSchedule` trong `app.ts`.

## Gợi ý sản phẩm

`suggestions/domain/rules.ts` nối bài với sản phẩm qua danh sách nguyên liệu, và giữ các luật cứng áp dụng cả khi người quản trị hay AI chọn. Kết quả là danh sách sản phẩm và vị trí khối trong thân bài; `ArticlePage` chèn thẻ khi hiển thị, nên thân bài không chứa sản phẩm. Module nhận bài và sản phẩm qua cổng `ArticleSource`, `ProductSource`, nối trong `app.ts`.

## Kho ảnh

`PhotoService` chia bài thành các vị trí (ảnh đầu bài và tối đa 3 mục), nhờ AI đặt từ khoá, tìm qua `PhotoLibrary`, rồi gọi cổng `Drive`. Hiện thực `apps-script-drive.ts` gọi đoạn mã trong `drive-script.ts` mà chủ trang tự cài ở Google Apps Script. Đổi đoạn mã đó thì chủ trang phải tạo và triển khai lại. D1 chỉ giữ bản xem trước và nguồn ảnh; ảnh được chọn mới chép vào kho `media`. `ArticleWriter` gọi `searchForNewArticle` sau mỗi bài AI viết.

## Nội dung soạn thảo

Thân bài và mô tả sản phẩm là một chuỗi, ở một trong hai dạng: chữ đơn giản (bài gốc trong mã) hoặc JSON của trình soạn thảo. `toRichDoc` trong `shared/rich-text.ts` đưa cả hai về một dạng. Máy chủ kiểm tra bằng `rich-text-schema.ts` và bỏ mọi thứ ngoài danh sách cho phép. Trang hiện nội dung bằng `RichText.tsx`, không chèn HTML thô.

## Dữ liệu nhúng sẵn

`server/http/initial-data.ts` nhúng dữ liệu của trang vào HTML theo khoá trong `shared/queries.ts`, để giao diện hiện ngay mà không gọi API. Trang mới muốn nhanh như vậy thì thêm một dòng ở đó và dùng chung khoá.

## Thêm một module

1. Tạo `server/modules/<tên>/` với các lớp cần dùng và `index.ts`.
2. Thêm bảng bằng một tệp mới trong `migrations/`. Không sửa migration đã chạy.
3. Khai báo kiểu dữ liệu trong `shared/contracts.ts`.
4. Nối module vào `server/app.ts`.
5. Thêm giao diện trong `src/features/<tên>/` và đường dẫn trong `src/app/router.tsx`. Nếu là trang mới, thêm tiêu đề trong `server/http/seo.ts`, nếu không trang sẽ trả về mã 404.

Đổi sang cơ sở dữ liệu khác: viết một hiện thực mới của `Database` trong `server/platform/`.
