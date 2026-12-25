# Hướng dẫn cho AI sửa mã

- Đọc `docs/kien-truc.md` trước khi thêm tính năng. Giữ đúng ranh giới module và lớp.
- `server/` ngoài `platform/node` phải chạy được trên Cloudflare Workers: không dùng `fs`, `path`, `process` hay gói chỉ dành cho Node.
- `server.ts` phải nghe cổng 3000 cho Google AI Studio. Giữ nguyên các lệnh `dev`, `build`, `start`.
- Không sửa migration đã có. Tạo tệp mới với số tiếp theo. SQL phải chạy được trên cả D1 và SQLite.
- Trang đang ở chế độ giới thiệu (`SHOP_ENABLED = false`): không để giá xuất hiện trong trang, API công khai hay dữ liệu cho máy tìm kiếm.
- Nơi bán: chỉ dùng thông tin chủ trang cung cấp. Không tự thêm tên, địa chỉ hay số điện thoại.
- Video: chỉ thêm video nấu ăn hoặc kiến thức chung, không thêm video kể chuyện khỏi bệnh.
- Máy chủ luôn tự tính giá và tổng tiền. Không tin giá gửi từ trình duyệt.
- Không ghi mật khẩu, token hay thông tin khách hàng vào mã hoặc log.
- Giao diện viết cho màn hình 360px trước. Vùng chạm cao ít nhất 44px, chữ trong ô nhập ít nhất 16px.
- Chữ trên giao diện bằng tiếng Việt. Không thêm lời hứa chữa bệnh.
- Mô tả, tên và nhãn sản phẩm: chỉ nêu thành phần, xuất xứ, cách dùng, bảo quản và lưu ý an toàn. Không nêu công dụng với bệnh, không gợi ý sản phẩm thay thuốc. `tests/product-content.test.ts` kiểm tra luật này.
- Hai sản phẩm nhân hạt mơ sống bị ẩn vì có thể gây ngộ độc xyanua. Không bật lại.
- Bài viết: không gắn sản phẩm với bệnh, không dùng lời kể khỏi bệnh, tên hay hình ảnh bác sĩ và người bệnh. Mỗi bài có nguồn tham khảo và nhắc đi khám khi cần. Không khuyên ngừng thuốc.
- Hệ thống tự viết bài chỉ được lưu nháp. Không thêm đường nào tự đăng bài mà không có người duyệt. Nguồn chỉ lấy từ danh sách trong `web-source-reader.ts`.
- Không ghi email quản trị vào mã; `server/http/admin-auth.ts` chỉ giữ mã SHA-256.
- Hình minh hoạ bài viết là tranh tự vẽ trong `scripts/illustrations/`. Bài mới trong mã cần một cảnh trùng slug.
- Chạy `npm run check` trước khi kết thúc.
