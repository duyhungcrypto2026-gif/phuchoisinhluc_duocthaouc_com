CREATE TABLE stores (
  id TEXT PRIMARY KEY,
  area TEXT NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  phones TEXT NOT NULL DEFAULT '[]',
  website TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1
);

-- Nguồn: https://phuchoisinhluc.vn/contact-us-3/, đọc ngày 24/12/2026.
-- Ba số di động 11 chữ số trên trang cũ (0129, 0169, 0126) đã đổi sang đầu số 10 chữ số tương ứng (082, 039, 076).
INSERT INTO stores (id, area, name, address, phones, website, note, position, is_active) VALUES
  ('phuc-hoi-sinh-luc', 'Mua trên mạng', 'Phục Hồi Sinh Lực', '', '["0935915291"]', 'https://shopee.vn/phuchoisinhluc', 'Hotline bán hàng, dùng cả Zalo.', 1, 1),
  ('am-thuc-lanh', 'Mua trên mạng', 'Ẩm Thực Lành', '', '["0941007575"]', 'http://www.amthuclanh.com', '', 2, 0),
  ('dieu-tam', 'Hà Nội', 'Cửa hàng Diệu Tâm (cô Huyền)', '51A ngõ 282 Lạc Long Quân, Tây Hồ, Hà Nội', '["0944146155","0976572559"]', '', '', 3, 1),
  ('co-tram', 'Hà Nội', 'Cửa hàng cô Trâm', '103 ngõ Thái Thịnh 1, ngách 2, Đống Đa, Hà Nội', '["02438534225"]', '', '', 4, 1),
  ('huong-giang', 'Hà Nội', 'Cửa hàng Hương Giang', 'Xóm Lẽ, Hạ Mỗ, Đan Phượng, Hà Nội', '["0985099483"]', '', '', 5, 1),
  ('co-hoa', 'Thái Nguyên', 'Cửa hàng cô Hoa', '81/1 phường Hương Sơn, TP. Thái Nguyên', '["0826161125"]', '', '', 6, 1),
  ('co-hang', 'Hải Phòng', 'Cửa hàng cô Hằng', '598 Đông Hải, quận Hải An, Hải Phòng', '["0914839693"]', '', '', 7, 1),
  ('co-phuong', 'Nghệ An', 'Cửa hàng cô Phương', '10 hẻm 12, ngõ 5 Trần Nguyên Hãn, TP. Vinh, Nghệ An', '["0394330668"]', '', '', 8, 1),
  ('phuong-lan', 'TP. Hồ Chí Minh', 'Cửa hàng Phương Lan', '198/58 Đoàn Văn Bơ, phường 9, quận 4, TP. Hồ Chí Minh', '["02838267619"]', '', '', 9, 1),
  ('chi-trang', 'TP. Hồ Chí Minh', 'Cửa hàng chị Trang', '604 Lũy Bán Bích, phường Tân Thành, quận Tân Phú, TP. Hồ Chí Minh', '["0918040338"]', '', '', 10, 1),
  ('chan-nguyen', 'TP. Hồ Chí Minh', 'Cửa hàng Chân Nguyên', '96H Võ Thị Sáu, phường Tân Định, quận 1, TP. Hồ Chí Minh', '["02838251659"]', '', '', 11, 1),
  ('co-van', 'TP. Hồ Chí Minh', 'Cửa hàng cô Vân', '95 Lê Quốc Hưng, phường 12, quận 4, TP. Hồ Chí Minh', '["0908413342"]', '', '', 12, 1),
  ('co-thao-dau', 'Cần Thơ', 'Cửa hàng cô Thảo Đậu', '86A Đề Thám, phường An Cư, quận Ninh Kiều, Cần Thơ', '["02923821143"]', '', '', 13, 1),
  ('duong-thuy-kieu', 'Cần Thơ', 'Cô Dương Thúy Kiều', '45 Hai Bà Trưng, Cần Thơ', '["0939787709"]', '', '', 14, 1),
  ('co-hong', 'Cần Thơ', 'Cửa hàng cô Hồng', '133F Trần Hưng Đạo, quận Ninh Kiều, Cần Thơ', '["0987559512","0764516713"]', '', '', 15, 1),
  ('le-ngoc-han', 'Cần Thơ', 'Cô Lê Ngọc Hân', '', '["0986000966"]', '', '', 16, 1),
  ('thuy-huong', 'An Giang', 'Cửa hàng Thực dưỡng Thùy Hương', '110-112 chung cư Bắc Hà Hoàng Hổ (dưới cầu Tôn Đức Thắng), khóm Tây Khánh 2, phường Mỹ Hòa, TP. Long Xuyên, An Giang', '["0918398585"]', '', '', 17, 1);
