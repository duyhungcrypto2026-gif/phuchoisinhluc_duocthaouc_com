# Phục Hồi Sinh Lực

Bản mới của phuchoisinhluc.vn: trang chia sẻ kiến thức và giới thiệu sản phẩm, ưu tiên điện thoại. Trang không hiện giá và không bán trực tiếp; nút Liên hệ mở danh sách nơi bán. Trang quản trị ở `/quan-tri`.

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

Dữ liệu trong AI Studio chỉ để thử và có thể mất khi môi trường khởi động lại. Dữ liệu thật nằm ở D1 của Cloudflare. Không dùng nút deploy sang Cloud Run cho trang thật, vì dữ liệu SQLite ở đó không được giữ lại.

## Triển khai lên Cloudflare

Cloudflare tự build và deploy mỗi khi `main` có code mới (Workers Builds). Làm một lần trong Cloudflare:

1. Trong **Workers & Pages**, tạo Worker tên `phuchoisinhluc-duocthaouc-com` từ repo này. Tên phải trùng `name` trong `wrangler.json`. Build command là `npm run build`, Deploy command giữ mặc định `npx wrangler deploy`.
2. Trong **Settings > Variables and Secrets**, thêm `ADMIN_TOKEN` loại **Secret** (ít nhất 16 ký tự) để mở trang `/quan-tri`.

Trước mỗi lần deploy, `scripts/cloudflare-prepare.mjs` tự tạo cơ sở dữ liệu `phuchoisinhluc` nếu chưa có và chạy các migration mới. Nếu bản build báo `Authentication error`, thêm quyền **Account > D1 > Edit** cho API token mà bản build đang dùng.

Nếu bản mới có lỗi, mở **Deployments** của Worker và chọn quay lại bản trước. Việc này không hoàn tác thay đổi cơ sở dữ liệu.

GitHub Actions chạy kiểm tra riêng và không chặn Cloudflare deploy. Nên sửa trên nhánh, đợi kiểm tra đạt rồi mới gộp vào `main`.

Thử bản Cloudflare ngay trên máy: chép `.dev.vars.example` thành `.dev.vars`, rồi chạy `npm run cf:dev`.

## Sửa ở đâu

- Nơi bán: tab **Nơi bán** trong `/quan-tri`. Danh sách ban đầu nằm trong `migrations/0006_stores.sql`, lấy từ trang liên hệ cũ
- Video: `shared/videos.ts`, ảnh bìa trong `public/images/videos/`
- Bật lại bán hàng trực tiếp (giá, giỏ hàng, đặt hàng, tra cứu đơn): đổi `SHOP_ENABLED` thành `true` trong `shared/site.ts`. Trước khi bật, điền `seller` và `policies` trong cùng tệp
- Hotline, link, tiêu đề, ảnh đầu trang chủ: `shared/site.ts`
- Bài viết: `server/modules/articles/infrastructure/content/`, mỗi bài một tệp. Bài mới cần thêm vào `index.ts` cùng thư mục
- Màu và phông chữ: phần `@theme` trong `src/index.css`
- Ẩn/hiện và sản phẩm nổi bật (xếp lên đầu): trang `/quan-tri`
- Danh mục và sản phẩm mới: thêm tệp SQL mới trong `migrations/`
- Lấy sản phẩm từ trang WordPress cũ: `npm run import:products` tạo một migration mới. Sản phẩm đã có chỉ được cập nhật giá theo trang cũ, ghi đè giá đã sửa trong trang quản trị. Sản phẩm mới được nhập ở trạng thái ẩn; hãy viết lại mô tả theo `AGENTS.md` rồi mới bật bán.

Cấu trúc mã và cách thêm module: [docs/kien-truc.md](docs/kien-truc.md).
