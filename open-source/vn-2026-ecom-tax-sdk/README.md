# Vietnam 2026 E-Commerce, Waybill & Tax SDK (Zero-Dependency ES Module)

Thư viện JavaScript/ESM gọn nhẹ (MIT) phục vụ lập trình viên & shop online tại Việt Nam năm 2026:
1. **`calculatePit2026(taxableIncomeVnd)`**: Tính thuế TNCN biểu thuế lũy tiến **5 bậc mới** theo **Luật 109/2025/QH15** (`5% / 10% / 20% / 30% / 35%`, ngưỡng `10 / 30 / 60 / 100 triệu`).
2. **`calculateShopeeNetProfit2026(...)`**: Tính lãi ròng thực nhận sau phí thanh toán 4.91%, phí sàn, thuế TMĐT 1.5% và **ROAS hòa vốn**.
3. **`detectVnCarrier(waybill)`**: Tự nhận diện hãng vận chuyển từ mã vận đơn (`SPX`, `TikTok Shop`, `Lazada LEX`, `GHN`, `GHTK`, `J&T`, `Viettel Post`).
4. **`calculateAnnualPit2026Refund(...)`**: Ước tính tiền **Hoàn Thuế TNCN 2026** khi đầu năm tạm khấu trừ theo biểu cũ 7 bậc (`11tr/4,4tr`) và quyết toán theo Luật `109/2025/QH15` (`15,5tr/6,2tr`, 5 bậc).
5. **`calculateHouseholdBusinessTax2026(...)`**: Tính thuế **Hộ kinh doanh 2026** theo **Nghị định `141/2026/NĐ-CP`** (ngưỡng miễn thuế `1 tỷ/năm`), **Nghị quyết `198/2025/QH15`** (lệ phí môn bài `0đ`) và giảm 30% TNCN.

## Ứng dụng trực tuyến sử dụng bộ SDK này
- **VietPack Cam Pro (Quay Video Đóng Hàng Chống Bom Hàng 30fps SHA-256):** https://tinhgenshin1906-bot.github.io/vietkit-studio/vietpack-cam/
- **Công cụ Tính Hoàn Thuế TNCN 2026 & Thuế Thưởng Tết 2027:** https://tinhgenshin1906-bot.github.io/vietkit-studio/quyet-toan-hoan-thue-2026-thuong-tet.html
- **Công cụ Tính Thuế Hộ Kinh Doanh 2026 (Ngưỡng 1 Tỷ/Năm):** https://tinhgenshin1906-bot.github.io/vietkit-studio/tinh-thue-ho-kinh-doanh-2026.html
- **Công cụ Tính Lương Gross–Net 2026 miễn phí:** https://tinhgenshin1906-bot.github.io/vietkit-studio/tinh-luong-gross-net.html
- **Công cụ Tính Lãi Lỗ Shopee / TikTok 2026 miễn phí:** https://tinhgenshin1906-bot.github.io/vietkit-studio/tinh-lai-lo-shopee.html
- **Dịch vụ tự động hóa vận hành 48h (490k–1.490k):** https://tinhgenshin1906-bot.github.io/vietkit-studio/dich-vu-tu-dong-hoa-48h.html
