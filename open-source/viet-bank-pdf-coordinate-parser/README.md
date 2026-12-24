# Vietnam Bank Statement PDF Coordinate Parser (MIT Starter)

Hàm lõi gom cụm tọa độ `(X, Y)` cho `pdfjs-dist` và chuẩn hóa số tiền VNĐ (`1,250,000` / `1.250.000` / `1,250,000.00`) khi bóc tách sao kê ngân hàng PDF phía máy khách (100% offline).

## So sánh bản Starter (MIT) vs. VietSaoKe Pro (`149k` PRO / `399k` Full Source)

| Tính năng | Starter (Repo này) | VietSaoKe Pro (`149k` / `399k`) |
| :--- | :---: | :---: |
| Gom tọa độ `(X, Y)` & chuẩn hóa số tiền VNĐ | ✅ | ✅ |
| PDF.js Web Worker đóng gói offline (0 upload server) | ❌ | ✅ |
| Nối diễn giải tiếng Việt đa dòng + lọc header trang kế tiếp | ❌ | ✅ |
| Đối soát số dư toán học từng dòng (`prev + Thu - Chi = Số dư`) | ❌ | ✅ |
| Phân loại 10 nhóm kế toán + Biểu đồ dòng tiền Canvas | ❌ | ✅ |
| Xuất Excel 3 sheet `.xlsx` chuẩn MISA + Sinh PDF mẫu 2 trang | ❌ | ✅ |

- **Trải nghiệm trực tiếp 100% Offline (có nút tạo PDF mẫu 2 trang):** https://tinhgenshin1906-bot.github.io/vietkit-studio/vietsaoke-pro/
- **Mua Bản PRO Kế Toán (`149k`) / Full Source Code React+TS (`399k`):** https://tinhgenshin1906-bot.github.io/vietkit-studio/index.html?buy=FLAGSHIP-VIETSAOKE-PRO
