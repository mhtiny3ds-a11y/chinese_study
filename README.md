# ZhùLǐ 助理 — Nghe nói tiếng Trung để lên Trưởng nhóm → Trợ lý Giám đốc

Web app học tiếng Trung **miễn phí** cho người đi làm ở công ty, nhà máy có sếp người Trung Quốc, hướng tới vị trí từ **Trưởng nhóm** đến **Trợ lý Giám đốc**. Lộ trình **24 tuần, 50 phút mỗi ngày** (20 phút sáng + 30 phút tối).

Giai đoạn đầu chỉ học **nghe – nói bằng pinyin**, chưa bắt đọc viết chữ Hán. Khi đã có phản xạ, bật *Tôi → Hiện chữ Hán* để học chữ và gõ câu bằng bộ gõ Pinyin.

- Trang giới thiệu: <https://mhtiny3ds-a11y.github.io/chinese_study/>
- Web app: <https://mhtiny3ds-a11y.github.io/chinese_study/app/>

## Lộ trình
Mỗi bài đi từ dễ đến khó: **từ vựng → cụm từ → câu ngắn → hội thoại đơn giản**.

| Giai đoạn | Tuần | Nội dung |
|---|---|---|
| 🎧 Nghe & nói từ đầu tiên | 1–6 | Thanh điệu & chào hỏi, giới thiệu bản thân, số đếm, giờ giấc, công ty & chức vụ, nơi chốn trong công ty |
| 🧩 Cụm từ & câu ngắn hằng ngày | 7–12 | Đi làm & tăng ca, ăn trưa, hỏi đường, nhận việc, xin nghỉ, gọi điện & nhắn tin |
| 💬 Hội thoại đơn giản ở nơi làm việc | 13–18 | Báo việc xong chưa, số lượng sản xuất, an toàn, chất lượng, trưởng nhóm phân công, đón khách |
| 🎯 Trưởng nhóm → Trợ lý Giám đốc | 19–24 | Báo cáo ngắn, xếp lịch hẹn & công tác cho sếp, truyền đạt lời sếp, xử lý việc phát sinh, phỏng vấn |

24 bài · ~330 từ + 144 cụm từ · 120 câu ngắn · 24 hội thoại · 13 tình huống "Tập nói".

## Tính năng
- **Hôm nay**: buổi sáng (ôn thẻ + nói theo bài hôm trước) và buổi tối (từ & cụm từ → luyện tai → nói theo câu ngắn → tự nói câu → hội thoại → tập nói).
- **Chấm phát âm theo âm**: so pinyin của câu máy nghe được với câu mẫu (thư viện `pinyin-pro`), bỏ qua dấu câu, chấp nhận chữ đồng âm, đổi số 3/12… thành chữ, không trừ điểm khi máy lặp chữ. Xanh = đúng, vàng = đúng âm nhưng lệch thanh, đỏ = máy chưa nghe ra.
- **Ôn tập** lặp lại ngắt quãng (1 → 2 → 4 → 7 → 15 → 30 → 60 ngày).
- **Tập nói**: 13 tình huống thường ngày mở dần theo tuần; lời nhắc để luyện với ChatGPT / Claude / Gemini (AI chỉ dùng pinyin, câu ngắn theo trình độ).
- **Công cụ**: bảng Pinyin, quiz biến điệu, luyện số/giờ, từ vựng, sổ câu tự đặt.
- **Tài khoản**: Google hoặc email (Firebase Auth), dữ liệu ở Firestore `users/{uid}`; hoặc học ở chế độ khách (localStorage). Sao lưu/khôi phục JSON, lịch nhắc `.ics`, PWA, giao diện sáng/tối.

## Cài Firebase (để bật đăng nhập)
Làm theo [`firebase/HUONG-DAN-FIREBASE.md`](firebase/HUONG-DAN-FIREBASE.md). Dự án đang dùng: `zhuli-cc514` (cấu hình trong `app/js/firebase-config.js`).

## Cấu trúc
```
index.html                 trang giới thiệu (landing)
app/index.html             web app
app/js/data.js             nội dung 24 tuần, tình huống tập nói, bảng Pinyin
app/js/zh.js               giọng đọc, nhận giọng nói, số → chữ Hán, chấm phát âm theo pinyin
app/js/app.js              giao diện, hoạt động học, đăng nhập, đồng bộ
app/js/cloud.js            Firebase Auth + Firestore (ES module)
app/js/firebase-config.js  cấu hình Firebase
app/vendor/firebase.js     Firebase JS SDK đóng gói sẵn (Apache-2.0)
app/vendor/pinyin-pro.js   pinyin-pro 3.29.5 — chữ Hán → pinyin để chấm phát âm (MIT)
firebase/                  quy tắc bảo mật + hướng dẫn
```
Font Baloo 2 & Nunito: SIL Open Font License 1.1 (`OFL-fonts.txt`).
