# Phục Hồi Sinh Lực

Cửa hàng phuchoisinhluc.vn bản mới: trang bán hàng ưu tiên điện thoại, đặt hàng, và trang quản trị tại `/quan-tri`.

React + Vite (giao diện), Hono (API), D1/SQLite (dữ liệu), Cloudflare Workers (triển khai). Cùng một mã backend chạy được ở hai nơi:

| Nơi chạy | Điểm vào | Dữ liệu |
| --- | --- | --- |
| Google AI Studio, máy cá nhân | `server.ts` (Node, cổng 3000) | SQLite trong `.data/` |
| Cloudflare Workers | `server/platform/cloudflare/worker.ts` | D1 |

## Chạy trên máy

Cần Node.js 22.19 trở lên.

```bash
npm install
npm run dev
```

Mở http://localhost:3000. Dữ liệu và 44 sản phẩm được tạo tự động ở lần chạy đầu. Để vào `/quan-tri`, đặt biến môi trường `ADMIN_TOKEN` (ít nhất 16 ký tự) trước khi chạy.

`npm run check` kiểm tra kiểu, chạy test và build.

## Dùng với Google AI Studio

1. Trong AI Studio, mở chế độ Build, bấm dấu `+` và chọn **Import from GitHub**, rồi chọn repo này.
2. Thêm `ADMIN_TOKEN` trong phần Secrets.
3. Sửa bằng prompt, rồi đồng bộ lại GitHub ở tab GitHub trong Settings.

Dữ liệu trong AI Studio chỉ để thử và có thể mất khi môi trường khởi động lại. Đơn hàng thật nằm ở D1 của Cloudflare. Không dùng nút deploy sang Cloud Run cho cửa hàng thật, vì dữ liệu SQLite ở đó không được giữ lại.

## Triển khai lên Cloudflare

Cloudflare tự build và deploy mỗi khi `main` có code mới (Workers Builds). Làm một lần trong Cloudflare:

1. Trong **Workers & Pages**, tạo Worker tên `phuchoisinhluc-duocthaouc-com` từ repo này. Tên phải trùng `name` trong `wrangler.jsonc`.
2. Trong **Settings > Build** của Worker, đặt Build command là `npm run build` và Deploy command là `npm run deploy`.
3. Thêm quyền **Account > D1 > Edit** cho API token mà bản build đang dùng. Token mặc định không có quyền này.
4. Chạy lại bản build. Lệnh `npm run deploy` tự tạo cơ sở dữ liệu `phuchoisinhluc`, chạy các migration mới rồi mới deploy.
5. Trong **Settings > Variables and Secrets**, thêm `ADMIN_TOKEN` loại **Secret** (ít nhất 16 ký tự) để mở trang `/quan-tri`.

Nếu bản mới có lỗi, mở **Deployments** của Worker và chọn quay lại bản trước. Việc này không hoàn tác thay đổi cơ sở dữ liệu.

GitHub Actions chạy kiểm tra riêng và không chặn Cloudflare deploy. Nên sửa trên nhánh, đợi kiểm tra đạt rồi mới gộp vào `main`.

Thử bản Cloudflare ngay trên máy: chép `.dev.vars.example` thành `.dev.vars`, rồi chạy `npm run cf:dev`.

## Sửa ở đâu

- Hotline, link, tiêu đề, ảnh đầu trang chủ: `shared/site.ts`
- Bài viết: `server/modules/articles/infrastructure/content/`, mỗi bài một tệp. Bài mới cần thêm vào `index.ts` cùng thư mục
- Màu và phông chữ: phần `@theme` trong `src/index.css`
- Giá, ẩn/hiện, sản phẩm nổi bật (xếp lên đầu): trang `/quan-tri`
- Danh mục và sản phẩm mới: thêm tệp SQL mới trong `migrations/`
- Lấy sản phẩm từ trang WordPress cũ: `npm run import:products` tạo một migration mới. Sản phẩm đã có chỉ được cập nhật giá theo trang cũ, ghi đè giá đã sửa trong trang quản trị. Sản phẩm mới được nhập ở trạng thái ẩn; hãy viết lại mô tả theo `AGENTS.md` rồi mới bật bán.

Cấu trúc mã và cách thêm module: [docs/kien-truc.md](docs/kien-truc.md).
