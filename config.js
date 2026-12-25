// Cấu hình trung tâm VietKit Studio (v3.0 — 3 Flagship Production + 8 Hệ Thống Full-Stack + Dịch Vụ 48h)
window.VIETKIT_CONFIG = {
  brandName: "VietKit Studio",
  tagline: "3 hệ thống Production (VietPack Cam, VietSaoKe, VietAutoPay), 10 công cụ web miễn phí & dịch vụ tự động hóa 48h cho Shop & SME Việt",
  contactEmail: "tinhgenshin1906@gmail.com",
  bank: {
    id: "VCB",
    bin: "970436",
    name: "Vietcombank",
    accountNo: "1031183832",
    accountName: "NGUYEN TRONG TINH",
    fallbackQr: "vietqr-vcb.png"
  },
  products: [
    {
      id: "COMBO-SHOP-TOAN-DIEN",
      code: "CBSH",
      category: "service",
      badge: "Tiết kiệm 148k • Bộ 3 Vũ Khí Chủ Shop TMĐT 2026",
      title: "Combo Chủ Shop Toàn Diện 2026: VietPack Cam PRO + Extension + VietSaoKe PRO + Excel Shop 50 SKU",
      summary: "Trọn bộ công cụ tăng lợi nhuận & chống thất thoát cho chủ shop Shopee/TikTok/Lazada mua 1 lần dùng trọn đời (0đ phí tháng): quay đóng hàng SHA-256 + Extension tính lãi + chuyển sao kê PDF sang Excel không giới hạn + bảng tính lãi lỗ 50 SKU.",
      price: 349000,
      comparePrice: 497000,
      demoUrl: "vietpack-cam/index.html",
      deliverables: [
        "Bản quyền trọn đời VietPack Cam PRO (không giới hạn máy) + Chrome Extension Seller Guard MV3",
        "Bản quyền trọn đời VietSaoKe PRO xuất Excel 3 sheet không giới hạn số trang PDF sao kê",
        "Tặng kèm Bộ Excel & Google Sheets Quản Lý Lãi Lỗ Shop Online 50 SKU (1.314 công thức)"
      ],
      status: "available"
    },
    {
      id: "COMBO-FLAGSHIP-DEV",
      code: "CBFD",
      category: "code",
      badge: "Tiết kiệm 307k • Trọn 3 Mã Nguồn Flagship Production",
      title: "Combo Full Source Code 3 Hệ Thống Production: VietPack Cam Pro + VietSaoKe Pro + VietAutoPay",
      summary: "Dành cho lập trình viên, freelancer & agency muốn sở hữu toàn bộ 3 mã nguồn kiến trúc Production sâu nhất của VietKit Studio: React 18/TS Canvas 30fps + Chrome Ext MV3 + PDF.js Offline + Node TS SePay Webhook + Google Apps Script LockService.",
      price: 890000,
      comparePrice: 1197000,
      demoUrl: "dich-vu-tu-dong-hoa-48h.html",
      deliverables: [
        "Full Monorepo VietPack Cam Pro (Web React/TS + Chrome Ext MV3 + Node TS Sync/SePay + Docker + Word)",
        "Full Source VietSaoKe Pro (React 18/TS + PDF.js Offline Worker + SheetJS 3 Sheet + Word)",
        "Full Code VietAutoPay Sheet Engine (Apps Script SePay/Casso LockService + Telegram + Checkout HTML)"
      ],
      status: "available"
    },
    {
      id: "FLAGSHIP-VIETPACK-PRO",
      code: "VPKC",
      category: "code",
      badge: "Flagship Production • React/TS + Chrome Ext + Docker",
      title: "VietPack Cam Pro — Full Source Code Hệ Thống Quay Video Đóng Hàng + Chrome Extension + SePay Webhook",
      summary: "Kiến trúc Production 3 lớp: Web Studio (React 18 + TypeScript + Vite + Tailwind + Canvas 30fps đóng dấu SHA-256 & quét súng USB/QR) + Chrome Extension MV3 (Shopee/TikTok) + Node TS Warehouse Sync API, Webhook SePay cấp Key HMAC, SQL Server/PostgreSQL & Docker.",
      price: 499000,
      comparePrice: 890000,
      demoUrl: "vietpack-cam/index.html",
      deliverables: [
        "Full Monorepo React 18/TS + Tailwind v4 + Chrome Extension Manifest V3 (banhang.shopee.vn & TikTok)",
        "Backend Node.js TypeScript: Đồng bộ đa bàn chống trùng mã, SePay VietQR Webhook tự cấp License HMAC-SHA256",
        "Script SQL Server (SSMS), PostgreSQL, Docker Compose & bộ Automated Tests (npm test pass 100%)"
      ],
      status: "available"
    },
    {
      id: "VIETPACK-SHOP-PRO",
      code: "VPKS",
      category: "service",
      badge: "Chủ Shop Shopee/TikTok • Mua 1 Lần Dùng Trọn Đời",
      title: "Bản Quyền Kho VietPack Cam PRO + Chrome Extension Tính Lãi 2026 (0 Phí Tháng)",
      summary: "Tiết kiệm 1,8–3,6 triệu/năm so với phần mềm thu phí tháng: quay video đóng hàng tự quét súng USB/QR, đóng dấu thời gian mili-giây & mã SHA-256 chống cắt ghép, tự lưu ổ cứng theo ngày & xuất Biên bản khiếu nại PDF nộp sàn.",
      price: 249000,
      comparePrice: 490000,
      demoUrl: "vietpack-cam/index.html",
      deliverables: [
        "Mã License Key PRO (HMAC-SHA256) tắt watermark vĩnh viễn cho toàn bộ máy tính trong kho",
        "Gói Chrome/Edge Extension VietPack Seller Guard cài 1 phút tính lãi ròng & mở quay 1 bấm từ Shopee/TikTok",
        "Hướng dẫn setup súng quét USB 200k & quy trình thắng khiếu nại hàng rỗng/thiếu hàng"
      ],
      status: "available"
    },
    {
      id: "FLAGSHIP-VIETSAOKE-PRO",
      code: "VSKC",
      category: "code",
      badge: "Mới • React 18/TS + PDF.js Offline + SheetJS",
      title: "VietSaoKe Pro — Full Source Code Bóc Tách Sao Kê Ngân Hàng PDF Sang Excel 3 Sheet (100% Offline)",
      summary: "Thuật toán gom tọa độ (X, Y) PDF.js xử lý cục bộ 100% (0 upload server): nối diễn giải đa dòng, kiểm tra đối soát số dư toán học tự động (prev + Thu - Chi = Số dư), phân loại 10 nhóm kế toán & xuất Excel 3 sheet (.xlsx) chuẩn MISA.",
      price: 399000,
      comparePrice: 690000,
      demoUrl: "vietsaoke-pro/index.html",
      deliverables: [
        "Full Source Code React 18 + TypeScript + Vite 6 + Tailwind v4 + PDF.js Web Worker offline",
        "Bộ thuật toán bóc tách đa ngân hàng VN (VCB, MB, TCB, ACB, BIDV, VTB) + Đối soát số dư tự động",
        "Trình sinh file PDF sao kê mẫu nhị phân (%PDF-1.4) + Xuất Excel 3 sheet chuẩn kế toán (.xlsx)"
      ],
      status: "available"
    },
    {
      id: "VIETSAOKE-LICENSE-PRO",
      code: "VSKS",
      category: "service",
      badge: "Kế Toán & Chủ Shop • Quyết Toán 2026–2027",
      title: "Bản Quyền VietSaoKe PRO Trọn Đời — Xuất Excel Không Giới Hạn Hàng Nghìn Trang PDF",
      summary: "Dành cho Kế toán, Shop TMĐT & Doanh nghiệp cần chuyển sao kê PDF nhiều trăm trang sang Excel sạch ngay trên máy tính (tuyệt đối bảo mật không gửi dữ liệu lên server lạ). Mua 1 lần dùng mãi mãi.",
      price: 149000,
      comparePrice: 299000,
      demoUrl: "vietsaoke-pro/index.html",
      deliverables: [
        "Mã Key PRO mở khóa xuất không giới hạn số dòng & hàng nghìn trang PDF sang Excel (.xlsx)",
        "Tự động phân loại 10 nhóm dòng tiền (COD Sàn, Ads, NCC, Lương, Thuế...) & báo lệch số dư",
        "Hỗ trợ tinh chỉnh mẫu ngân hàng riêng qua Email nếu gặp định dạng đặc thù"
      ],
      status: "available"
    },
    {
      id: "FLAGSHIP-VIETAUTOPAY",
      code: "VAPY",
      category: "code",
      badge: "Apps Script • 0đ Tiền Server • SePay & Casso",
      title: "VietAutoPay Sheet Engine — Full Code Google Apps Script Đối Soát VietQR Tự Động + Telegram",
      summary: "Hệ thống bán hàng & giao sản phẩm số tự động 24/7 chạy 100% trên Google Sheets + Apps Script (0đ tiền thuê server): nhận Webhook SePay & Casso, khóa LockService chống xung đột, tự gửi Email bàn giao & bắn thông báo Telegram sau 3 giây.",
      price: 299000,
      comparePrice: 590000,
      demoUrl: "vietautopay-demo.html",
      deliverables: [
        "File Code.gs chuẩn Production (Menu 1 bấm khởi tạo 4 sheet, LockService, chống trùng TxId, phát hiện chuyển thiếu)",
        "Hỗ trợ song song SePay & Casso Webhook + lịch tự báo cáo doanh thu 21:00 qua Telegram",
        "Kèm trang Checkout HTML tự tạo mã VietQR động & tự mở khóa link tải sau 3 giây"
      ],
      status: "available"
    },
    {
      id: "SVC-WAREHOUSE-SETUP",
      code: "SVWHK",
      category: "service",
      badge: "Trọn Gói Kho TMĐT & SME • Bàn Giao 48–72h",
      title: "Triển Khai Trọn Bộ Hệ Thống Kho Đóng Hàng Đa Bàn + Tự Động Đối Soát VietQR & Sheets",
      summary: "Gói Done-For-You cho chủ kho Shopee/TikTok/doanh nghiệp: cài đặt VietPack Cam Pro không giới hạn máy + đồng bộ đa bàn chống trùng vận đơn + cấu hình súng quét USB + kết nối Webhook SePay/Casso vào Google Sheets & Telegram, tùy biến tên/logo riêng.",
      price: 1490000,
      comparePrice: 2400000,
      demoUrl: "dich-vu-tu-dong-hoa-48h.html",
      deliverables: [
        "Cài đặt hoàn chỉnh VietPack Cam Pro + Chrome Extension + Server đồng bộ đa bàn nội bộ (Docker/Windows)",
        "Tích hợp Webhook SePay/Casso đối soát đơn chuyển khoản vào Google Sheets + báo Telegram tự động 24/7",
        "Tùy biến logo/thương hiệu riêng, hướng dẫn nhân sự qua tài liệu/video & bảo hành kỹ thuật 30 ngày"
      ],
      status: "available"
    },
    {
      id: "SVC-SEPAY-AUTOMATION",
      code: "SVWH",
      category: "service",
      badge: "Dịch vụ Bàn Giao Chạy Thật • 48h",
      title: "Thiết Lập Tự Động Đối Soát VietQR (SePay/Casso) + Bot Telegram & Google Sheets",
      summary: "Giải pháp bàn giao chạy thực tế cho Shop/Chủ trọ/SaaS: khách chuyển khoản VietQR → tự động ghi nhận vào Google Sheets, bắn thông báo Telegram/Zalo trong 3 giây & tự gửi hóa đơn/file cho khách 24/7.",
      price: 790000,
      comparePrice: 1200000,
      demoUrl: "dich-vu-tu-dong-hoa-48h.html",
      deliverables: [
        "Cấu hình Webhook ngân hàng (SePay/Casso) chống trùng giao dịch (idempotent) chạy thực tế",
        "Tích hợp Google Apps Script / Telegram Bot báo đơn & xuất biên lai tự động",
        "Bàn giao toàn bộ mã nguồn, tài liệu vận hành & bảo hành kỹ thuật 30 ngày"
      ],
      status: "available"
    },
    {
      id: "CODE-COMBO-6-TOOLS",
      code: "CB6T",
      category: "code",
      badge: "Siêu hời • HTML/JS Thuần (0 Cài Server)",
      title: "Combo Full Source Code 6 Công Cụ Web VietQR & Tiện Ích Việt Nam",
      summary: "Trọn bộ 6 web app HTML5/CSS3/JS mở chạy thẳng trên trình duyệt: Phiếu thu trọ QR, Hợp đồng trọ PDF/Word, Chia tiền sân Pickleball QR, Menu QR, Tính lương 2026 & Lãi lỗ Shopee.",
      price: 59000,
      comparePrice: 129000,
      demoUrl: "chia-tien-san-vietqr.html",
      deliverables: [
        "6 bộ công cụ web hoàn chỉnh sạch đẹp + trang chủ điều hướng index.html",
        "Chạy ngay trên trình duyệt, đưa lên GitHub Pages/Netlify miễn phí trọn đời",
        "Hỗ trợ HTML5 Canvas xuất PNG 2x, in PDF chuẩn A4 & tải file Word .doc"
      ],
      status: "available"
    },
    {
      id: "NON-CODE-SO-HKD-2026",
      code: "HKD26",
      category: "excel",
      badge: "Mới 2026 • Chuẩn TT88/2021 & NĐ 141/2026 (1 Tỷ)",
      title: "Bộ 5 Sổ Kế Toán Hộ Kinh Doanh Chuẩn TT88 & Theo Dõi Ngưỡng Miễn Thuế 1 Tỷ/Năm 2026 (Excel & Sheets)",
      summary: "6 sheet liên kết 1.114 công thức tự động (0 VBA — chạy mượt cả Excel & Google Sheets): Dashboard theo dõi ngưỡng miễn thuế 1 tỷ/năm (NĐ 141/2026), Sổ S1-HKD doanh thu & thuế sàn trừ hộ, S3-HKD chi phí SXKD, S6-HKD quỹ tiền mặt, S7-HKD tiền gửi ngân hàng (dán thẳng từ VietSaoKe Pro).",
      price: 119000,
      comparePrice: 229000,
      demoUrl: "xem-truoc-so-ke-toan-hkd-2026.html",
      deliverables: [
        "File Excel & Google Sheets chuẩn Thông tư 88/2021/TT-BTC gồm 6 sheet & 1.114 công thức tự động (300 dòng mở sẵn)",
        "Tự động cảnh báo ngưỡng miễn thuế 1 tỷ/năm, lệ phí môn bài 0đ & tính số thuế sàn Shopee/TikTok trừ thừa xin hoàn",
        "Kèm tài liệu hướng dẫn Word (.docx) 5 phút & Checklist 4 bước lập hồ sơ hoàn thuế sàn TMĐT"
      ],
      status: "available"
    },
    {
      id: "NON-CODE-TAICHINH-2027",
      code: "TC27",
      category: "excel",
      badge: "Mới • Dân Văn Phòng & Gia Đình",
      title: "File Excel & Sheets Quản Lý Tài Chính Cá Nhân, Quỹ Tết 2027 & Thuế TNCN 2026",
      summary: "5 sheet công thức tự động 100%: Dashboard 50/30/20, Bảng tính Lương Gross–Net chuẩn Luật Thuế TNCN 2026 (5 bậc 5/10/20/30/35%, 15,5tr/6,2tr), Sổ thu chi 12 tháng & Dự toán Tết 2027.",
      price: 59000,
      comparePrice: 119000,
      demoUrl: "xem-truoc-bo-excel-tro-va-shop.html#tet",
      deliverables: [
        "File Microsoft Excel (.xlsx) & tương thích Google Sheets gồm 5 sheet liên kết tự động",
        "Áp dụng chính xác Luật Thuế TNCN 109/2025/QH15 (5 bậc mới 2026)",
        "Bảng dự toán 10 hạng mục chi tiêu Tết 2027 & tiến độ quỹ tiết kiệm"
      ],
      status: "available"
    },
    {
      id: "NON-CODE-MAU-CHUTRO",
      code: "BMPT",
      category: "excel",
      badge: "Mới • Bộ 5 Biểu Mẫu Word In A4 Ngay",
      title: "Trọn Bộ 5 Biểu Mẫu Pháp Lý & Vận Hành Nhà Trọ Chuẩn Việt Nam 2026 (.DOCX)",
      summary: "Mở Word chỉnh sửa & in A4 dùng ngay: (1) Hợp đồng thuê trọ, (2) Biên bản bàn giao tài sản & điện nước, (3) Thanh lý hoàn cọc, (4) Nội quy PCCC dán tường, (5) Phiếu thông báo tiền phòng.",
      price: 49000,
      comparePrice: 99000,
      deliverables: [
        "File Word (.docx) chuẩn hành chính Việt Nam — sửa tên & in A4 trong 2 phút",
        "Đầy đủ điều khoản chống tranh chấp tiền cọc, điện nước & quy định PCCC mới",
        "Tặng kèm link dùng công cụ tạo phiếu thu VietQR miễn phí trọn đời"
      ],
      status: "available"
    },
    {
      id: "PT-EXCEL-PRO",
      code: "PTEX",
      category: "excel",
      badge: "Bán chạy • Giao ngay qua Email",
      title: "Bộ Bảng Tính Quản Lý Phòng Trọ Tự Động (Google Sheets & Excel)",
      summary: "Quản lý 5–50 phòng, tự động tính điện nước theo chỉ số cũ/mới, tạo mã VietQR tự động cho từng phòng, phiếu thu 1 chạm gửi Zalo & sổ thu chi 12 tháng.",
      price: 99000,
      comparePrice: 169000,
      demoUrl: "xem-truoc-bo-excel-tro-va-shop.html#tro",
      deliverables: [
        "File Google Sheets bản chuẩn (tự hiện ảnh mã VietQR trong ô cho cả 50 phòng)",
        "File Microsoft Excel (.xlsx) gồm 6 sheet & hơn 700 công thức tự động",
        "Tài liệu hướng dẫn sử dụng chi tiết trong 5 phút"
      ],
      status: "available"
    },
    {
      id: "SHOP-EXCEL-PRO",
      code: "SHEX",
      category: "excel",
      badge: "Đang mở bán • Giao ngay qua Email",
      title: "Bộ Bảng Tính Quản Lý Lãi Lỗ Shop Online (Shopee & TikTok Shop)",
      summary: "Theo dõi tới 50 SKU & 200 đơn/tháng, tự động trừ phí sàn từng kênh, thuế HKD 1,5%, chi phí hoàn hàng & Ads — nắm chính xác lãi ròng thực tế của shop.",
      price: 99000,
      comparePrice: 169000,
      demoUrl: "xem-truoc-bo-excel-tro-va-shop.html#shop",
      deliverables: [
        "File Excel & Google Sheets chuẩn gồm 5 sheet liên kết tự động (1.314 công thức)",
        "Tách riêng cấu hình phí Shopee và TikTok Shop, tự xử lý đơn hoàn hàng",
        "Dashboard báo cáo lãi ròng & hướng dẫn sử dụng chi tiết"
      ],
      status: "available"
    },
    {
      id: "COMBO-EXCEL-2IN1",
      code: "CBEX",
      category: "excel",
      badge: "Tiết kiệm 49k • 2 Bộ Excel + Sheets",
      title: "Combo 2 Bộ Bảng Tính Pro: Quản Lý Phòng Trọ + Shop Online TMĐT",
      summary: "Sở hữu trọn bộ cả 2 hệ thống Excel & Google Sheets tự động (Phòng Trọ 50 phòng VietQR + Lãi Lỗ Shopee/TikTok 50 SKU) với giá ưu đãi nhất.",
      price: 149000,
      comparePrice: 198000,
      demoUrl: "xem-truoc-bo-excel-tro-va-shop.html",
      deliverables: [
        "Trọn bộ PT-EXCEL-PRO (705 công thức Excel + 755 công thức Google Sheets)",
        "Trọn bộ SHOP-EXCEL-PRO (5 sheet liên kết, 1.314 công thức TMĐT 2026)",
        "Bàn giao ngay 2 file ZIP kèm hướng dẫn đầy đủ qua Email"
      ],
      status: "available"
    },
    {
      id: "CODE-GOIMON-QR",
      code: "CDQR",
      category: "code",
      badge: "Mới v2.0 • Quét QR Bàn + Bếp KDS + SQL Server",
      title: "Full Source Code Gọi Món QR Tại Bàn + Màn Hình Bếp KDS & VietQR v2.0",
      summary: "Đủ 3 vai trò thực tế: Khách quét QR bàn gọi món & xem tiến độ nấu, Màn hình Bếp KDS 3 cột (Chờ/Đang nấu/Ra món), Thu ngân In Poster QR từng bàn, Bill VietQR, OAuth & Biểu đồ.",
      price: 229000,
      comparePrice: 349000,
      demoUrl: "demo-goi-mon-qr/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ 3 luồng: Khách QR bàn, Bếp KDS 3 cột, Thu ngân In QR + VietQR + CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Test Case & Hướng dẫn trong app"
      ],
      status: "available"
    },
    {
      id: "CODE-PHONGKHAM",
      code: "CDPK",
      category: "code",
      badge: "Mới v2.0 • Bệnh Án + Đơn Thuốc PDF + SQL Server",
      title: "Full Source Code Quản Lý Phòng Khám Nha Khoa & Đa Khoa Pro v2.0",
      summary: "3 vai trò chuẩn đồ án Y tế: Bệnh nhân đặt lịch chống trùng bác sĩ (HTTP 409) & tra cứu bệnh án, Bác sĩ khám & kê Đơn Thuốc in PDF tự tạo hóa đơn, Lễ tân thu Viện phí VietQR & CSV.",
      price: 229000,
      comparePrice: 349000,
      demoUrl: "demo-phong-kham/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ luồng: Đặt lịch 409, Khám & Kê đơn in PDF, Viện phí VietQR, OAuth & CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Test Case & Hướng dẫn trong app"
      ],
      status: "available"
    },
    {
      id: "CODE-ECOMMERCE",
      code: "CDEC",
      category: "code",
      badge: "Bản v2.0 • OAuth Google/FB + SQL Server",
      title: "Full Source Code Website Bán Hàng Công Nghệ Pro v2.0 + OAuth & VietQR",
      summary: "E-Commerce Full-Stack đủ flow: Đăng ký/Đăng nhập Google & Facebook, Quên MK OTP, Chi tiết sản phẩm + Biến thể + Đánh giá sao, Wishlist, Voucher, Hủy đơn hoàn kho, Admin CRUD & Biểu đồ.",
      price: 249000,
      comparePrice: 399000,
      demoUrl: "demo-ban-hang/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, OTP, Hồ sơ/Wishlist/Đánh giá, Admin 5 phân hệ & xuất CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Test Case & Hướng dẫn trong app"
      ],
      status: "available"
    },
    {
      id: "CODE-PHONGTRO",
      code: "CDPT",
      category: "code",
      badge: "Bản v2.0 • Hợp Đồng + OAuth + SQL Server",
      title: "Full Source Code Hệ Thống Quản Lý Nhà Trọ Pro v2.0 + VietQR",
      summary: "Đủ Flow v2.0: Dashboard biểu đồ 6 tháng, In Hợp đồng thuê trọ chuẩn VN, Cổng Khách tra cứu VietQR, Sổ Chi phí & Lợi nhuận ròng, Xuất CSV, OAuth Google/FB & SQL Server/MySQL.",
      price: 229000,
      comparePrice: 349000,
      demoUrl: "demo-phong-tro/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, OTP, In Hợp đồng PDF, Cổng Khách QR, Chi phí & Xuất CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, ERD, Test Case & Hướng dẫn trong app"
      ],
      status: "available"
    },
    {
      id: "CODE-PICKLEBALL",
      code: "CDPB",
      category: "code",
      badge: "Bản v2.0 • Pro Shop + Cố Định Tháng + SQL Server",
      title: "Full Source Code Website Đặt Lịch Sân Pickleball & Cầu Lông v2.0",
      summary: "Ma trận lịch trống 06h–22h, giá giờ vàng, chống trùng lịch 409, Thuê vợt/bóng/nước Pro Shop, Gói cố định tháng (-10%), OAuth Google/FB, Biểu đồ khung giờ & VietQR 50%.",
      price: 249000,
      comparePrice: 399000,
      demoUrl: "demo-dat-san/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, OTP, Pro Shop phụ thu, Gói tháng, Hủy nhả lịch, Biểu đồ & CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Hướng dẫn trong app & Test Case"
      ],
      status: "available"
    },
    {
      id: "CODE-POS-CAFE",
      code: "CDCF",
      category: "code",
      badge: "Bản v2.0 • OAuth Google/FB + SQL Server",
      title: "Full Source Code Phần Mềm POS Quản Lý Quán Cafe & Trà Sữa v2.0",
      summary: "Giao diện POS 3 cột có ảnh đồ uống, chọn Size/Đường/Đá/Topping, Mở–Chốt ca đối soát két, Chuyển/Gộp bàn, Hội viên tích điểm, OAuth Google/FB, Bill K80 VietQR & Hướng dẫn trong app.",
      price: 229000,
      comparePrice: 349000,
      demoUrl: "demo-pos-cafe/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: Auth/OAuth Google & FB, Size/Topping, Mở-Chốt ca, Gộp bàn, Biểu đồ & CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Test Case & Hướng dẫn chi tiết"
      ],
      status: "available"
    },
    {
      id: "CODE-TRACNGHIEM",
      code: "CDTN",
      category: "code",
      badge: "Bản v2.0 • Trộn Đề + OAuth + SQL Server",
      title: "Full Source Code Hệ Thống Thi Trắc Nghiệm Online v2.0 + Chống Chuyển Tab",
      summary: "Đủ Flow v2.0: Trộn câu hỏi chống quay cóp, phát hiện chuyển tab, Giảng viên tạo đề mới, Đăng nhập Google/FB, Biểu đồ phổ điểm Canvas, Xuất CSV điểm, Hướng dẫn trong app & SQL Server/MySQL.",
      price: 229000,
      comparePrice: 349000,
      demoUrl: "demo-trac-nghiem/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, Trộn đề tự động, Tạo đề mới, Phổ điểm Canvas & Xuất CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Hướng dẫn trong app & Test Case"
      ],
      status: "available"
    },
    {
      id: "CODE-HRM-LUONG",
      code: "CDHR",
      category: "code",
      badge: "Bản v2.0 • Thuế 2026 + Nghỉ Phép + SQL Server",
      title: "Full Source Code Quản Lý Nhân Sự, Chấm Công & Tính Lương 2026 v2.0",
      summary: "Chấm công & OT x1,5, Luật Thuế TNCN 2026 (5 bậc, 15,5tr/6,2tr), Duyệt đơn nghỉ phép, Xuất CSV Excel, Phiếu lương PDF + VietQR, OAuth Google/FB & SQL Server/MySQL.",
      price: 249000,
      comparePrice: 399000,
      demoUrl: "demo-nhan-su/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, OTP, Duyệt nghỉ phép, Xuất CSV, Phiếu lương PDF & VietQR",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Hướng dẫn trong app & Test Case"
      ],
      status: "available"
    },
    {
      id: "COMBO-ALL-8-CODE",
      code: "CB8F",
      category: "code",
      badge: "Tiết kiệm >55% • Trọn Kho 8 Hệ Thống v2.0",
      title: "Combo Toàn Bộ 8 Hệ Thống Full-Stack v2.0 + 8 Báo Cáo Word + Combo 6 Tool",
      summary: "Dành cho Freelancer, Agency hoặc nhóm sinh viên: sở hữu trọn bộ 8 hệ thống Full-Stack v2.0 (Bán hàng, Gọi món QR KDS, Phòng khám, Nhà trọ, Pickleball, POS Cafe, Trắc nghiệm, Nhân sự 2026) + Combo 6 Công cụ Web.",
      price: 890000,
      comparePrice: 1950000,
      deliverables: [
        "Toàn bộ 8 Full Source Code v2.0 kèm 8 Báo cáo Word (.docx) & script SQL Server/MySQL",
        "Tặng kèm Combo 6 Công Cụ Web VietQR (HTML/JS thuần)",
        "Bàn giao 1 link Google Drive tổng hợp tải về vĩnh viễn"
      ],
      status: "available"
    },
    {
      id: "SVC-LANDING",
      code: "SVLP",
      category: "service",
      badge: "Đang nhận đơn • Giao 24–48h",
      title: "Thiết Kế & Triển Khai Landing Page Bán Hàng / Giới Thiệu Dịch Vụ",
      summary: "Trang đích tải dưới 1 giây, chuẩn hiển thị di động & SEO tiếng Việt, tích hợp nút gọi/Zalo/VietQR. Lưu trữ miễn phí trọn đời, bàn giao toàn bộ mã nguồn.",
      price: 590000,
      comparePrice: 890000,
      deliverables: [
        "Giao diện thiết kế riêng theo ngành nghề của bạn",
        "Tối ưu tốc độ & SEO cơ bản, chạy tốt trên mọi điện thoại",
        "Bàn giao 100% mã nguồn & hướng dẫn chỉnh sửa nội dung"
      ],
      status: "available"
    },
    {
      id: "SVC-AUTO-SHEET",
      code: "SVAT",
      category: "service",
      badge: "Đang nhận đơn • Giao 48h",
      title: "Thiết Kế Bảng Tính Tự Động / Tool Xử Lý Dữ Liệu Theo Yêu Cầu",
      summary: "Tự động hóa file Excel, Google Sheets, Google Apps Script hoặc công cụ Python giúp hộ kinh doanh & văn phòng tiết kiệm hàng giờ nhập liệu mỗi tuần.",
      price: 490000,
      comparePrice: 750000,
      deliverables: [
        "Phân tích quy trình thực tế và thiết kế công thức/script sạch",
        "Kiểm thử trên dữ liệu mẫu, chống lỗi thao tác",
        "Tài liệu hướng dẫn sử dụng ngắn gọn, dễ hiểu"
      ],
      status: "available"
    }
  ]
};
