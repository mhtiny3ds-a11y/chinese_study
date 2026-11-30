# Cài đặt Firebase cho ZhùLǐ 助理

Làm một lần, khoảng 15 phút. Gói **Spark (miễn phí)** là đủ, không cần thẻ thanh toán.

Chưa làm các bước này thì app vẫn học đầy đủ ở chế độ **"Học ngay trên máy này"** (lưu trong trình duyệt), chỉ chưa có nút đăng nhập & đồng bộ đám mây.

## Bước 1. Tạo dự án
1. Mở <https://console.firebase.google.com> → **Create a project**, đặt tên `zhuli` (hoặc tên bạn thích).
2. Google Analytics: **tắt** → **Create project**.

## Bước 2. Đăng ký web app và lấy cấu hình
1. Ở **Project Overview**, bấm biểu tượng **`</>` (Web)**, nickname `ZhuLi`. **Không** tích Firebase Hosting → **Register app**.
2. Chép đoạn `const firebaseConfig = { ... }` để dùng ở Bước 5. Các giá trị này không phải mật khẩu — dữ liệu được bảo vệ bằng quy tắc ở Bước 4.

## Bước 3. Bật đăng nhập
1. **Build → Authentication → Get started** → tab **Sign-in method**:
   - **Google** → Enable → chọn support email → Save.
   - **Email/Password** → bật dòng đầu → Save.
2. Tab **Settings → Authorized domains → Add domain**: thêm `mhtiny3ds-a11y.github.io` (`localhost` có sẵn).
3. (Nên làm) **Templates** → ✏️ → Template language: **Vietnamese**. **Project settings → Public-facing name**: `ZhùLǐ`.

## Bước 4. Tạo Firestore
1. **Build → Firestore Database → Create database** → Standard edition → Location **`asia-southeast1 (Singapore)`** → **Start in production mode**.
2. Tab **Rules**: xóa hết, dán toàn bộ [`firestore.rules`](firestore.rules) → **Publish**.

## Bước 5. Gắn cấu hình vào app
- **Gửi đoạn `firebaseConfig` cho Claude** để cập nhật và đẩy lên GitHub, hoặc
- Tự sửa trên GitHub: mở `app/js/firebase-config.js` → ✏️ → thay `window.FIREBASE_CONFIG = null;` bằng:

  ```js
  window.FIREBASE_CONFIG = {
    apiKey: "…",
    authDomain: "….firebaseapp.com",
    projectId: "…",
    storageBucket: "…",
    messagingSenderId: "…",
    appId: "…"
  };
  ```
  → **Commit changes**. 1–2 phút sau trang học có nút **Tiếp tục với Google**.

## Kiểm tra
Mở `https://mhtiny3ds-a11y.github.io/chinese_study/app/`, đăng nhập, học một bài. Firebase Console → Firestore → Data thấy collection `users` là đã chạy. Tiến độ đã học ở chế độ khách trên máy đó được tự đưa lên tài khoản.

## Giới hạn gói miễn phí
50.000 lượt đọc, 20.000 lượt ghi mỗi ngày, 1 GB dữ liệu — dư cho hàng trăm người học. App gom ghi (tối đa ~1 lần/phút khi đang học).

## Thử trên máy với bộ giả lập
`npx firebase emulators:start --only firestore,auth --project demo-zhuli`, chạy `python3 -m http.server 8000`, mở `http://localhost:8000/app/?emu=1`.
