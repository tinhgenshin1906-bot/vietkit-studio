# Vietnam 2026 E-Commerce, Waybill & Tax SDK (Zero-Dependency ES Module)

Thư viện JavaScript/ESM gọn nhẹ (MIT) phục vụ lập trình viên & shop online tại Việt Nam năm 2026:
1. **`calculatePit2026(taxableIncomeVnd)`**: Tính thuế TNCN biểu thuế lũy tiến **5 bậc mới** theo **Luật 109/2025/QH15** (`5% / 10% / 20% / 30% / 35%`, ngưỡng `10 / 30 / 60 / 100 triệu`).
2. **`calculateShopeeNetProfit2026(...)`**: Tính lãi ròng thực nhận sau phí thanh toán 4.91%, phí sàn, thuế TMĐT 1.5% và **ROAS hòa vốn**.
3. **`detectVnCarrier(waybill)`**: Tự nhận diện hãng vận chuyển từ mã vận đơn (`SPX`, `TikTok Shop`, `Lazada LEX`, `GHN`, `GHTK`, `J&T`, `Viettel Post`).

## Ứng dụng trực tuyến sử dụng bộ SDK này
- **VietPack Cam Pro (Quay Video Đóng Hàng Chống Bom Hàng 30fps SHA-256):** https://tinhgenshin1906-bot.github.io/vietkit-studio/vietpack-cam/
- **Công cụ Tính Lương Gross–Net 2026 miễn phí:** https://tinhgenshin1906-bot.github.io/vietkit-studio/tinh-luong-gross-net.html
- **Công cụ Tính Lãi Lỗ Shopee / TikTok 2026 miễn phí:** https://tinhgenshin1906-bot.github.io/vietkit-studio/tinh-lai-lo-shopee.html
