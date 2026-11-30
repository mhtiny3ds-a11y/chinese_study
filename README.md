# ZhùLǐ 助理 — Tiếng Trung cho Trợ lý Giám đốc Kỹ thuật & Vận hành

Web app học tiếng Trung **miễn phí** cho người đi làm hướng tới vị trí Trợ lý Giám đốc Kỹ thuật / Vận hành tại nhà máy hoặc công ty xây dựng Trung Quốc (FDI). Lộ trình **24 tuần, 50 phút mỗi ngày** (20 phút sáng + 30 phút tối).

- Trang giới thiệu: <https://mhtiny3ds-a11y.github.io/chinese_study/>
- Web app: <https://mhtiny3ds-a11y.github.io/chinese_study/app/>

Giao diện kế thừa **Lumi English** (một cột kiểu ứng dụng, thẻ bo tròn, thanh tab dưới, bản đồ lộ trình). Landing page, đăng nhập (Google / email) và lưu trữ **Firebase** theo cách của **Sport Share**.

## Lộ trình
| Giai đoạn | Tuần | Nội dung |
|---|---|---|
| 🎧 Pinyin & phản xạ tai | 1–4 | Thanh điệu, thanh mẫu, vận mẫu, biến điệu 不/一, số đếm, tiền tệ, đơn vị đo, ngày giờ, cài bàn phím Pinyin |
| 📋 Điều phối công việc | 5–10 | 安排 负责 配合 落实 确认 · 按时 延期 滞后 加快 交付 · 目前情况 原因 解决方案 需要审批 · họp giao ban · giấy tờ |
| 🏗️ Kỹ thuật · Xây dựng · Nhà máy | 11–18 | Bản vẽ, kết cấu thép & nền móng, hoàn thiện/nghiệm thu/an toàn, nhà xưởng & thiết bị, điện nước & PCCC, QA/QC, mua hàng & nhà thầu phụ, vật tư & chi phí |
| 🎯 Dịch họp & ứng tuyển | 19–24 | Nghe – tóm tắt 3 ý, giải trình chậm tiến độ, đổi vật tư, kiểm tra PCCC, 5S/ISO/thủ tục FDI, 企业微信 · 钉钉 · WPS, phỏng vấn |

24 bài · 321 thuật ngữ · 120 câu mẫu · 24 hội thoại · 8 tình huống "Phòng họp".

## Tính năng
- **Hôm nay**: kế hoạch buổi sáng (ôn thẻ + shadowing bài hôm trước) và buổi tối (bài mới → luyện tập → shadowing → gõ câu → hội thoại → Phòng họp), vòng phút học, chuỗi ngày, biểu đồ 7 ngày.
- **Mỗi bài**: thẻ từ có giọng đọc, luyện tập 10 câu (nghe–chọn, dịch, gõ pinyin có kiểm tra thanh, sắp xếp câu, cặp âm dễ nhầm), shadowing + chấm phát âm bằng micro, gõ câu bằng bộ gõ Pinyin, hội thoại đóng vai, tóm tắt 3 ý (giai đoạn 4), lời nhắc AI.
- **Ôn tập** lặp lại ngắt quãng (1 → 2 → 4 → 7 → 15 → 30 → 60 ngày).
- **Phòng họp**: 8 tình huống thật với 王总; chép lời nhắc để luyện với ChatGPT / Claude / Gemini.
- **Công cụ**: bảng Pinyin, quiz biến điệu, luyện số/tiền/đơn vị/ngày giờ, từ điển ngành, sổ câu tự đặt.
- **Tài khoản**: Google hoặc email (Firebase Auth), dữ liệu ở Firestore `users/{uid}`; hoặc học ở chế độ khách (localStorage) — đăng nhập sau sẽ đưa tiến độ lên đám mây. Sao lưu/khôi phục file JSON, lịch nhắc `.ics`, PWA cài lên màn hình chính, giao diện sáng/tối.

## Cài Firebase (để bật đăng nhập)
Làm theo [`firebase/HUONG-DAN-FIREBASE.md`](firebase/HUONG-DAN-FIREBASE.md), rồi dán cấu hình vào `app/js/firebase-config.js`. Chưa cấu hình thì app chạy chế độ "trên máy này".

## Cấu trúc
```
index.html                 trang giới thiệu (landing)
app/index.html             web app
app/js/data.js             nội dung 24 tuần, tình huống họp, bảng Pinyin
app/js/zh.js               giọng đọc, nhận giọng nói, số → chữ Hán, so pinyin / so câu
app/js/app.js              giao diện, hoạt động học, đăng nhập, đồng bộ
app/js/cloud.js            Firebase Auth + Firestore (ES module)
app/js/firebase-config.js  cấu hình Firebase
app/vendor/firebase.js     Firebase JS SDK đóng gói sẵn (Apache-2.0)
firebase/                  quy tắc bảo mật + hướng dẫn
```
Font Baloo 2 & Nunito: SIL Open Font License 1.1 (`OFL-fonts.txt`).
