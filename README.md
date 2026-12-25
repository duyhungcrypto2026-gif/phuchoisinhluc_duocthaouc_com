# Phục Hồi Sinh Lực

Bản mới của phuchoisinhluc.vn: trang chia sẻ kiến thức và giới thiệu sản phẩm, ưu tiên điện thoại. Trang không hiện giá và không bán trực tiếp; nút Liên hệ mở danh sách nơi bán. Trang quản trị ở `/admin`.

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

Mở http://localhost:3000. Dữ liệu và 44 sản phẩm được tạo tự động ở lần chạy đầu. Để vào `/admin`, đặt biến môi trường `ADMIN_TOKEN` (ít nhất 16 ký tự) trước khi chạy.

`npm run check` kiểm tra kiểu, chạy test và build.

## Dùng với Google AI Studio

1. Trong AI Studio, mở chế độ Build, bấm dấu `+` và chọn **Import from GitHub**, rồi chọn repo này.
2. Thêm `ADMIN_TOKEN` trong phần Secrets.
3. Sửa bằng prompt, rồi đồng bộ lại GitHub ở tab GitHub trong Settings.

Dữ liệu trong AI Studio chỉ để thử và có thể mất khi môi trường khởi động lại. Dữ liệu thật nằm ở D1 của Cloudflare. Không dùng nút deploy sang Cloud Run cho trang thật, vì dữ liệu SQLite ở đó không được giữ lại.

## Triển khai lên Cloudflare

Cloudflare tự build và deploy mỗi khi `main` có code mới (Workers Builds). Làm một lần trong Cloudflare:

1. Trong **Workers & Pages**, tạo Worker tên `phuchoisinhluc-duocthaouc-com` từ repo này. Tên phải trùng `name` trong `wrangler.json`. Build command là `npm run build`, Deploy command giữ mặc định `npx wrangler deploy`.
2. Trong **Settings > Variables and Secrets**, thêm `ADMIN_TOKEN` loại **Secret** (ít nhất 16 ký tự) để mở trang `/admin`.

Trước mỗi lần deploy, `scripts/cloudflare-prepare.mjs` tự tạo cơ sở dữ liệu `phuchoisinhluc` nếu chưa có và chạy các migration mới. Nếu bản build báo `Authentication error`, thêm quyền **Account > D1 > Edit** cho API token mà bản build đang dùng.

Nếu bản mới có lỗi, mở **Deployments** của Worker và chọn quay lại bản trước. Việc này không hoàn tác thay đổi cơ sở dữ liệu.

GitHub Actions chạy kiểm tra riêng và không chặn Cloudflare deploy. Nên sửa trên nhánh, đợi kiểm tra đạt rồi mới gộp vào `main`.

Thử bản Cloudflare ngay trên máy: chép `.dev.vars.example` thành `.dev.vars`, rồi chạy `npm run cf:dev`.

## Đăng nhập quản trị

Mở `/admin`, nhập email quản trị và mật khẩu là giá trị `ADMIN_TOKEN`. Phiên đăng nhập giữ 7 ngày. Đổi `ADMIN_TOKEN` thì mọi phiên cũ hết hiệu lực.

Repo công khai nên email quản trị được lưu dưới dạng mã SHA-256 trong `server/http/admin-auth.ts`. Để đổi email, tạo mã mới từ email viết thường rồi thay `ADMIN_EMAIL_SHA256`:

```bash
printf '%s' 'email-moi@example.com' | sha256sum
```

## Quản lý sản phẩm

Tab **Sản phẩm** trong `/admin`: bấm **Thêm sản phẩm**, hoặc bấm vào một sản phẩm để sửa hay xoá. Xoá là vĩnh viễn; muốn tạm ngưng thì bỏ chọn **Hiện cho khách xem**.

- Ảnh: chọn nhiều ảnh từ máy, hoặc dán link ảnh trên mạng hay link chia sẻ Google Drive (chế độ *Bất kỳ ai có đường liên kết*). Trình duyệt thu nhỏ ảnh trước khi lưu. Ảnh nằm trong D1; ảnh không còn dùng được dọn sau một tuần.
- Đổi tên không đổi đường dẫn của sản phẩm, để link cũ không hỏng.

## Trình soạn thảo

Bài viết và mô tả sản phẩm dùng chung một trình soạn thảo: tiêu đề, cỡ chữ, màu, căn lề, danh sách, link, ảnh, bảng, biểu đồ, hoàn tác. Dán được từ Google Docs và Word, ảnh kèm theo được chép về trang. Màu và cỡ chữ ngoài bảng có sẵn sẽ bị bỏ để trang giữ một kiểu chữ thống nhất.

## Hệ thống tự viết bài

Tab **Tự viết bài** giữ hàng chờ chủ đề và cài đặt. Vào 6 giờ sáng thứ Hai và thứ Năm (`triggers` trong `wrangler.json`, tính theo giờ UTC), hệ thống lấy chủ đề, đọc nguồn y tế tin cậy, viết bài, tự kiểm tra, rồi thêm ảnh và biểu đồ. Hệ thống tạm nghỉ khi còn 6 bài AI chưa duyệt.

| Cài đặt | Giá trị | Mặc định |
| --- | --- | --- |
| Số bài mỗi lần chạy | 1 đến 3 | 1 |
| Ảnh tối đa mỗi bài, tính cả ảnh đầu bài | 0 đến 5 | 2 |
| Biểu đồ tối đa mỗi bài | 0 đến 3 | 1 |
| Kiểm duyệt | Duyệt tay, Tự động đăng | Duyệt tay |

**Tự động đăng** chỉ đăng bài đạt mọi kiểm tra trong `domain/content-rules.ts` và có mọi con số khớp với nguồn. Bài chưa đạt vẫn là bản nháp. Máy không bắt được mọi lỗi về ý, nên hãy đọc lại các bài đã đăng.

Đổi cách viết: `server/modules/articles/application/prompts.ts`. Danh sách nguồn: `web-source-reader.ts`.

## Kho ảnh miễn phí và Google Drive

Làm một lần trong tab **Kho ảnh** của `/admin`:

1. Lấy khoá miễn phí ở [Pexels](https://www.pexels.com/api/key/) và [Pixabay](https://pixabay.com/api/docs/), dán vào trang rồi bấm **Lưu khoá**. Cần ít nhất một khoá.
2. Dán link thư mục Google Drive, bấm **Tạo đoạn mã**, rồi làm theo 5 bước hiện trên trang để cài đoạn mã vào Google Apps Script. Dán link Ứng dụng web nhận được và bấm **Kiểm tra và lưu**.

Sau đó mở một bài, vào **Ảnh miễn phí cho bài này** và bấm **Tìm ảnh cho cả bài**. Mỗi vị trí có 3 ảnh. Mỗi ảnh có nút **Dùng ảnh gốc** và **Thiết kế lại bằng AI**; bản AI hiện cạnh ảnh gốc và chỉ vào bài khi được chọn. Bài mới do AI viết được tìm ảnh tự động khi đã nối Drive.

- Trong Drive, mỗi bài có một thư mục mang tên bài, bên trong là thư mục cho từng vị trí và tệp `nguon-anh.csv` ghi tác giả, link gốc, giấy phép.
- Thư mục Drive nên để riêng tư: giấy phép của hai kho ảnh không cho phát lại ảnh gốc.
- Đoạn mã giữ khoá bí mật, không chia sẻ. Bấm **Tạo đoạn mã** lần nữa sẽ đổi khoá, đoạn mã cũ hết tác dụng.

## Sản phẩm gợi ý trong bài

Bài thuộc chủ đề Ăn uống cân bằng, Nguyên liệu và Vào bếp tự hiện sản phẩm có cùng nguyên liệu, tối đa 3. Bài về bệnh, trẻ nhỏ hoặc thai kỳ không bao giờ hiện. Mở bài trong `/admin`, mục **Sản phẩm gợi ý trong bài** để tự chọn, nhờ AI chọn hoặc tắt. Tab **Bài viết** cho biết bài và sản phẩm nào được bấm **Xem nơi bán** trong 30 ngày.

## Cấu hình model AI

Mọi thứ làm trong tab **Model AI**, không cần sửa mã:

1. Mặc định là Workers AI của Cloudflare, không cần khoá. Mỗi ngày có 10.000 neuron miễn phí. Gói miễn phí hết lượt thì báo lỗi, không tính tiền; gói trả phí tính 0,011 USD cho mỗi 1.000 neuron vượt mức.
2. Muốn dùng nơi khác thì tạo khoá API, dán vào phần **Khoá API** và bấm **Lưu khoá**.
3. Chọn nhà cung cấp và model cho phần viết, phần vẽ và phần thiết kế lại ảnh, bấm **Chạy thử**, rồi **Lưu lựa chọn**.

| Nhà cung cấp | Viết | Vẽ | Nơi tạo khoá |
| --- | --- | --- | --- |
| Cloudflare Workers AI | Có | Có | Không cần khoá |
| Google Gemini | Có | Có | https://aistudio.google.com/apikey |
| OpenAI | Có | Có | https://platform.openai.com/api-keys |
| Anthropic Claude | Có | Không | https://platform.claude.com/settings/keys |

Khoá được mã hoá bằng `ADMIN_TOKEN` trước khi lưu vào D1, không bao giờ gửi lại trình duyệt. Đổi `ADMIN_TOKEN` thì phải nhập lại các khoá. Không ghi khoá vào mã, vì repo công khai.

Bản chạy trên máy hoặc AI Studio không có Workers AI, nhưng dùng được ba nhà cung cấp còn lại khi đã nhập khoá.

## Sửa ở đâu

- Nơi bán: tab **Nơi bán** trong `/admin`. Danh sách ban đầu nằm trong `migrations/0006_stores.sql`, lấy từ trang liên hệ cũ
- Video: `shared/videos.ts`, ảnh bìa trong `public/images/videos/`
- Bật lại bán hàng trực tiếp (giá, giỏ hàng, đặt hàng, tra cứu đơn): đổi `SHOP_ENABLED` thành `true` trong `shared/site.ts`. Trước khi bật, điền `seller` và `policies` trong cùng tệp, và nhập giá cho các sản phẩm thêm sau này vì giá của chúng đang là 0
- Hotline, link, tiêu đề, ảnh đầu trang chủ: `shared/site.ts`
- Bài viết: tab **Bài viết** trong `/admin`. Bài gốc nằm trong `server/modules/articles/infrastructure/content/`; bản sửa trong trang quản trị được dùng thay bài gốc cho tới khi bấm **Trở về bài gốc**
- Hình minh hoạ bài viết: vẽ bằng mã trong `scripts/illustrations/scenes.mjs`, tạo lại bằng `render.mjs` cùng thư mục
- Màu và phông chữ: phần `@theme` trong `src/index.css`
- Sản phẩm: tab **Sản phẩm** trong `/admin`
- Danh mục và nhãn mới: thêm tệp SQL mới trong `migrations/`
- Lấy sản phẩm từ trang WordPress cũ: `npm run import:products` tạo một migration mới. Sản phẩm đã có chỉ được cập nhật giá theo trang cũ, ghi đè giá đã sửa trong trang quản trị. Sản phẩm mới được nhập ở trạng thái ẩn; hãy viết lại mô tả theo `AGENTS.md` rồi mới bật bán.

Cấu trúc mã và cách thêm module: [docs/kien-truc.md](docs/kien-truc.md).
