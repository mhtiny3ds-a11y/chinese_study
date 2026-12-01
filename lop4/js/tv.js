/* Gốc Vững 4 — TIẾNG VIỆT 4 (bộ Kết nối tri thức với cuộc sống, 2 tập, 8 chủ điểm, mỗi tập 32 bài + ôn tập).
   Mỗi bài: doc = tên bài đọc · kt = trọng tâm Luyện từ và câu · viet = dạng bài viết · nen = kiến thức gốc lớp 1-3.
   kt/viet có dấu ✓ (ok) là đã đối chiếu mục lục; còn lại ghi theo trọng tâm của giai đoạn đó trong sách. */
(function (W) {
  'use strict';

  /* ---------- 1. Trọng tâm Luyện từ và câu ---------- */
  const KT = {
    danhtu: { ten: 'Danh từ', nen: ['v2_tuloai'],
      y: ['DANH TỪ là từ chỉ SỰ VẬT: người, con vật, đồ vật, cây cối, hiện tượng (mưa, gió), thời gian (buổi sáng, mùa hè).', 'Lớp 2–3 con đã gặp với tên "từ chỉ sự vật" — chính là danh từ đó!', 'Thử đặt "những", "các", "một" phía trước: "những cái bàn", "một cơn mưa" → nghe được thì là danh từ.'],
      b: ['Đọc câu, hỏi: "Có những ai, những cái gì, con gì ở đây?"', 'Gạch chân các từ đó.', 'Thử ghép "những/một" phía trước để kiểm tra.'],
      vd: 'Buổi sáng, đàn chim hót trên cành cây.\n→ Danh từ: buổi sáng, đàn chim, cành cây.',
      bank: [
        ['Từ nào là DANH TỪ?', ['cầu vồng', 'chạy nhảy', 'xinh xắn', 'vui vẻ'], 'Danh từ chỉ sự vật, hiện tượng.', 'cầu vồng là hiện tượng thiên nhiên → danh từ.'],
        ['Nhóm nào toàn DANH TỪ?', ['học sinh, bảng, mùa xuân', 'học sinh, viết, đẹp', 'đi, chạy, nhảy', 'xanh, đỏ, tím'], 'Kiểm tra từng từ: có phải người, vật, hiện tượng, thời gian không?', 'học sinh (người), bảng (đồ vật), mùa xuân (thời gian).'],
        ['Trong câu "Cơn mưa rào làm mát cánh đồng.", danh từ là:', ['cơn mưa, cánh đồng', 'làm mát', 'rào, mát', 'làm, cánh'], 'Tìm cái gì, hiện tượng gì.', 'cơn mưa (hiện tượng), cánh đồng (sự vật).'],
        ['Từ nào KHÔNG phải danh từ?', ['ngoan ngoãn', 'cô giáo', 'quyển vở', 'con mèo'], 'Danh từ ghép được với "một" phía trước.', '"một ngoan ngoãn" nghe không được → không phải danh từ (là tính từ).'],
        ['"Buổi chiều" là danh từ chỉ gì?', ['Thời gian', 'Người', 'Con vật', 'Đồ vật'], 'Khi nào?', 'buổi chiều chỉ thời gian.'],
        ['Danh từ chỉ HIỆN TƯỢNG tự nhiên là:', ['sấm sét', 'bàn ghế', 'bác sĩ', 'con cá'], 'Hiện tượng xảy ra trong thiên nhiên.', 'sấm sét là hiện tượng tự nhiên.']] },
    dtchung: { ten: 'Danh từ chung, danh từ riêng', nen: ['v2_hoa', 'v2_tuloai'],
      y: ['DANH TỪ CHUNG: tên gọi chung của một loại sự vật: sông, núi, thành phố, cô giáo. → viết thường.', 'DANH TỪ RIÊNG: tên riêng của MỘT sự vật cụ thể: sông Hồng, núi Ba Vì, Hà Nội, cô Lan. → luôn VIẾT HOA.', 'Mẹo: hỏi "con sông NÀO?" → câu trả lời là danh từ riêng.'],
      b: ['Tìm danh từ trong câu.', 'Hỏi "…nào?": nếu từ đó là TÊN cụ thể → danh từ riêng.', 'Danh từ riêng: viết hoa chữ cái đầu mỗi tiếng.'],
      vd: 'Em sống ở thành phố (chung) Đà Nẵng (riêng), cạnh sông (chung) Hàn (riêng).',
      bank: [
        ['Từ nào là DANH TỪ RIÊNG?', ['Phú Quốc', 'hòn đảo', 'biển cả', 'bãi cát'], 'Tên riêng của một nơi cụ thể.', 'Phú Quốc là tên của một hòn đảo cụ thể.'],
        ['Từ nào là DANH TỪ CHUNG?', ['dòng sông', 'Cửu Long', 'Hồng Hà', 'Sài Gòn'], 'Tên gọi chung cho cả một loại.', 'dòng sông là tên chung.'],
        ['Cách viết nào ĐÚNG?', ['núi Bà Đen', 'Núi bà đen', 'núi bà Đen', 'Núi Bà đen'], '"núi" là danh từ chung, "Bà Đen" là tên riêng.', 'Tên riêng Bà Đen viết hoa từng tiếng.'],
        ['Câu nào viết hoa danh từ riêng ĐÚNG?', ['Bạn Minh quê ở Nghệ An.', 'Bạn minh quê ở nghệ an.', 'Bạn Minh quê ở nghệ An.', 'bạn Minh Quê ở Nghệ An.'], 'Tên người, tên tỉnh đều viết hoa.', 'Minh, Nghệ An là danh từ riêng.'],
        ['"học sinh" là:', ['Danh từ chung', 'Danh từ riêng', 'Động từ', 'Tính từ'], 'Có phải tên riêng của một bạn cụ thể không?', 'học sinh là tên gọi chung.']] },
    dongtu: { ten: 'Động từ', nen: ['v2_tuloai'],
      y: ['ĐỘNG TỪ là từ chỉ HOẠT ĐỘNG (chạy, viết, hát) hoặc TRẠNG THÁI (ngủ, vui, nhớ, thích, buồn…).', 'Lớp 2–3 gọi là "từ chỉ hoạt động" — giờ gọi là động từ.', 'Kiểm tra: thêm "đang", "đã", "sẽ" phía trước: "đang chạy", "đã ngủ" → động từ.'],
      b: ['Hỏi: "Ai/con gì đang LÀM GÌ?"', 'Gạch chân từ chỉ việc làm.', 'Thử thêm "đang/đã/sẽ" để kiểm tra.'],
      vd: 'Mẹ đang nấu cơm, bé ngồi đọc truyện.\n→ Động từ: nấu, ngồi, đọc.',
      bank: [
        ['Từ nào là ĐỘNG TỪ?', ['tưới cây', 'cái cây', 'xanh tốt', 'cây xanh'], 'Thêm "đang" phía trước thử xem.', '"đang tưới" → tưới là động từ.'],
        ['Trong câu "Chú gà trống gáy vang.", động từ là:', ['gáy', 'chú gà', 'trống', 'vang'], 'Chú gà làm gì?', 'gáy là hoạt động.'],
        ['Nhóm nào toàn ĐỘNG TỪ?', ['đọc, viết, vẽ', 'bút, mực, vở', 'đỏ, đẹp, xinh', 'buổi sáng, mùa đông, ngày'], 'Toàn việc làm.', 'đọc, viết, vẽ đều là hoạt động.'],
        ['Từ chỉ TRẠNG THÁI (cũng là động từ) là:', ['ngủ', 'giường', 'êm', 'chăn'], 'Trạng thái: ngủ, thức, vui, nhớ…', 'ngủ là trạng thái.'],
        ['Từ nào có thể đứng sau "đang"?', ['múa', 'cái quạt', 'ngọn gió', 'chiếc lá'], 'Chỉ động từ mới đi với "đang".', '"đang múa" → múa là động từ.']] },
    nhanhoa: { ten: 'Biện pháp nhân hoá', nen: ['v3_sosanh', 'v2_tuloai'],
      y: ['NHÂN HOÁ: gọi, tả con vật, đồ vật, cây cối bằng những từ dùng cho NGƯỜI.', 'Ba cách: gọi như người (chị Mây, bác Gió) · tả bằng từ của người (cây lúa "thì thầm") · nói chuyện với vật như với người.', 'Tác dụng: làm sự vật sinh động, gần gũi như con người.'],
      b: ['Tìm sự vật KHÔNG phải người trong câu.', 'Xem nó có được gọi/tả/nói như người không.', 'Gạch chân từ ngữ "của người" đó.'],
      vd: 'Ông Mặt Trời vươn vai thức dậy.\n→ "Ông", "vươn vai", "thức dậy" là từ dùng cho người.',
      bank: [
        ['Câu nào có biện pháp NHÂN HOÁ?', ['Chị gió nhẹ nhàng ru cành cây ngủ.', 'Gió thổi mạnh.', 'Trời có gió.', 'Gió làm lá rơi.'], 'Gió được gọi, tả như người.', '"Chị gió", "ru… ngủ" là từ dành cho người.'],
        ['Trong câu "Những bông hoa đang mỉm cười.", từ nhân hoá là:', ['mỉm cười', 'bông hoa', 'những', 'đang'], 'Hoa có thật sự cười không?', '"mỉm cười" là hoạt động của người.'],
        ['Câu nào dùng cách GỌI sự vật như người?', ['Bác xe lu chậm rãi lăn bánh.', 'Chiếc xe lu lăn bánh.', 'Xe lu rất nặng.', 'Xe lu màu vàng.'], 'Tìm từ xưng hô dành cho người.', '"Bác" là từ gọi người.'],
        ['Nhân hoá khác so sánh ở chỗ:', ['Nhân hoá làm sự vật giống CON NGƯỜI', 'Nhân hoá luôn có chữ "như"', 'Nhân hoá chỉ dùng cho người', 'Không khác gì'], 'So sánh dùng "như"; nhân hoá dùng từ của người.', 'Nhân hoá: biến sự vật thành "người".']] },
    tinhtu: { ten: 'Tính từ', nen: ['v2_tuloai'],
      y: ['TÍNH TỪ là từ chỉ ĐẶC ĐIỂM của sự vật, hoạt động: màu sắc (đỏ), hình dáng (tròn), kích thước (cao), tính nết (hiền), mức độ (nhanh).', 'Lớp 2–3 gọi là "từ chỉ đặc điểm".', 'Kiểm tra: thêm "rất", "quá", "lắm": "rất đẹp", "hiền quá" → tính từ.'],
      b: ['Hỏi: "… như thế nào?"', 'Gạch chân từ trả lời.', 'Thử thêm "rất" phía trước.'],
      vd: 'Chú mèo mướp có bộ lông mềm mại và đôi mắt tròn xoe.\n→ Tính từ: mềm mại, tròn xoe.',
      bank: [
        ['Từ nào là TÍNH TỪ?', ['thông minh', 'học bài', 'cô giáo', 'quyển sách'], 'Thêm "rất" phía trước.', '"rất thông minh" → tính từ.'],
        ['Trong câu "Bầu trời cao và xanh thẳm.", tính từ là:', ['cao, xanh thẳm', 'bầu trời', 'và', 'trời'], 'Bầu trời thế nào?', 'cao, xanh thẳm chỉ đặc điểm.'],
        ['Nhóm nào toàn TÍNH TỪ?', ['nhỏ bé, xinh xắn, hiền lành', 'nhỏ bé, chạy, cái bàn', 'ăn, uống, ngủ', 'mẹ, bố, anh'], 'Thêm "rất" vào từng từ.', 'Cả ba đều thêm được "rất".'],
        ['Từ chỉ MÀU SẮC là:', ['vàng óng', 'chiếc lá', 'rơi', 'gió'], 'Tính từ chỉ màu.', 'vàng óng là màu sắc.'],
        ['Từ chỉ TÍNH NẾT của người là:', ['chăm chỉ', 'cao lớn', 'đỏ au', 'tròn trịa'], 'Tính nết: tốt, xấu, siêng, lười…', 'chăm chỉ là tính nết.']] },
    gachngang: { ten: 'Dấu gạch ngang', nen: ['v2_dauchamc', 'v3_dauphay'],
      y: ['Dấu gạch ngang (–) dùng để:', '① Đánh dấu chỗ bắt đầu LỜI NÓI của nhân vật (đầu dòng).', '② Đánh dấu các Ý LIỆT KÊ (đầu dòng).', '③ Nối các từ trong một LIÊN DANH: tuyến đường Hà Nội – Hải Phòng.'],
      b: ['Gặp gạch ngang ở đầu dòng: xem sau nó là lời nói hay một ý liệt kê.', 'Gặp gạch ngang giữa câu nối 2 tên: là liên danh.'],
      vd: '– Con chào mẹ! (lời nói)\nCần chuẩn bị: – bút; – thước. (liệt kê)\nchuyến tàu Hà Nội – Lào Cai (nối)',
      bank: [
        ['Trong "– Bạn đi đâu đấy?", dấu gạch ngang dùng để:', ['Đánh dấu lời nói của nhân vật', 'Liệt kê', 'Nối các từ', 'Kết thúc câu'], 'Sau dấu là một câu ai đó nói.', 'Dấu gạch ngang đầu dòng báo hiệu lời nói.'],
        ['"Cầu Hà Nội – Hải Phòng" dùng gạch ngang để:', ['Nối các tên trong một liên danh', 'Bắt đầu lời nói', 'Liệt kê', 'Thay dấu phẩy'], 'Nối hai địa danh.', 'Gạch ngang nối hai tên.'],
        ['Dấu gạch ngang KHÁC dấu gạch nối (-) ở điểm:', ['Gạch ngang dài hơn và có khoảng trống hai bên', 'Gạch ngang ngắn hơn', 'Không khác', 'Gạch ngang chỉ dùng cuối câu'], 'Nhìn độ dài.', 'Gạch ngang (–) dài hơn gạch nối (-) trong "ki-lô-mét".']] },
    tonghop: { ten: 'Ôn danh từ, động từ, tính từ', nen: ['v2_tuloai'],
      y: ['DANH TỪ: người, vật, hiện tượng — ghép được với "một, những".', 'ĐỘNG TỪ: hoạt động, trạng thái — ghép được với "đang, đã, sẽ".', 'TÍNH TỪ: đặc điểm — ghép được với "rất, quá, lắm".'],
      b: ['Gặp một từ, lần lượt thử 3 "chìa khóa": một/những · đang · rất.', 'Chìa nào mở được → từ đó thuộc loại ấy.'],
      vd: 'Con chim (DT) hót (ĐT) rất hay (TT).',
      bank: [
        ['"Nhảy" là từ loại gì?', ['Động từ', 'Danh từ', 'Tính từ', 'Không phải từ'], 'Thử "đang nhảy".', 'nhảy là động từ.'],
        ['"Ngôi trường" là từ loại gì?', ['Danh từ', 'Động từ', 'Tính từ', 'Dấu câu'], 'Thử "một ngôi trường".', 'ngôi trường là danh từ.'],
        ['"Rực rỡ" là từ loại gì?', ['Tính từ', 'Danh từ', 'Động từ', 'Liên danh'], 'Thử "rất rực rỡ".', 'rực rỡ là tính từ.'],
        ['Câu "Bé Na hát rất hay." có tính từ là:', ['hay', 'Bé Na', 'hát', 'rất'], 'Hát như thế nào?', 'hay là tính từ.']] },
    cau: { ten: 'Câu — chủ ngữ và vị ngữ', nen: ['v2_kieucau', 'v2_dauchamc'],
      y: ['Câu diễn đạt một ý trọn vẹn, đầu câu viết hoa, cuối câu có dấu câu.', 'CHỦ NGỮ trả lời câu hỏi: Ai? Cái gì? Con gì? (thường đứng đầu câu).', 'VỊ NGỮ trả lời: Làm gì? Thế nào? Là gì? (đứng sau chủ ngữ).', 'Lớp 2–3: phần "Ai?" chính là chủ ngữ đó!'],
      b: ['Hỏi "Ai/cái gì/con gì?" → khoanh chủ ngữ.', 'Hỏi "làm gì/thế nào/là gì?" → gạch chân vị ngữ.', 'Kẻ một vạch | giữa hai phần.'],
      vd: 'Đàn cò trắng | bay lả bay la trên cánh đồng.\n(chủ ngữ)       (vị ngữ)',
      bank: [
        ['Chủ ngữ của câu "Những chú ong chăm chỉ hút mật." là:', ['Những chú ong', 'chăm chỉ', 'hút mật', 'mật'], 'Con gì hút mật?', 'Những chú ong → chủ ngữ.'],
        ['Vị ngữ của câu "Bầu trời mùa thu xanh ngắt." là:', ['xanh ngắt', 'Bầu trời', 'mùa thu', 'Bầu trời mùa thu'], 'Bầu trời mùa thu thế nào?', 'xanh ngắt → vị ngữ.'],
        ['Chủ ngữ trả lời câu hỏi nào?', ['Ai? Cái gì? Con gì?', 'Làm gì?', 'Thế nào?', 'Khi nào?'], 'Chủ ngữ là người/vật được nói đến.', 'Chủ ngữ trả lời Ai/Cái gì/Con gì.'],
        ['Câu nào có VỊ NGỮ trả lời câu hỏi "Là gì?"', ['Mẹ em là giáo viên.', 'Mẹ em nấu cơm.', 'Mẹ em rất hiền.', 'Mẹ em đi chợ.'], 'Tìm chữ "là".', '"là giáo viên" trả lời Là gì?'],
        ['Tập hợp từ nào là một CÂU?', ['Chú mèo nằm sưởi nắng.', 'Chú mèo nằm', 'nằm sưởi nắng', 'chú mèo'], 'Câu phải đủ ý, có viết hoa và dấu chấm.', 'Đủ chủ ngữ + vị ngữ, có dấu chấm.']] },
    trangngu: { ten: 'Trạng ngữ', nen: ['v3_khinao', 'v3_dauphay'],
      y: ['TRẠNG NGỮ là phần thêm vào (thường ở ĐẦU câu) để nói rõ: thời gian, nơi chốn, nguyên nhân, mục đích, phương tiện.', 'Sau trạng ngữ đầu câu có DẤU PHẨY.', 'Bỏ trạng ngữ đi, câu vẫn còn đủ chủ ngữ – vị ngữ.', 'Lớp 3 con đã gặp: bộ phận trả lời "Khi nào? Ở đâu? Vì sao?"'],
      b: ['Tìm dấu phẩy đầu câu → phần đứng trước thường là trạng ngữ.', 'Hỏi: Khi nào? Ở đâu? Vì sao? Để làm gì? Bằng gì?', 'Thử bỏ phần đó đi — câu vẫn đúng → đúng là trạng ngữ.'],
      vd: 'Sáng nay, (thời gian) trên sân trường, (nơi chốn) chúng em | tập thể dục.',
      bank: [
        ['Trạng ngữ của câu "Vì trời mưa, buổi cắm trại bị hoãn." là:', ['Vì trời mưa', 'buổi cắm trại', 'bị hoãn', 'trời'], 'Đứng trước dấu phẩy.', '"Vì trời mưa" — trạng ngữ chỉ nguyên nhân.'],
        ['"Trong vườn, hoa hồng nở đỏ thắm." Trạng ngữ chỉ:', ['Nơi chốn', 'Thời gian', 'Nguyên nhân', 'Mục đích'], 'Hỏi: Ở đâu?', '"Trong vườn" chỉ nơi chốn.'],
        ['Câu nào có trạng ngữ chỉ THỜI GIAN?', ['Mùa xuân, cây cối đâm chồi.', 'Cây cối đâm chồi.', 'Ở quê, cây cối đâm chồi.', 'Nhờ mưa, cây cối đâm chồi.'], 'Hỏi: Khi nào?', '"Mùa xuân" chỉ thời gian.'],
        ['"Để có sức khỏe, em tập thể dục mỗi sáng." Trạng ngữ chỉ:', ['Mục đích', 'Nơi chốn', 'Thời gian', 'Phương tiện'], 'Hỏi: Để làm gì?', '"Để có sức khỏe" — mục đích.'],
        ['Sau trạng ngữ đứng ở đầu câu, ta thường đặt dấu gì?', ['Dấu phẩy', 'Dấu chấm', 'Dấu hai chấm', 'Dấu chấm hỏi'], 'Ngăn cách trạng ngữ với phần chính.', 'Dấu phẩy.']] },
    ngoacdon: { ten: 'Dấu ngoặc đơn, dấu ngoặc kép', nen: ['v3_dauphay'],
      y: ['DẤU NGOẶC ĐƠN ( ) dùng để đánh dấu phần GIẢI THÍCH, chú thích thêm.', 'DẤU NGOẶC KÉP " " dùng để đánh dấu LỜI NÓI trực tiếp, tên tác phẩm, hoặc từ dùng với nghĩa đặc biệt.'],
      b: ['Thấy phần giải thích thêm → đặt trong ( ).', 'Thấy lời ai đó nói, hay tên bài, tên sách → đặt trong " ".'],
      vd: 'Hà Nội (thủ đô của Việt Nam) có Hồ Gươm.\nEm thích bài thơ "Bầu trời mùa thu".',
      bank: [
        ['"Phố cổ Hội An (Quảng Nam) rất đẹp." Dấu ngoặc đơn dùng để:', ['Giải thích thêm', 'Đánh dấu lời nói', 'Liệt kê', 'Kết thúc câu'], 'Phần trong ngoặc nói thêm Hội An ở đâu.', 'Ngoặc đơn chứa phần chú thích.'],
        ['Tên bài thơ trong câu nên đặt trong dấu gì?', ['Dấu ngoặc kép', 'Dấu ngoặc đơn', 'Dấu gạch ngang', 'Dấu chấm phẩy'], 'Tên tác phẩm.', 'Tên tác phẩm đặt trong ngoặc kép.']] },
    onTV: { ten: 'Ôn tập: từ loại, câu, dấu câu, biện pháp tu từ', nen: ['v2_tuloai', 'v3_sosanh'],
      y: ['Từ loại: danh từ – động từ – tính từ.', 'Câu: chủ ngữ – vị ngữ – trạng ngữ.', 'Dấu câu: chấm, phẩy, hai chấm, gạch ngang, ngoặc đơn, ngoặc kép.', 'Biện pháp: so sánh (như), nhân hoá (tả vật như người).'],
      b: ['Đọc câu hỏi, xác định đang hỏi về "từ", "câu" hay "dấu".', 'Dùng đúng "chìa khóa" của phần đó.'],
      vd: 'Sáng sớm, | chị gió | nhẹ nhàng đánh thức hàng cây.\n(trạng ngữ) (chủ ngữ, nhân hoá) (vị ngữ)',
      bank: [
        ['Câu "Mặt trăng tròn như cái đĩa." dùng biện pháp gì?', ['So sánh', 'Nhân hoá', 'Liệt kê', 'Không có'], 'Có chữ "như".', 'So sánh mặt trăng với cái đĩa.'],
        ['Câu "Cô mèo đỏng đảnh soi gương." dùng biện pháp gì?', ['Nhân hoá', 'So sánh', 'Điệp từ', 'Không có'], 'Mèo được gọi là "cô" và soi gương như người.', 'Nhân hoá.'],
        ['Trong câu "Hôm qua, lớp em đi tham quan.", "Hôm qua" là:', ['Trạng ngữ', 'Chủ ngữ', 'Vị ngữ', 'Động từ'], 'Trả lời Khi nào?', 'Trạng ngữ chỉ thời gian.'],
        ['Từ nào là động từ?', ['suy nghĩ', 'suy nghĩ hay', 'ý nghĩ', 'nghĩ ngợi nhiều'], 'Thử "đang …".', '"đang suy nghĩ" → động từ.']] },
  };

  /* ---------- 2. Dạng bài viết ---------- */
  const VIET = {
    doanvan: { ten: 'Đoạn văn và câu chủ đề', nen: ['v3_doanvan'],
      y: ['Mỗi đoạn văn nói về MỘT ý chính.', 'CÂU CHỦ ĐỀ nêu ý chính của cả đoạn — thường đứng ĐẦU (hoặc cuối) đoạn.', 'Các câu khác giải thích, làm rõ cho câu chủ đề.'],
      dan: ['Câu 1 (câu chủ đề): nói ý chính.', 'Câu 2–5: kể/tả chi tiết làm rõ ý chính.', 'Câu cuối: nhận xét, cảm nghĩ.'],
      mau: 'Mẹ là người em yêu quý nhất. (câu chủ đề) Mẹ dậy sớm nấu cơm cho cả nhà. Tối nào mẹ cũng kèm em học. Khi em ốm, mẹ thức trắng đêm chăm em. Em mong mẹ luôn khỏe mạnh.' },
    ykien: { ten: 'Đoạn văn nêu ý kiến', nen: ['v3_doanvan'],
      y: ['Nêu ý kiến = nói rõ em THÍCH/KHÔNG THÍCH, ĐỒNG Ý/KHÔNG ĐỒNG Ý điều gì, và VÌ SAO.', 'Mỗi lí do là 1–2 câu, nên có ví dụ.'],
      dan: ['Mở: Nêu ý kiến của em (Em rất thích…).', 'Thân: Lí do 1 (Vì…). Lí do 2 (Ngoài ra…).', 'Kết: Khẳng định lại ý kiến.'],
      mau: 'Em rất thích câu chuyện "…". Vì nhân vật … rất dũng cảm. Ngoài ra, câu chuyện dạy em biết … Vì vậy, đây là câu chuyện em nhớ mãi.' },
    thuatlai: { ten: 'Thuật lại một sự việc', nen: ['v3_doanvan', 'v3_khinao'],
      y: ['Kể lại một việc CON ĐÃ THAM GIA hoặc chứng kiến, theo đúng THỨ TỰ thời gian.', 'Dùng từ nối thứ tự: Đầu tiên – Sau đó – Tiếp theo – Cuối cùng.'],
      dan: ['Mở: Giới thiệu sự việc (Khi nào? Ở đâu? Có ai?).', 'Thân: Kể diễn biến: đầu tiên… sau đó… cuối cùng…', 'Kết: Cảm nghĩ của em.'],
      mau: 'Sáng chủ nhật vừa rồi, lớp em tổ chức trồng cây ở sân trường. Đầu tiên, cô chia lớp thành 4 nhóm. Sau đó, chúng em đào hố, đặt cây và lấp đất. Cuối cùng, cả lớp cùng tưới nước. Em thấy rất vui vì đã góp phần làm trường thêm xanh.' },
    kechuyen: { ten: 'Kể lại một câu chuyện', nen: ['v3_doanvan', 'v3_doc'],
      y: ['Kể lại câu chuyện đã đọc/nghe bằng lời của mình.', 'Nhớ: nhân vật là ai, chuyện gì xảy ra (đầu – giữa – cuối), kết thúc ra sao.'],
      dan: ['Mở: Giới thiệu câu chuyện và nhân vật.', 'Thân: Kể lần lượt các sự việc chính (3–4 việc).', 'Kết: Kết thúc câu chuyện + điều em học được.'],
      mau: 'Em đã đọc câu chuyện "…". Chuyện kể về … Một hôm, … Sau đó, … Cuối cùng, … Câu chuyện giúp em hiểu rằng …' },
    tuongtuong: { ten: 'Đoạn văn tưởng tượng', nen: ['v3_doanvan', 'v3_sosanh'],
      y: ['Tưởng tượng = sáng tạo thêm: viết tiếp câu chuyện, đổi kết thúc, hoặc tưởng tượng mình là một nhân vật/đồ vật.', 'Tưởng tượng vẫn phải HỢP LÍ, có đầu có cuối.'],
      dan: ['Mở: Em tưởng tượng điều gì? (Nếu em là…)', 'Thân: Chuyện gì xảy ra? Em/nhân vật làm gì, cảm thấy thế nào?', 'Kết: Kết thúc + điều em mong muốn.'],
      mau: 'Nếu em là một đám mây, em sẽ bay khắp đất nước. Em sẽ dừng lại ở những cánh đồng khô hạn và đổ mưa xuống. Cây lúa sẽ reo vui cảm ơn em. Em mong mọi miền quê đều xanh tươi.' },
    don: { ten: 'Viết đơn', nen: ['v2_hoa'],
      y: ['Đơn viết theo MẪU, có đủ các phần, không được thiếu.', 'Lời lẽ lễ phép, rõ ràng, ngắn gọn.'],
      dan: ['Quốc hiệu, tiêu ngữ: CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM / Độc lập – Tự do – Hạnh phúc.', 'Địa điểm, ngày tháng năm.', 'Tên đơn: ĐƠN …', 'Kính gửi: …', 'Em tên là …, học lớp …', 'Lí do viết đơn, nguyện vọng.', 'Lời hứa, cảm ơn; chữ kí và họ tên.'],
      mau: 'Kính gửi: Ban phụ trách Câu lạc bộ Vẽ.\nEm tên là …, học sinh lớp 4A. Em làm đơn này xin được tham gia Câu lạc bộ Vẽ. Em xin hứa sẽ tham gia đầy đủ các buổi sinh hoạt. Em xin chân thành cảm ơn!' },
    thu: { ten: 'Viết thư', nen: ['v2_hoa', 'v3_doanvan'],
      y: ['Thư có 3 phần: ĐẦU THƯ – PHẦN CHÍNH – CUỐI THƯ.', 'Xưng hô phù hợp với người nhận (ông bà, bạn bè, thầy cô).'],
      dan: ['Đầu thư: địa điểm, ngày tháng; lời xưng hô (Bà kính yêu!).', 'Phần chính: hỏi thăm sức khỏe; kể chuyện của em; tình cảm, mong ước.', 'Cuối thư: lời chúc, lời hứa; kí tên.'],
      mau: 'Đà Nẵng, ngày … tháng … năm …\nBà kính yêu!\nDạo này bà có khỏe không ạ? Cháu vẫn học tốt, tuần này cháu được 2 điểm 10… Cháu chúc bà luôn mạnh khỏe. Cháu của bà, …' },
    camxuc: { ten: 'Đoạn văn nêu tình cảm, cảm xúc', nen: ['v3_doanvan'],
      y: ['Nói về một người, một việc, một câu chuyện… và bộc lộ TÌNH CẢM, CẢM XÚC của em.', 'Dùng từ cảm xúc: yêu quý, biết ơn, xúc động, tự hào, thương…'],
      dan: ['Mở: Giới thiệu người/sự việc em muốn nói đến.', 'Thân: Kỉ niệm, chi tiết làm em xúc động.', 'Kết: Tình cảm của em, mong ước.'],
      mau: 'Người em biết ơn nhất là cô giáo lớp 3. Cô đã kiên nhẫn dạy em từng phép tính. Có lần em làm sai, cô không mắng mà nhẹ nhàng chỉ lại. Em rất yêu quý và biết ơn cô.' },
    tacaycoi: { ten: 'Miêu tả cây cối', nen: ['v3_doanvan', 'v2_tuloai', 'v3_sosanh'],
      y: ['Tả cây theo thứ tự: từ XA đến GẦN, từ GỐC lên NGỌN, hoặc theo từng MÙA.', 'Dùng giác quan: mắt nhìn (màu, hình), mũi ngửi (hương), tay sờ (thân sần sùi), tai nghe (lá xào xạc).', 'Thêm so sánh, nhân hoá cho sinh động.'],
      dan: ['Mở: Giới thiệu cây (cây gì, ở đâu, ai trồng).', 'Thân: Tả bao quát (to, cao…) → tả chi tiết: thân, cành, lá, hoa, quả.', 'Kết: Lợi ích của cây, tình cảm của em.'],
      mau: 'Trước sân nhà em có một cây khế. Thân cây sần sùi, to bằng bắp chân người lớn. Lá khế nhỏ, xanh mướt. Mùa hoa, những chùm hoa tím nhỏ li ti như những ngôi sao. Em rất yêu cây khế vì nó gắn với tuổi thơ của em.' },
    tacovat: { ten: 'Miêu tả con vật', nen: ['v3_doanvan', 'v2_tuloai', 'v3_sosanh'],
      y: ['Tả HÌNH DÁNG (lông, đầu, mắt, tai, chân, đuôi) và HOẠT ĐỘNG, thói quen của con vật.', 'Dùng tính từ (mượt, tròn xoe) và động từ (vẫy, vồ, nhảy).'],
      dan: ['Mở: Giới thiệu con vật (con gì, của ai, từ khi nào).', 'Thân: Tả hình dáng → tả hoạt động, thói quen.', 'Kết: Tình cảm của em với con vật.'],
      mau: 'Nhà em có một chú chó tên là Vàng. Bộ lông của Vàng mượt như nhung. Đôi mắt tròn xoe, lúc nào cũng nhìn theo em. Mỗi chiều em đi học về, Vàng chạy ra vẫy đuôi mừng rối rít. Em rất yêu chú chó Vàng.' },
    baocao: { ten: 'Viết báo cáo, giới thiệu', nen: ['v3_doanvan'],
      y: ['Báo cáo/giới thiệu: trình bày ngắn gọn, đúng sự thật, theo từng mục.', 'Có thể dùng gạch đầu dòng để liệt kê.'],
      dan: ['Tên báo cáo (BÁO CÁO KẾT QUẢ …).', 'Người báo cáo, thời gian.', 'Nội dung: các việc đã làm, kết quả (số liệu).', 'Đề xuất (nếu có).'],
      mau: 'BÁO CÁO KẾT QUẢ THU GOM GIẤY VỤN\n– Thời gian: tuần 30\n– Kết quả: Tổ 1: 5 kg; Tổ 2: 7 kg\n– Đề xuất: tiếp tục thu gom vào tháng sau.' },
  };
  const VIET_BANK = [
    ['Một đoạn văn thường có mấy phần?', ['3 phần: mở – thân – kết', '1 phần', '2 phần', '5 phần'], 'Nhớ lại lớp 3.', 'Mở đầu – thân đoạn – kết đoạn.'],
    ['Chữ đầu tiên của đoạn văn phải:', ['Lùi vào 1 ô và viết hoa', 'Viết sát lề', 'Viết thường', 'Gạch chân'], 'Cách trình bày đoạn văn.', 'Lùi 1 ô, viết hoa.'],
    ['Câu nào hợp làm câu KẾT của đoạn văn?', ['Em mong sẽ được đi chơi như thế nữa.', 'Sáng hôm ấy trời đẹp.', 'Đầu tiên, chúng em xếp hàng.', 'Sau đó, cả lớp lên xe.'], 'Câu kết nói cảm nghĩ, mong ước.', 'Câu kết bộc lộ mong ước.'],
    ['Từ nào dùng để nối các việc theo thứ tự?', ['Sau đó', 'Bởi vì', 'Tuy nhiên', 'Nhưng mà'], 'Kể lần lượt.', '"Đầu tiên – Sau đó – Cuối cùng".'],
  ];

  /* ---------- 3. Chủ điểm ---------- */
  const CD = [
    { n: 1, tap: 1, ten: 'Mỗi người một vẻ', icon: '🌈', c: '#D7263D', thong: 'Mỗi người có một vẻ đẹp, một tài năng riêng — và ai cũng đáng quý.' },
    { n: 2, tap: 1, ten: 'Trải nghiệm và khám phá', icon: '🔭', c: '#3B82C4', thong: 'Tò mò, dám thử, dám hỏi là cách học hay nhất.' },
    { n: 3, tap: 1, ten: 'Niềm vui sáng tạo', icon: '🎨', c: '#7C5CC4', thong: 'Sáng tạo mang lại niềm vui và làm đẹp cuộc sống.' },
    { n: 4, tap: 1, ten: 'Chắp cánh ước mơ', icon: '🪁', c: '#1F9E78', thong: 'Ước mơ giúp ta cố gắng mỗi ngày.' },
    { n: 5, tap: 2, ten: 'Sống để yêu thương', icon: '💗', c: '#D7263D', thong: 'Yêu thương, chia sẻ, giúp đỡ người khác.' },
    { n: 6, tap: 2, ten: 'Uống nước nhớ nguồn', icon: '🏯', c: '#B7791F', thong: 'Biết ơn tổ tiên, người có công với đất nước.' },
    { n: 7, tap: 2, ten: 'Quê hương trong tôi', icon: '🌾', c: '#1F9E78', thong: 'Yêu cảnh đẹp, con người quê hương.' },
    { n: 8, tap: 2, ten: 'Vì một thế giới bình yên', icon: '🕊️', c: '#3B82C4', thong: 'Bảo vệ thiên nhiên, sống hòa bình, thân thiện.' },
  ];

  /* ---------- 4. Danh sách bài ---------- */
  // [số bài, tên bài đọc, trọng tâm LTVC, LTVC đã đối chiếu?, dạng viết]
  const T1 = [
    [1, 'Điều kì diệu', 'danhtu', 1, 'doanvan'], [2, 'Thi nhạc', 'danhtu', 0, 'doanvan'], [3, 'Anh em sinh đôi', 'dtchung', 1, 'doanvan'], [4, 'Công chúa và người dẫn chuyện', 'dtchung', 0, 'doanvan'],
    [5, 'Thằn lằn xanh và tắc kè', 'danhtu', 1, 'ykien'], [6, 'Nghệ sĩ trống', 'danhtu', 0, 'ykien'], [7, 'Những bức chân dung', 'dtchung', 0, 'ykien'], [8, 'Đò ngang', 'danhtu', 0, 'ykien'],
    [9, 'Bầu trời trong quả trứng', 'dongtu', 1, 'thuatlai'], [10, 'Tiếng nói của cỏ cây', 'dongtu', 0, 'thuatlai'], [11, 'Tập làm văn', 'dongtu', 0, 'thuatlai'], [12, 'Nhà phát minh 6 tuổi', 'dongtu', 0, 'kechuyen'],
    [13, 'Con vẹt xanh', 'dongtu', 0, 'kechuyen'], [14, 'Chân trời cuối phố', 'dongtu', 0, 'kechuyen'], [15, 'Gặt chữ trên non', 'dongtu', 0, 'kechuyen'], [16, 'Trước ngày xa quê', 'dongtu', 0, 'kechuyen'],
    [17, 'Vẽ màu', 'nhanhoa', 1, 'tuongtuong'], [18, 'Đồng cỏ nở hoa', 'nhanhoa', 0, 'tuongtuong'], [19, 'Thanh âm của núi', 'nhanhoa', 0, 'tuongtuong'], [20, 'Bầu trời mùa thu', 'nhanhoa', 0, 'tuongtuong'],
    [21, 'Làm thỏ con bằng giấy', 'tinhtu', 0, 'tuongtuong'], [22, 'Bức tường có nhiều phép lạ', 'tinhtu', 0, 'tuongtuong'], [23, 'Bét-tô-ven và bản xô-nát Ánh trăng', 'tinhtu', 0, 'don'], [24, 'Người tìm đường lên các vì sao', 'tinhtu', 0, 'don'],
    [25, 'Bay cùng ước mơ', 'tinhtu', 0, 'ykien'], [26, 'Con trai người làm vườn', 'tinhtu', 0, 'ykien'], [27, 'Nếu em có một khu vườn', 'gachngang', 1, 'ykien'], [28, 'Bốn mùa mơ ước', 'gachngang', 0, 'ykien'],
    [29, 'Ở Vương quốc Tương Lai', 'gachngang', 1, 'tuongtuong'], [30, 'Cánh chim nhỏ', 'gachngang', 0, 'tuongtuong'], [31, 'Nếu chúng mình có phép lạ', 'tonghop', 1, 'thu'], [32, 'Anh Ba', 'tonghop', 0, 'thu'],
  ];
  const T2 = [
    [1, 'Hải Thượng Lãn Ông', 'cau', 0, 'camxuc'], [2, 'Vệt phấn trên mặt bàn', 'cau', 0, 'camxuc'], [3, 'Ông Bụt đã đến', 'cau', 0, 'camxuc'], [4, 'Quả ngọt cuối mùa', 'cau', 0, 'camxuc'],
    [5, 'Tờ báo tường của tôi', 'cau', 1, 'camxuc'], [6, 'Tiếng ru', 'cau', 0, 'camxuc'], [7, 'Con muốn làm một cái cây', 'cau', 1, 'camxuc'], [8, 'Trên khóm tre đầu ngõ', 'cau', 0, 'camxuc'],
    [9, 'Sự tích con Rồng cháu Tiên', 'trangngu', 0, 'tacaycoi'], [10, 'Cảm xúc Trường Sa', 'trangngu', 0, 'tacaycoi'], [11, 'Sáng tháng Năm', 'trangngu', 1, 'tacaycoi'], [12, 'Chàng trai làng Phù Ủng', 'trangngu', 0, 'tacaycoi'],
    [13, 'Vườn của ông tôi', 'trangngu', 0, 'tacaycoi'], [14, 'Trong lời mẹ hát', 'trangngu', 0, 'tacaycoi'], [15, 'Người thầy đầu tiên của bố tôi', 'trangngu', 0, 'tacaycoi'], [16, 'Ngựa biên phòng', 'trangngu', 0, 'tacaycoi'],
    [17, 'Cây đa quê hương', 'trangngu', 0, 'tacovat'], [18, 'Bước mùa xuân', 'trangngu', 0, 'tacovat'], [19, 'Đi hội chùa Hương', 'ngoacdon', 0, 'tacovat'], [20, 'Chiều ngoại ô', 'ngoacdon', 0, 'tacovat'],
    [21, 'Những cánh buồm', 'ngoacdon', 0, 'tacovat'], [22, 'Cái cầu', 'ngoacdon', 0, 'tacovat'], [23, 'Đường đi Sa Pa', 'ngoacdon', 0, 'tacovat'], [24, 'Quê ngoại', 'ngoacdon', 0, 'tacovat'],
    [25, 'Khu bảo tồn động vật hoang dã Ngô-rông-gô-rô', 'onTV', 0, 'tuongtuong'], [26, 'Ngôi nhà của yêu thương', 'onTV', 0, 'tuongtuong'], [27, 'Băng tan', 'onTV', 0, 'tuongtuong'], [28, 'Chuyến du lịch thú vị', 'onTV', 0, 'thu'],
    [29, 'Lễ hội ở Nhật Bản', 'onTV', 0, 'baocao'], [30, 'Ngày hội', 'onTV', 0, 'baocao'], [31, '', 'onTV', 0, 'baocao'], [32, '', 'onTV', 0, 'baocao'],
  ];
  const L = [];
  function push(tap, row) {
    const [n, doc, kt, ok, viet] = row; const cd = tap === 1 ? Math.ceil(n / 8) : 4 + Math.ceil(n / 8);
    L.push({ id: `V${tap}-${n}`, tap, n, cd, doc: doc || 'Bài đọc theo SGK', kt, ktOk: !!ok, viet, tuan: (tap === 1 ? 0 : 18) + Math.ceil(n / 2) + (n > 16 ? 1 : 0) });
  }
  function onTap(tap, kind, after, ten, kts) { L.push({ id: `V${tap}-${kind}`, tap, n: null, on: true, cd: tap === 1 ? (after <= 16 ? 2 : 4) : (after <= 16 ? 6 : 8), doc: ten, kts, viet: null, tuan: (tap === 1 ? 0 : 18) + (after <= 16 ? 9 : 18) }); }
  T1.slice(0, 16).forEach(r => push(1, r)); onTap(1, 'GK', 16, 'Ôn tập và đánh giá giữa học kì I', ['danhtu', 'dtchung', 'dongtu']);
  T1.slice(16).forEach(r => push(1, r)); onTap(1, 'CK', 32, 'Ôn tập và đánh giá cuối học kì I', ['nhanhoa', 'tinhtu', 'gachngang', 'tonghop']);
  T2.slice(0, 16).forEach(r => push(2, r)); onTap(2, 'GK', 16, 'Ôn tập và đánh giá giữa học kì II', ['cau', 'trangngu']);
  T2.slice(16).forEach(r => push(2, r)); onTap(2, 'CK', 32, 'Ôn tập và đánh giá cuối năm học', ['tonghop', 'cau', 'trangngu', 'ngoacdon', 'onTV']);

  /* ---------- 5. Đọc hiểu: chiến lược dùng chung cho mọi bài đọc ---------- */
  const DOC = {
    b: ['Lần 1 — BA MẸ ĐỌC MẪU (hoặc con nghe), con dò theo bằng ngón tay.', 'Lần 2 — CON ĐỌC TO từng đoạn. Từ nào khó, khoanh bút chì, đọc lại 3 lần.', 'Lần 3 — Đọc thầm, trả lời 3 câu hỏi vàng bên dưới.', 'Làm câu hỏi trong SGK: đọc câu hỏi → tìm đoạn chứa câu trả lời → gạch chân → trả lời thành câu đầy đủ.'],
    vang: ['Bài đọc nói về AI (hoặc cái gì)?', 'Chuyện gì xảy ra / Tác giả tả điều gì?', 'Con thích chi tiết nào nhất? Vì sao?'],
  };

  function genLesson(l, k) {
    const out = []; const { shuffle, fromBank, mc } = W.GV.LIB;
    const kts = l.kts || [l.kt];
    const pool = []; kts.forEach(key => (KT[key] ? KT[key].bank : []).forEach(b => pool.push(b)));
    shuffle(pool).slice(0, Math.max(2, k - 1)).forEach(b => out.push(fromBank(b)));
    if (l.viet) { const v = VIET[l.viet]; out.push(mc(`Bài viết "${v.ten}" — phần MỞ ĐẦU cần làm gì?`, v.dan[0].replace(/^[^:]*:\s*/, ''), shuffle(Object.values(VIET).filter(x => x !== v).map(x => x.dan[0].replace(/^[^:]*:\s*/, ''))), { hint: 'Xem lại dàn ý của dạng bài này.', exp: v.dan[0] })); }
    else out.push(fromBank(W.GV.LIB.pick(VIET_BANK)));
    return out.slice(0, k);
  }
  W.GV = Object.assign(W.GV || {}, { TV: { CD, L, KT, VIET, DOC, gen: genLesson } });
})(window);
