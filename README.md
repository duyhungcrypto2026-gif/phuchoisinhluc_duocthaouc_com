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

Làm một lần:

1. Đăng nhập và tạo hai cơ sở dữ liệu:

   ```bash
   npx wrangler login
   npx wrangler d1 create phuchoisinhluc-staging
   npx wrangler d1 create phuchoisinhluc
   ```

2. Chép hai `database_id` vào mục `staging` và `production` trong `wrangler.jsonc`, rồi commit.
3. Trong Cloudflare, tạo API token từ mẫu **Edit Cloudflare Workers** và thêm quyền **D1: Edit**.
4. Trên GitHub, vào Settings > Secrets and variables > Actions. Thêm secret `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` và biến `CLOUDFLARE_READY` có giá trị `true`.
5. Chạy workflow **Pipeline** lần đầu, sau đó đặt mã quản trị cho từng môi trường:

   ```bash
   npx wrangler secret put ADMIN_TOKEN --env staging
   npx wrangler secret put ADMIN_TOKEN --env production
   ```

Từ đó về sau:

- Mỗi lần đẩy code lên `main`, GitHub kiểm tra rồi đưa lên **staging**.
- Để đưa lên **production**, vào Actions > Pipeline > Run workflow và chọn `production`.
- Nên bật **Required reviewers** cho môi trường `production` trong Settings > Environments.

Nếu bản mới có lỗi, chạy `npx wrangler rollback --env production`. Lệnh này không hoàn tác thay đổi cơ sở dữ liệu.

Thử bản Cloudflare ngay trên máy: chép `.dev.vars.example` thành `.dev.vars`, rồi chạy `npm run cf:dev`.

## Sửa ở đâu

- Hotline, link, tiêu đề, ảnh đầu trang chủ: `shared/site.ts`
- Bài viết: `server/modules/articles/infrastructure/content/`, mỗi bài một tệp. Bài mới cần thêm vào `index.ts` cùng thư mục
- Màu và phông chữ: phần `@theme` trong `src/index.css`
- Giá, ẩn/hiện, sản phẩm nổi bật (xếp lên đầu): trang `/quan-tri`
- Danh mục và sản phẩm mới: thêm tệp SQL mới trong `migrations/`
- Lấy sản phẩm từ trang WordPress cũ: `npm run import:products` tạo một migration mới. Sản phẩm đã có chỉ được cập nhật giá theo trang cũ, ghi đè giá đã sửa trong trang quản trị. Sản phẩm mới được nhập ở trạng thái ẩn; hãy viết lại mô tả theo `AGENTS.md` rồi mới bật bán.

Cấu trúc mã và cách thêm module: [docs/kien-truc.md](docs/kien-truc.md).
