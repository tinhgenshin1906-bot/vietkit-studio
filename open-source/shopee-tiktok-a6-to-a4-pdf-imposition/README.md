# Shopee / TikTok A6-to-A4 Shipping Label PDF Imposition (MIT — Vector-Preserving)

ES Module gọn nhẹ giúp ghép **4 tem vận đơn khổ A6** (Shopee, TikTok Shop, Lazada, GHN, GHTK) vào **1 tờ A4 (lưới 2×2 — tiết kiệm 75% giấy in)** bằng `pdf-lib` mà vẫn giữ nguyên đồ họa vector mã vạch (không rasterize làm mờ barcode), kèm kẻ đường cắt đứt nét, đánh số thứ tự `#01/N` và tự chuyển đổi ASCII an toàn cho dòng nhắc khách quay video mở hàng.

## Sử dụng nhanh (Node.js hoặc Browser)
```js
import * as PDFLib from 'pdf-lib';
import { imposeLabelsToA4 } from './index.mjs';

const res = await imposeLabelsToA4(PDFLib, [shopeePdfBytes, tiktokPdfBytes], {
  layout: '4up', // '4up' | '2up' | '6up' | 'a6'
  marginMm: 6,
  drawCutLines: true,
  drawOrderNumbers: true,
});
console.log(res.inputLabels, res.outputSheets, res.paperSavedPct + '%');
```

## Trải nghiệm trực tiếp 100% Offline & Quy trình chống bom hàng hoàn chỉnh
- **Mở công cụ Ghép 4 Tem A6 → A4 (có nút tạo 8 tem mẫu test ngay):** https://tinhgenshin1906-bot.github.io/vietkit-studio/ghep-4-tem-van-don-a6-len-a4.html
- **Bước 2 — Quay Video Đóng Hàng Quét Chính Mã Vạch Trên Tem (VietPack Cam Pro 30fps SHA-256):** https://tinhgenshin1906-bot.github.io/vietkit-studio/vietpack-cam/
- **Combo Chủ Shop Toàn Diện 2026 (`349k`) & Setup Kho Đa Bàn 48h (`1.490k`):** https://tinhgenshin1906-bot.github.io/vietkit-studio/dich-vu-tu-dong-hoa-48h.html
