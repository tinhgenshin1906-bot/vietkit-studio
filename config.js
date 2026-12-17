// Cấu hình trung tâm VietKit Studio
// Cập nhật contactEmail ngay sau khi có Gmail dự án
window.VIETKIT_CONFIG = {
  brandName: "VietKit Studio",
  tagline: "Công cụ web miễn phí, mã nguồn thực chiến & mẫu quản trị số cho người Việt",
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
      id: "PT-EXCEL-PRO",
      code: "PTEX",
      category: "excel",
      badge: "Đang mở bán • Giao ngay qua Email",
      title: "Bộ Bảng Tính Quản Lý Phòng Trọ Tự Động (Google Sheets & Excel)",
      summary: "Quản lý 5–50 phòng, tự động tính điện nước theo chỉ số cũ/mới, tạo mã VietQR tự động cho từng phòng, phiếu thu 1 chạm gửi Zalo & sổ thu chi 12 tháng.",
      price: 99000,
      comparePrice: 169000,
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
      deliverables: [
        "File Excel & Google Sheets chuẩn gồm 5 sheet liên kết tự động",
        "Tách riêng cấu hình phí Shopee và TikTok Shop, tự xử lý đơn hoàn hàng",
        "Dashboard báo cáo lãi ròng & hướng dẫn sử dụng chi tiết"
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
      price: 299000,
      comparePrice: 399000,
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
      price: 349000,
      comparePrice: 449000,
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
      price: 299000,
      comparePrice: 399000,
      demoUrl: "demo-pos-cafe/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: Auth/OAuth Google & FB, Size/Topping, Mở-Chốt ca, Gộp bàn, Biểu đồ & CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Test Case & Hướng dẫn chi tiết"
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
      price: 349000,
      comparePrice: 449000,
      demoUrl: "demo-ban-hang/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, OTP, Hồ sơ/Wishlist/Đánh giá, Admin 5 phân hệ & xuất CSV",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Test Case & Hướng dẫn trong app"
      ],
      status: "available"
    },
    {
      id: "CODE-TRACNGHIEM",
      code: "CDTN",
      category: "code",
      badge: "Bản v2.0 • Trộn Đề + OAuth + SQL Server",
      title: "Full Source Code Hệ Thống Thi Trắc Nghiệm Online v2.0 + Chống Chuyển Tab",
      summary: "Đủ Flow v2.0: Trộn câu hỏi chống quay cóp, phát hiện chuyển tab, Đăng nhập Google/FB, Biểu đồ phổ điểm Canvas, Xuất CSV điểm, Hướng dẫn trong app & SQL Server/MySQL.",
      price: 299000,
      comparePrice: 399000,
      demoUrl: "demo-trac-nghiem/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, Trộn đề tự động, Phổ điểm Canvas, Xuất CSV & Ngân hàng đề",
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
      price: 349000,
      comparePrice: 449000,
      demoUrl: "demo-nhan-su/index.html",
      deliverables: [
        "Full Source Code v2.0 chạy 2 lệnh (SQLite) + script SQL Server (SSMS) & MySQL",
        "Đủ Flow: OAuth Google/FB, OTP, Duyệt nghỉ phép, Xuất CSV, Phiếu lương PDF & VietQR",
        "Báo cáo đồ án Word v2.0 (.docx) kèm ảnh thực tế, Hướng dẫn trong app & Test Case"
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
