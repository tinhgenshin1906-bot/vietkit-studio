# VietQR SePay → Google Sheets Starter (Google Apps Script — MIT)

Mã nguồn mở gọn nhẹ giúp nhận Webhook biến động số dư từ **SePay** thẳng vào **Google Sheets** không tốn tiền thuê server (`0đ/tháng`).

## Dùng ngay bản Lite (Miễn phí)
1. Mở Google Sheets → **Extensions → Apps Script** → dán nội dung [`Code.lite.gs`](./Code.lite.gs).
2. Đổi `REPLACE_WITH_YOUR_SECRET` thành khóa bí mật của bạn.
3. **Deploy → Web App** (`Execute as: Me`, `Who has access: Anyone`) và dán URL kèm `?secret=...` vào trang cấu hình Webhook SePay.

## So sánh bản Lite (MIT) vs. VietAutoPay Sheet Engine Pro (`299.000đ`)

| Tính năng | Bản Lite (Repo này) | VietAutoPay Pro (`299k`) |
| :--- | :---: | :---: |
| Nhận Webhook SePay ghi vào Google Sheets | ✅ | ✅ |
| Hỗ trợ song song cả **SePay & Casso** | ❌ | ✅ |
| Khóa đồng thời `LockService` chống lỗi Race Condition | ❌ | ✅ |
| Chống xử lý lặp giao dịch (Idempotency `WebhookLogs`) | ❌ | ✅ |
| Tự đối khớp mã đơn, cảnh báo chuyển thiếu (`PARTIAL_PAID`) | ❌ | ✅ |
| Tự gửi Email HTML bàn giao file + Báo Telegram sau 3s | ❌ | ✅ |
| Kèm trang `checkout.html` sinh VietQR & tự mở khóa link | ❌ | ✅ |

- **Chạy thử Live Sandbox:** https://tinhgenshin1906-bot.github.io/vietkit-studio/vietautopay-demo.html
- **Nhận trọn bộ bản Pro (`299k`) / Đặt setup chạy thực tế trong 48h (`790k`):** https://tinhgenshin1906-bot.github.io/vietkit-studio/index.html?buy=FLAGSHIP-VIETAUTOPAY
