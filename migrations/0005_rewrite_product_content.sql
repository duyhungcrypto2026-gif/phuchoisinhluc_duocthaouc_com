-- Viết lại mô tả sản phẩm: chỉ nêu thành phần, cách dùng và lưu ý, không nêu công dụng với bệnh.
-- Nhãn theo bệnh được thay bằng nhãn theo cách dùng và xuất xứ.
DELETE FROM product_tags;
DELETE FROM tags;
INSERT INTO tags (slug, name, position) VALUES
  ('an-lien', 'Ăn liền, pha liền', 0),
  ('tra-tui-loc', 'Trà túi lọc', 1),
  ('nhat-ban', 'Hàng Nhật Bản', 2),
  ('dai-loan', 'Hàng Đài Loan', 3),
  ('uc', 'Hàng Úc', 4),
  ('han-quoc', 'Hàng Hàn Quốc', 5),
  ('viet-nam', 'Hàng Việt Nam', 6);
UPDATE products SET name = 'Yến Đảo Thiên Nhiên Nha Trang 100g', summary = 'Tổ yến đảo Nha Trang, hộp 100 g, dùng để chưng hoặc nấu chè.', description = 'Thành phần: 99,5% yến, 0,5% đường phèn.

Quy cách: 100 g.

Người bán cam kết hoàn tiền gấp 10 lần nếu sản phẩm không đúng là yến tự nhiên.

Cách chưng:

- Ngâm tổ yến trong nước sạch khoảng 10 phút.
- Cho yến vào thố với gừng thái lát, lá dứa, đường phèn và 120 ml nước.
- Chưng cách thủy khoảng 30 phút.

Người từng dị ứng với yến không nên dùng.', search_text = 'yen dao thien nhien nha trang 100g yen sao chinh hang' WHERE slug = 'yen-nguyen-chat-cam-ket-100-yen-sach-yen-dao-nha-trang';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('yen-nguyen-chat-cam-ket-100-yen-sach-yen-dao-nha-trang', 'viet-nam');
UPDATE products SET summary = 'Bột đậu hạt pha uống với nước nóng, có vị thảo mộc và cỏ ngọt.', description = 'Thành phần: đậu xanh, đậu đỏ, đậu trắng, đậu đen, đậu Hà Lan, đậu gà, đậu ván, mầm yến mạch, hạt sen, mè đen, đẳng sâm, bạch truật, hoàng kỳ, cỏ ngọt.

Cách pha: khuấy 2 thìa bột với 150 ml nước nóng khoảng 90°C. Có thể thêm bột nếu thích đặc hơn.

Bảo quản: nơi thoáng mát, đậy kín sau khi mở.

Sản phẩm có đậu và mè. Người dị ứng với các loại này không nên dùng. Người mang thai hoặc đang dùng thuốc nên hỏi bác sĩ trước vì có thành phần thảo mộc.', search_text = 'bot dinh duong dau hat thao duoc sua, bot va hat', images = '["/images/products/bot-dinh-duong-dau-hat-thao-duoc-1.webp"]' WHERE slug = 'bot-dinh-duong-dau-hat-thao-duoc';
UPDATE products SET summary = 'Đậu nành lên men kiểu Nhật, vị mặn ngọt, ăn liền với cơm, cháo hoặc bánh mì.', description = 'Khối lượng: 310 g.

Cách dùng:

- Trộn khoảng 5 g vào cơm hoặc cháo.
- Phết lên bánh mì nguyên cám.
- Không dùng để nấu súp miso. Muốn nấu súp, hãy chọn Mugi Miso hoặc Hatcho Miso.

Sản phẩm có đậu nành và muối. Người dị ứng đậu nành không nên dùng. Người đang uống thuốc chống đông máu nên hỏi bác sĩ trước khi ăn món đậu nành lên men.', search_text = 'natto miso nhat ( hu 310gr ) gia vi truyen thong nhat' WHERE slug = 'natto-miso-nhat-hu-310gr';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('natto-miso-nhat-hu-310gr', 'nhat-ban');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('natto-miso-nhat-hu-310gr', 'an-lien');
UPDATE products SET summary = 'Sữa dê nguyên kem dạng bột, hộp 400 g, vị nhẹ, pha với nước ấm.', description = 'Thành phần: 100% bột sữa dê.

Đối tượng: người lớn và trẻ em trên 3 tuổi.

Cách pha: cho nửa cốc nước ấm vào ly, thêm 1/3 cup (35 g) bột, khuấy tan rồi thêm nước cho đủ một cốc.

Bảo quản: nơi khô mát dưới 30°C, đậy kín, dùng hết trong 1 tháng sau khi mở.

Xuất xứ: Úc. Hạn dùng: 2 năm kể từ ngày sản xuất.

Sữa dê vẫn có lactose và đạm sữa. Người dị ứng sữa bò có thể dị ứng cả sữa dê, hãy hỏi bác sĩ trước khi dùng. Sản phẩm không thay thế sữa mẹ.', search_text = 'bot sua de uc maxigenes – 400g sua, bot va hat' WHERE slug = 'bot-sua-de-uc-maxigenes-400g';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bot-sua-de-uc-maxigenes-400g', 'uc');
UPDATE products SET summary = 'Trà lá già, vị dịu, ít chát. Gói 100 g.', description = 'Trà bancha làm từ lá trà già thay vì búp non, nên vị dịu và thường ít caffeine hơn trà xanh búp non.

Cách pha: hãm với nước nóng vài phút hoặc đun nhỏ lửa nếu thích đậm. Có thể uống không, pha với gừng, hoặc nấu cùng bột sắn dây.

Trà vẫn có caffeine. Người nhạy cảm với caffeine nên uống ít vào buổi tối.

Khối lượng: 100 g.', search_text = 'tra bancha – tra gia lau nam tra duong sinh' WHERE slug = 'tra-bancha-tra-gia-lau-nam';
UPDATE products SET summary = 'Canh rau củ dạng bột hòa tan, bán lẻ từng gói.', description = 'Thành phần: củ cải trắng, cà rốt, lá củ cải, ngưu bàng, nấm đông cô.

Cách pha: hòa 1 gói với 80 đến 300 ml nước sôi tùy khẩu vị, uống ấm.

Quy cách: gói lẻ, tách từ hộp 60 gói.

Xuất xứ: Đài Loan.

Người bệnh thận hoặc phải hạn chế kali nên hỏi bác sĩ trước khi uống nước rau củ thường xuyên.', search_text = 'canh duong sinh hoa tan (goi le) tra duong sinh' WHERE slug = 'canh-duong-sinh-hoa-tan-goi-le';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('canh-duong-sinh-hoa-tan-goi-le', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('canh-duong-sinh-hoa-tan-goi-le', 'an-lien');
UPDATE products SET summary = 'Thức uống mơ hun khói chua ngọt, pha nóng hoặc uống đá. Hộp 10 gói.', description = 'Thành phần: mơ hun khói, gừng, đường nâu, bột bắp.

Cách dùng:

- Uống nóng: khuấy 1 gói với 150 ml nước nóng.
- Uống đá: khuấy với 50 ml nước nóng rồi thêm 100 g đá.

Xuất xứ: Đài Loan. Thương hiệu: King Kung.

Nhà sản xuất công bố đạt chứng nhận HACCP, ISO 22000 và Halal.', search_text = 'tra mo hun khoi – hop 10 goi sua, bot va hat' WHERE slug = 'tra-mo-hun-khoi-hop-10-goi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tra-mo-hun-khoi-hop-10-goi', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tra-mo-hun-khoi-hop-10-goi', 'an-lien');
UPDATE products SET summary = 'Cháo chay gạo lứt và rau củ, chỉ cần thêm nước sôi. Hộp 8 gói.', description = 'Mỗi gói khoảng 120 kcal.

Thành phần: gạo, bắp cải, gạo lứt, bột ngưu bàng, khoai lang, nấm, tàu hủ ky khô, cà rốt, bột tảo bẹ, yến mạch, mộc nhĩ, ý dĩ, nấm đùi gà, muối, tiêu.

Cách dùng: thêm 150 ml nước sôi, khuấy đều, chờ 5 phút rồi khuấy lại.

Xuất xứ: Đài Loan. Thương hiệu: King Kung.

Nhà sản xuất công bố đạt chứng nhận HACCP, ISO 22000 và Halal.', search_text = 'chao rau cu an lien dai loan – hop 8 goi sua, bot va hat' WHERE slug = 'chao-rau-cu-an-lien-dai-loan-hop-8-goi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('chao-rau-cu-an-lien-dai-loan-hop-8-goi', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('chao-rau-cu-an-lien-dai-loan-hop-8-goi', 'an-lien');
UPDATE products SET summary = 'Bột hạnh nhân và củ sen hòa tan, uống nóng hoặc lạnh. Hộp 10 gói.', description = 'Thành phần: bột hạnh nhân, bột củ sen, bột sữa, đường, bột bắp, nấm trắng, ngưu bàng.

Cách dùng:

- Uống nóng: khuấy 1 gói với 150 ml nước sôi.
- Uống đá: khuấy với 50 ml nước sôi rồi thêm 100 g đá.

Sản phẩm có hạnh nhân và sữa. Người dị ứng với các thành phần này không nên dùng.

Xuất xứ: Đài Loan. Thương hiệu: King Kung.

Nhà sản xuất công bố đạt chứng nhận HACCP, ISO 22000 và Halal.', search_text = 'sua hanh nhan cu sen dai loan – hop 10 goi sua, bot va hat' WHERE slug = 'sua-hanh-nhan-cu-sen-dai-loan-hop-10-goi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('sua-hanh-nhan-cu-sen-dai-loan-hop-10-goi', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('sua-hanh-nhan-cu-sen-dai-loan-hop-10-goi', 'an-lien');
UPDATE products SET summary = 'Súp miso đỏ với rong biển, đậu phụ và nấm kim châm. Hộp 10 gói.', description = 'Thành phần: bột miso (đậu nành, gạo, maltodextrin, muối), rong biển wakame, cải thảo, bắp cải, đậu phụ, nấm kim châm, bột nêm tảo bẹ, đường nâu.

Cách dùng: thêm 150 ml nước nóng, khuấy và chờ 3 phút.

Sản phẩm có đậu nành và muối.

Xuất xứ: Đài Loan. Thương hiệu: King Kung.

Nhà sản xuất công bố đạt chứng nhận HACCP, ISO 22000 và Halal.', search_text = 'sup miso an lien dai loan – hop 10 goi sua, bot va hat' WHERE slug = 'sup-miso-an-lien-dai-loan-hop-10-goi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('sup-miso-an-lien-dai-loan-hop-10-goi', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('sup-miso-an-lien-dai-loan-hop-10-goi', 'an-lien');
UPDATE products SET name = 'Cháo Rau Củ Genki Đài Loan – Hộp 8 gói', summary = 'Cháo gạo và rau củ với hương thảo mộc kiểu Đài Loan. Hộp 8 gói.', description = 'Thành phần: gạo, táo đỏ, bắp cải, gạo lứt, ý dĩ, bột thảo mộc (đương quy, xuyên khung, bạch thược, địa hoàng, quế chi), cà rốt, nấm đùi gà, kỷ tử, rau bina, nấm kim châm, muối, bột tảo bẹ.

Cách dùng: thêm 150 ml nước sôi, khuấy đều, chờ 5 phút rồi khuấy lại.

Người mang thai hoặc đang dùng thuốc nên hỏi bác sĩ trước vì có thành phần thảo mộc.

Xuất xứ: Đài Loan. Thương hiệu: King Kung.

Nhà sản xuất công bố đạt chứng nhận HACCP, ISO 22000 và Halal.', search_text = 'chao rau cu genki dai loan – hop 8 goi sua, bot va hat' WHERE slug = 'chao-rau-cu-genki-dai-loan-hop-8-goi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('chao-rau-cu-genki-dai-loan-hop-8-goi', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('chao-rau-cu-genki-dai-loan-hop-8-goi', 'an-lien');
UPDATE products SET summary = 'Cháo gạo lứt với khoai môn dẻo và nấm. Hộp 8 gói.', description = 'Thành phần: gạo, khoai môn, bắp cải, gạo lứt, nấm đùi gà, đậu que, nấm khác, cần tây, muối, tiêu, bột tảo bẹ.

Cách dùng: thêm 150 ml nước sôi, khuấy đều, chờ 5 phút rồi khuấy lại.

Xuất xứ: Đài Loan. Thương hiệu: King Kung.

Nhà sản xuất công bố đạt chứng nhận HACCP, ISO 22000 và Halal.', search_text = 'chao nam khoai mon dai loan – hop 8 goi sua, bot va hat' WHERE slug = 'chao-nam-khoai-mon-dai-loan-hop-8-goi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('chao-nam-khoai-mon-dai-loan-hop-8-goi', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('chao-nam-khoai-mon-dai-loan-hop-8-goi', 'an-lien');
UPDATE products SET summary = 'Bột mè đen và ngũ cốc, pha nước nóng là dùng được. Hộp 10 gói.', description = 'Thành phần: mè đen, bột ngũ cốc (gạo lứt, lúa mạch, lúa mì, yến mạch, kiều mạch, kê, gạo nếp cẩm, hạt sen, khiếm thực, ý dĩ), gạo, hạt điều, óc chó, hạt bí, hạt dưa, bột sữa, đường nâu, guar gum, vitamin E.

Cách dùng: khuấy 1 gói với 180 ml nước nóng. Thêm bớt nước tùy thích.

Sản phẩm có mè, lúa mì, sữa và các loại hạt. Người dị ứng với các thành phần này không nên dùng.

Xuất xứ: Đài Loan. Thương hiệu: King Kung.

Nhà sản xuất công bố đạt chứng nhận HACCP, ISO 22000 và Halal.', search_text = 'bot ngu coc me den dai loan – hop 10 goi sua, bot va hat' WHERE slug = 'bot-ngu-coc-me-den-dai-loan-hop-10-goi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bot-ngu-coc-me-den-dai-loan-hop-10-goi', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bot-ngu-coc-me-den-dai-loan-hop-10-goi', 'an-lien');
UPDATE products SET summary = 'Táo đỏ sấy khô, vị ngọt tự nhiên. Hũ 350 g.', description = 'Cách dùng:

- Ăn trực tiếp như trái cây sấy.
- Hãm trà cùng gừng, hoa cúc hoặc kỷ tử.
- Hầm canh, nấu chè hoặc chưng yến.

Táo đỏ sấy có nhiều đường tự nhiên. Người phải kiểm soát lượng đường nên tính vào khẩu phần.

Khối lượng: 350 g. Đậy kín, để nơi khô mát.', search_text = 'tao do tan cuong 350gr sua, bot va hat' WHERE slug = 'tao-do-tan-cuong-350gr';
UPDATE products SET summary = 'Đậu đỏ hạt nhỏ, dùng nấu cơm, nấu chè hoặc hầm. Gói 1 kg.', description = 'Xích tiểu đậu là đậu đỏ hạt nhỏ, vỏ đỏ sẫm. Người bán cho biết đậu không biến đổi gen và không dùng chất bảo quản khi đóng gói.

Cách dùng:

- Ngâm từ 6 đến 8 giờ, bỏ nước ngâm rồi nấu cho mềm.
- Nấu cùng gạo lứt, hầm với bí đỏ hoặc nấu chè.

Khối lượng: 1 kg. Để nơi khô thoáng, đậy kín.', search_text = 'xich tieu dau 1kg sua, bot va hat' WHERE slug = 'xich-tieu-dau-1kg';
UPDATE products SET summary = 'Trà túi lọc từ cỏ mực và đậu đen. Hộp 20 túi.', description = 'Thành phần: 60% đậu đen, 40% cỏ mực.

Cách pha: ngâm 1 túi trong 150 đến 200 ml nước sôi từ 7 đến 10 phút. Uống nóng hoặc thêm đá.

Nhà sản xuất công bố đạt ISO 22000:2018, không dùng phụ gia và chất bảo quản.

Người mang thai hoặc đang dùng thuốc nên hỏi bác sĩ trước khi uống thường xuyên.', search_text = 'tra co muc dau den sua, bot va hat', images = '["/images/products/tra-co-muc-dau-den-1.webp"]' WHERE slug = 'tra-co-muc-dau-den';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tra-co-muc-dau-den', 'viet-nam');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tra-co-muc-dau-den', 'tra-tui-loc');
UPDATE products SET summary = 'Bột mịn từ rau diếp cá, chia gói 3 g tiện pha.', description = 'Thành phần: 100% rau diếp cá.

Cách dùng: khuấy 1 gói 3 g với 60 đến 85 ml nước ấm. Có thể thêm chút đường, hoặc cho vào súp, cháo, sinh tố.

Nhà sản xuất công bố đạt ISO 22000:2018, không dùng phụ gia và chất bảo quản.

Xuất xứ: Việt Nam. Hạn dùng: 18 tháng kể từ ngày sản xuất, xem trên bao bì.', search_text = 'bot diep ca nguyen chat sua, bot va hat' WHERE slug = 'bot-diep-ca-nguyen-chat';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bot-diep-ca-nguyen-chat', 'viet-nam');
UPDATE products SET summary = 'Bột mịn từ rau má, chia gói 3 g tiện pha.', description = 'Thành phần: 100% rau má.

Cách dùng: khuấy 1 gói 3 g với 60 đến 85 ml nước ấm. Có thể thêm chút đường, nước cốt dừa, hoặc cho vào súp, cháo.

Nhà sản xuất công bố đạt ISO 22000:2018, không dùng phụ gia và chất bảo quản.

Xuất xứ: Việt Nam. Hạn dùng: 18 tháng kể từ ngày sản xuất, xem trên bao bì.', search_text = 'bot rau ma nguyen chat sua, bot va hat', images = '["/images/products/bot-rau-ma-nguyen-chat-1.webp","/images/products/bot-rau-ma-nguyen-chat-2.webp","/images/products/bot-rau-ma-nguyen-chat-3.webp"]' WHERE slug = 'bot-rau-ma-nguyen-chat';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bot-rau-ma-nguyen-chat', 'viet-nam');
UPDATE products SET summary = 'Canh rau củ dạng túi lọc, hãm hoặc nấu nhỏ lửa. Hộp 90 túi.', description = 'Thành phần: củ cải trắng, cà rốt, lá củ cải, ngưu bàng, nấm đông cô.

Cách dùng:

- Hãm 1 đến 2 túi với nước sôi trong bình giữ nhiệt từ 20 đến 30 phút, hoặc nấu nhỏ lửa.
- Phần rau củ trong túi có thể cho vào súp hoặc ăn với cơm.

Xuất xứ: Đài Loan. Nhà sản xuất công bố đạt HACCP, ISO 22000 và SGS.

Người bệnh thận hoặc phải hạn chế kali nên hỏi bác sĩ trước khi uống nước rau củ thường xuyên.', search_text = 'canh duong sinh dai loan – tui loc tra duong sinh' WHERE slug = 'canh-duong-sinh-dai-loan-tui-loc';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('canh-duong-sinh-dai-loan-tui-loc', 'dai-loan');
UPDATE products SET summary = 'Bánh nướng giòn từ ngũ cốc nguyên cám và các loại hạt. Gói 100 g.', description = 'Thành phần: ngũ cốc nguyên cám, hạnh nhân, óc chó, mè đen, mật ong.

Cách dùng: ăn liền vào bữa sáng hoặc bữa phụ, chấm sữa, uống cùng trà hoặc phết miso.

Sản phẩm có các loại hạt, mè và ngũ cốc. Người dị ứng với các thành phần này không nên dùng. Bánh có mật ong, không dùng cho trẻ dưới 1 tuổi.

Khối lượng: 100 g.', search_text = 'banh ngu coc nguyen cam biscotti sua, bot va hat' WHERE slug = 'banh-ngu-coc-nguyen-cam-biscotti';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('banh-ngu-coc-nguyen-cam-biscotti', 'an-lien');
UPDATE products SET summary = 'Bún gạo lứt đỏ
Loại sợi: Sợi bún, Sợi phở. Ghi lựa chọn vào phần ghi chú khi đặt hàng.', description = 'Thành phần: gạo lứt huyết rồng.

Cách nấu:

- Ngâm bún trong nước vài phút cho mềm.
- Luộc trong nước sôi với chút muối và dầu ăn cho tới khi vừa chín.
- Vớt ra, xả nước sạch và để ráo.

Dùng làm bún trộn, bún nước hoặc xào với rau củ.

Khối lượng: 500 g. Hạn dùng: 18 tháng. Xuất xứ: Việt Nam.', search_text = 'bun – pho gao lut huyet rong 500gr sua, bot va hat' WHERE slug = 'bun-gao-lut-500gr';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bun-gao-lut-500gr', 'viet-nam');
UPDATE products SET summary = 'Mì sợi có 25% bột kiều mạch, ăn lạnh, xào hoặc nấu nước. Gói 1 kg.', description = 'Sợi mì làm từ bột mì, 25% bột kiều mạch và bột gạo đen.

Cách nấu:

- Đun lượng nước gấp 3 đến 5 lần lượng mì.
- Luộc từ 6 đến 7 phút.
- Vớt ra, xả nước lạnh 2 đến 3 lần rồi để ráo.

Dùng làm mì lạnh, mì trộn, mì xào hoặc mì nước.

Sản phẩm có lúa mì và kiều mạch. Người dị ứng với các thành phần này không nên dùng.

Xuất xứ: Hàn Quốc.', search_text = 'mi soba kieu mach han quoc 1kg gia vi truyen thong nhat' WHERE slug = 'mi-soba-kieu-mach-han-quoc-1kg';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('mi-soba-kieu-mach-han-quoc-1kg', 'han-quoc');
UPDATE products SET summary = '', description = 'Sản phẩm đang tạm ẩn khỏi cửa hàng vì lý do an toàn.

Nhân hạt mơ sống có amygdalin, khi ăn vào sẽ tạo ra xyanua gây ngộ độc. Cơ quan An toàn Thực phẩm châu Âu cho biết người lớn ăn hơn 3 nhân nhỏ một lần đã có thể vượt ngưỡng an toàn, trẻ nhỏ chỉ cần 1 nhân.', search_text = 'nhan hat mo raw 1kg sua, bot va hat' WHERE slug = 'nhan-hat-mo-raw-1kg';
UPDATE products SET summary = '', description = 'Sản phẩm đang tạm ẩn khỏi cửa hàng vì lý do an toàn.

Nhân hạt mơ sống có amygdalin, khi ăn vào sẽ tạo ra xyanua gây ngộ độc. Cơ quan An toàn Thực phẩm châu Âu cho biết người lớn ăn hơn 3 nhân nhỏ một lần đã có thể vượt ngưỡng an toàn, trẻ nhỏ chỉ cần 1 nhân.', search_text = 'nhan hat mo organic 500gr sua, bot va hat' WHERE slug = 'nhan-hat-mo-organic-500gr';
UPDATE products SET summary = 'Tinh bột sắn dây vùng Tây Bắc, dùng pha uống, nấu chè và làm sánh món ăn.', description = 'Thành phần: 100% bột sắn dây.

Cách dùng:

- **Khuấy chín:** hòa 1 đến 2 thìa bột với chút nước nguội, chế nước sôi hoặc đun nhỏ lửa, khuấy tới khi bột trong.
- **Nấu ăn:** làm sánh nước sốt, súp hoặc nấu chè.
- **Làm bánh:** dùng như tinh bột trong các món bánh kiểu Nhật.

Có thể thêm gừng, mơ muối hoặc vài giọt tương tamari.

Xuất xứ: Việt Nam. Để nơi khô ráo, đậy kín.', search_text = 'bot san day nguyen chat sua, bot va hat' WHERE slug = 'bot-san-day-nguyen-chat';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bot-san-day-nguyen-chat', 'viet-nam');
UPDATE products SET summary = 'Sữa dê nguyên kem dạng bột từ Úc và New Zealand, gói 1 kg.', description = 'Thành phần: 100% sữa dê, không pha sữa bò, không chất bảo quản và hương liệu.

Cách pha: khuấy 3 muỗng cà phê bột với 175 ml nước ấm.

Bảo quản: nơi khô mát, tránh nắng. Sau khi mở, đậy kín và để tủ lạnh.

Sữa dê vẫn có lactose và đạm sữa. Người dị ứng sữa bò có thể dị ứng cả sữa dê, hãy hỏi bác sĩ trước khi dùng. Sản phẩm không thay thế sữa mẹ hoặc sữa công thức cho trẻ nhỏ.', search_text = 'bot sua de uc caprilac – 1kg sua, bot va hat' WHERE slug = 'bot-sua-de-uc-1kg';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('bot-sua-de-uc-1kg', 'uc');
UPDATE products SET summary = 'Gạo lứt hữu cơ lên men với koji, vị ngọt tự nhiên, không cồn.', description = 'Amazake là món truyền thống của Nhật, làm từ gạo lên men với mốc koji. Tinh bột chuyển thành đường trong lúc ủ nên món này ngọt dù không thêm đường.

Cách dùng:

- Pha với lượng nước gấp đôi, đun nóng và thêm chút gừng.
- Uống lạnh vào mùa hè, hoặc pha với nước có ga.
- Ăn cùng trái cây như sữa chua, trộn sốt salad hoặc thay một phần đường khi làm bánh.

Thương hiệu: Muso, Nhật Bản. Để nơi tối, mát.

Món này có nhiều đường tự nhiên. Người phải kiểm soát lượng đường nên tính vào khẩu phần.', search_text = 'com ruou ngot nhat ban – organic amazake (khong con) gia vi truyen thong nhat' WHERE slug = 'com-ruou-ngot-nhat-ban-an-lien-organic-amazake';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('com-ruou-ngot-nhat-ban-an-lien-organic-amazake', 'nhat-ban');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('com-ruou-ngot-nhat-ban-an-lien-organic-amazake', 'an-lien');
UPDATE products SET summary = 'Canh rau củ dạng bột, thêm nước nóng là uống được. Hộp 60 gói.', description = 'Thành phần: củ cải trắng, cà rốt, lá củ cải, ngưu bàng, nấm đông cô.

Cách pha: hòa 1 gói với 80 đến 300 ml nước sôi tùy khẩu vị, uống ấm.

Xuất xứ: Đài Loan. Nhà sản xuất công bố đạt HACCP, ISO 22000 và SGS.

Muốn tự nấu từ rau củ tươi:

- 100 g cà rốt, 100 g củ cải trắng, 35 g lá củ cải, 100 g ngưu bàng và 20 g nấm đông cô khô.
- Rửa sạch, để nguyên vỏ, cắt nhỏ, đổ ngập nước và nấu nhỏ lửa khoảng một giờ.
- Phần chưa dùng cất tủ lạnh và uống trong hai ngày.

Người bệnh thận hoặc phải hạn chế kali nên hỏi bác sĩ trước khi uống nước rau củ thường xuyên.', search_text = 'canh duong sinh dai loan – bot hoa tan tra duong sinh' WHERE slug = 'canh-duong-sinh-dang-bot-hoa-tan';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('canh-duong-sinh-dang-bot-hoa-tan', 'dai-loan');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('canh-duong-sinh-dang-bot-hoa-tan', 'an-lien');
UPDATE products SET summary = 'Viên cô đặc từ mơ Nhật và bột khoai mài, vị chua, tiện mang theo.', description = 'Thành phần: tinh chất mơ vùng Wakayama và bột khoai mài Nhật (jinenjo) với lượng bằng nhau. Mơ được nấu cô đặc rồi trộn với bột và vo viên.

Cách dùng: theo hướng dẫn trên nhãn sản phẩm.

Thương hiệu: Muso, Nhật Bản.

Người mang thai, trẻ em hoặc người đang dùng thuốc nên hỏi bác sĩ trước.', search_text = 'vien plum ball nhat ban thao duoc thien nhien' WHERE slug = 'vien-plum-ball-nhat-ban';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('vien-plum-ball-nhat-ban', 'nhat-ban');
UPDATE products SET summary = 'Nước tương đậu nành hữu cơ, vị đậm, hậu ngọt. Chai 900 ml.', description = 'Tamari là loại nước tương Nhật gắn với quá trình làm miso, thường dùng ít hoặc không dùng lúa mì. Tương sánh và đậm vị hơn nước tương thông thường.

Cách dùng:

- Chấm sushi, đậu phụ, rau củ hấp hoặc luộc.
- Nêm súp, món kho, món xào.
- Pha sốt teriyaki hoặc nước trộn salad.

Tamari có nhiều muối, nên dùng ít và bớt muối ở món khác. Sản phẩm có đậu nành. Người cần tránh gluten hãy đọc kỹ thành phần trên nhãn.

Xuất xứ: Nhật Bản.', search_text = 'nuoc tuong organic tamari nhat ban 900ml gia vi truyen thong nhat' WHERE slug = 'nuoc-tuong-organic-tamari-nhat-ban-900ml';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('nuoc-tuong-organic-tamari-nhat-ban-900ml', 'nhat-ban');
UPDATE products SET summary = 'Nước tương Nhật vị đậm, dùng nêm, nấu hoặc chấm. Chai 500 ml.', description = 'Tamari là loại nước tương Nhật gắn với quá trình làm miso, thường dùng ít hoặc không dùng lúa mì. Tương sánh và đậm vị hơn nước tương thông thường.

Cách dùng:

- Chấm sushi, đậu phụ, rau củ hấp hoặc luộc.
- Nêm súp, món kho, món xào.
- Pha sốt teriyaki hoặc nước trộn salad.

Tamari có nhiều muối, nên dùng ít và bớt muối ở món khác. Sản phẩm có đậu nành. Người cần tránh gluten hãy đọc kỹ thành phần trên nhãn.

Xuất xứ: Nhật Bản.', search_text = 'nuoc tuong genuine tamari nhat ban 500ml gia vi truyen thong nhat' WHERE slug = 'organic-tamari';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('organic-tamari', 'nhat-ban');
UPDATE products SET summary = 'Trà túi lọc từ rễ bồ công anh, vị ngọt nhẹ và hơi đắng.', description = 'Cách pha: ngâm 1 túi trong 240 ml nước sôi, đậy nắp từ 10 đến 15 phút.

Trà có vị rang nhẹ, uống nóng hoặc để nguội đều được.

Người đang dùng thuốc, nhất là thuốc chống đông hoặc thuốc lợi tiểu, nên hỏi bác sĩ trước. Người dị ứng với hoa cúc nên thận trọng.', search_text = 'tra re bo cong anh tra duong sinh' WHERE slug = 'tra-bo-cong-anh';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tra-bo-cong-anh', 'tra-tui-loc');
UPDATE products SET summary = 'Tương đậu nành hữu cơ lên men, màu sẫm, vị đậm.

Thành phần: đậu nành nguyên hạt hữu cơ, muối, nước, men koji', description = 'Miso là tương đặc lên men từ đậu nành với mốc koji. Hatcho miso làm từ đậu nành, không có ngũ cốc, nên màu sẫm và vị rất đậm.

Cách dùng:

- **Nấu súp:** tắt bếp rồi mới hòa miso vào nước dùng để giữ hương thơm.
- **Ướp và kho:** trộn với chút dầu mè, gừng để ướp đậu phụ, cá hoặc cà tím.
- **Làm sốt:** pha loãng để trộn salad hoặc chấm rau luộc.

Miso có nhiều muối, nên dùng ít và bớt muối ở món khác. Sản phẩm có đậu nành.

Xuất xứ: Nhật Bản. Đậy kín và để tủ lạnh sau khi mở.', search_text = 'tuong organic hatcho miso nhat ban gia vi truyen thong nhat' WHERE slug = 'organic-hatcho-miso';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('organic-hatcho-miso', 'nhat-ban');
UPDATE products SET summary = 'Tương đặc từ đậu nành và lúa mạch, vị dịu, hợp nấu súp.

Thành phần: đậu nành nguyên hạt, lúa mạch, muối, nước, men koji', description = 'Miso là tương đặc lên men từ đậu nành với mốc koji. Mugi miso có thêm lúa mạch nên thơm và dịu hơn miso chỉ làm từ đậu nành.

Cách dùng:

- **Nấu súp:** tắt bếp rồi mới hòa miso vào nước dùng để giữ hương thơm.
- **Ướp và kho:** trộn với chút dầu mè, gừng để ướp đậu phụ, cá hoặc cà tím.
- **Làm sốt:** pha loãng để trộn salad hoặc chấm rau luộc.

Miso có nhiều muối, nên dùng ít và bớt muối ở món khác. Sản phẩm có đậu nành và lúa mạch.

Xuất xứ: Nhật Bản. Đậy kín và để tủ lạnh sau khi mở.', search_text = 'tuong mugi miso nhat ban gia vi truyen thong nhat' WHERE slug = 'mugi-miso';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('mugi-miso', 'nhat-ban');
UPDATE products SET summary = 'Thịt mơ muối nghiền kiểu Nhật, vị chua mặn, dùng làm gia vị.', description = 'Người bán cho biết sản phẩm làm từ mơ ngâm muối lâu năm, không đường, không gia vị nhân tạo.

Cách dùng:

- Phết một lớp mỏng vào cơm nắm hoặc ăn kèm cháo.
- Pha với trà bancha hoặc bột sắn dây khuấy chín.
- Thêm vào nước trộn salad, món kho để có vị chua.

Mơ muối rất mặn, chỉ nên dùng lượng nhỏ. Không ngậm như kẹo vì vị chua có thể làm mòn men răng.

Xuất xứ: Nhật Bản.', search_text = 'mo muoi nac umeboshi paste nhat ban gia vi truyen thong nhat' WHERE slug = 'mo-muoi-lau-nam-umeboshi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('mo-muoi-lau-nam-umeboshi', 'nhat-ban');
UPDATE products SET name = 'Tinh Chất Mơ Nhật Bản', summary = 'Nước ép mơ xanh Nhật cô đặc như si-rô, vị rất chua. Hũ 40 g.', description = 'Mơ xanh được rửa, ép lấy nước rồi nấu chậm đến khi sánh lại. Theo người bán, 1 kg mơ tươi chỉ cho khoảng 20 g tinh chất, không dùng chất bảo quản.

Cách dùng: khuấy khoảng 1 g với một cốc nước nóng hoặc trà bancha. Thêm vài giọt nước tương hoặc chút mật ong nếu thấy chua.

Sản phẩm có tính axit. Người hay ợ nóng nên dùng ít và súc miệng bằng nước sau khi uống.

Xuất xứ: Nhật Bản.', search_text = 'tinh chat mo nhat ban tra duong sinh' WHERE slug = 'tinh-chat-mo-tao-kiem-khang-khuan';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tinh-chat-mo-tao-kiem-khang-khuan', 'nhat-ban');
UPDATE products SET summary = 'Trà phối 16 loại thảo mộc như vỏ quýt, quế, gừng, phục linh và nhân sâm.', description = 'Trà thơm mùi quế, gừng và có vị ngọt nhẹ. Đọc nhãn để biết đầy đủ thành phần.

Cách nấu:

- Đun 1 gói với 500 đến 750 ml nước trong khoảng 10 phút.
- Uống ấm, hoặc pha với nước táo ép theo tỷ lệ 1:1.
- Dùng nồi thủy tinh hoặc nồi sứ. Uống trong ngày.

Người mang thai, cho con bú, tăng huyết áp, có bệnh tim, bệnh thận hoặc đang dùng thuốc nên hỏi bác sĩ trước. Không nên cho trẻ em uống thường xuyên.', search_text = 'tra mu tra duong sinh' WHERE slug = 'tra-mu';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tra-mu', 'nhat-ban');
UPDATE products SET summary = 'Viên uống lợi khuẩn Life Space của Úc, 15 chủng, 32 tỉ lợi khuẩn mỗi viên. Hộp 60 viên.', description = 'Thực phẩm bảo vệ sức khỏe.

Thành phần: 15 chủng lợi khuẩn. Nhà sản xuất công bố không thêm sữa, gluten và fructose.

Cách dùng và bảo quản: theo hướng dẫn trên nhãn sản phẩm.

Người suy giảm miễn dịch, đang bệnh nặng, người mang thai và trẻ em cần hỏi bác sĩ trước khi dùng.

Thực phẩm này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.', search_text = 'vien broad spectrum probiotic – 32 ti vi khuan thao duoc thien nhien' WHERE slug = 'vien-broad-spectrum-probiotic-32-ti-vi-khuan';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('vien-broad-spectrum-probiotic-32-ti-vi-khuan', 'uc');
UPDATE products SET summary = 'Thức uống ngũ cốc rang Nature''s Cuppa, vị gần giống cà phê, không caffeine.', description = 'Cách pha: khuấy khoảng 10 g bột với 6 muỗng canh nước sôi cho tan, uống ấm. Có thể thêm sữa hoặc sữa hạt.

Sản phẩm làm từ ngũ cốc. Người cần tránh gluten hãy đọc kỹ thành phần trên nhãn.', search_text = 'ca phe ngu coc (duc) tra duong sinh' WHERE slug = 'ca-phe-ngu-coc-duc';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('ca-phe-ngu-coc-duc', 'an-lien');
UPDATE products SET summary = 'Đậu nành và lúa mạch lên men, vị mặn ngọt có gừng, ăn liền với cơm hoặc cháo.', description = 'Natto miso là món ăn kèm truyền thống ở vùng Shimabara, tỉnh Nagasaki, Nhật Bản.

Thành phần: lúa mạch lên men, đậu nành, si-rô bắp, gừng, rong biển phổ tai, muối, nước.

Cách dùng: ăn liền với cơm, cháo hoặc phết bánh mì. Không dùng để nêm khi nấu.

Sản phẩm có đậu nành, lúa mạch và muối. Người đang uống thuốc chống đông máu nên hỏi bác sĩ trước khi ăn món đậu nành lên men.', search_text = 'gia vi an lien natto miso nhat gia vi truyen thong nhat' WHERE slug = 'natto-miso';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('natto-miso', 'nhat-ban');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('natto-miso', 'an-lien');
UPDATE products SET summary = 'Bột nêm chay nguyên chất làm từ Nấm đông cô và Rong biển phổ tai Nhật Bản.', description = 'Thành phần: nấm đông cô và rong biển phổ tai.

Cách dùng: thêm 3 đến 5 g vào súp, món kho hoặc món xào, gia giảm tùy khẩu vị.

Rong biển phổ tai có nhiều i-ốt. Người có bệnh tuyến giáp nên hỏi bác sĩ trước khi dùng thường xuyên.

Xuất xứ: Nhật Bản.', search_text = 'bot nem chay dashi nhat ban gia vi truyen thong nhat' WHERE slug = 'instant-dashi';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('instant-dashi', 'nhat-ban');
UPDATE products SET summary = 'Gia vị rắc cơm từ miso và rau củ xào khô, thơm mùi mè và gừng.', description = 'Tekka làm từ ngưu bàng, củ sen, cà rốt và gừng thái nhỏ, xào lửa nhỏ thật lâu cùng miso và dầu mè cho tới khi khô tơi.

Cách dùng: rắc khoảng 5 g lên cơm, cháo hoặc rau luộc.

Sản phẩm có đậu nành, mè và muối, nên dùng lượng nhỏ.

Xuất xứ: Nhật Bản.', search_text = 'gia vi an lien tekka miso nhat gia vi truyen thong nhat' WHERE slug = 'tekka-miso';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tekka-miso', 'nhat-ban');
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('tekka-miso', 'an-lien');
UPDATE products SET summary = 'Kem đánh răng Nhật với muối biển, bột than cà tím và bạc hà. Tuýp 80 g.', description = 'Công dụng: làm sạch răng, giúp hơi thở thơm mát.

Thành phần: nước, muối biển, silica, glycerin, ethanol, bột than cà tím, xanthan gum, bạc hà.

Cách dùng: lấy 1 đến 2 g kem, chải răng sau khi ăn và trước khi ngủ, rồi súc miệng. Không nuốt.

Thành phần không liệt kê fluor. Nếu răng dễ sâu, hãy hỏi nha sĩ về loại kem phù hợp. Đau răng hoặc chảy máu nướu kéo dài cần được nha sĩ khám.

Xuất xứ: Nhật Bản.', search_text = 'kem danh rang dentie nhat ban cham soc ca nhan' WHERE slug = 'dentie-tooth-paste';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('dentie-tooth-paste', 'nhat-ban');
UPDATE products SET summary = 'Bột chải răng Nhật từ cuống cà tím ngâm muối và đốt thành than.', description = 'Công dụng: làm sạch răng, giúp hơi thở thơm mát.

Thành phần: bột than cuống cà tím ngâm muối.

Cách dùng: làm ướt bàn chải, chấm một ít bột rồi chải nhẹ. Súc miệng sạch, không nuốt. Bột có thể bám màu lên bàn chải và bồn rửa.

Chải quá mạnh hoặc quá thường xuyên có thể làm mòn men răng. Đau răng hoặc chảy máu nướu kéo dài cần được nha sĩ khám.

Xuất xứ: Nhật Bản.', search_text = 'bot cha rang dentie nhat ban cham soc ca nhan' WHERE slug = 'dentie';
INSERT INTO product_tags (product_slug, tag_slug) VALUES ('dentie', 'nhat-ban');

-- Nhân hạt mơ sống có thể gây ngộ độc xyanua, nên tạm ẩn khỏi cửa hàng.
UPDATE products SET is_active = 0, is_featured = 0 WHERE slug IN ('nhan-hat-mo-raw-1kg', 'nhan-hat-mo-organic-500gr');

-- Đổi địa chỉ có lời quảng cáo. Link cũ được chuyển hướng trong server/http/legacy-redirects.ts.
INSERT INTO products SELECT 'tinh-chat-mo-nhat-ban', name, price, compare_at_price, images, summary, description, category_slug, search_text, is_featured, is_active FROM products WHERE slug = 'tinh-chat-mo-tao-kiem-khang-khuan';
UPDATE product_tags SET product_slug = 'tinh-chat-mo-nhat-ban' WHERE product_slug = 'tinh-chat-mo-tao-kiem-khang-khuan';
DELETE FROM products WHERE slug = 'tinh-chat-mo-tao-kiem-khang-khuan';
