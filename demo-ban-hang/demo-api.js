// Live Demo in-browser API cho TechShop E-Commerce Pro v2.0 (GitHub Pages)
// Mô phỏng trọn vẹn 100% Backend: Đăng ký, Đăng nhập, Google/Facebook OAuth Sandbox, OTP Quên mật khẩu,
// Chi tiết + Biến thể + Đánh giá, Wishlist, Voucher, Thanh toán VietQR, Hủy đơn hoàn kho, Admin CRUD & Biểu đồ!
(function () {
  const KEY = "vk_demo_techshop_v2_state";
  const VIETQR = { bank: "VCB", account: "1031183832", name: "TECHSHOP PRO STUDIO" };

  function daysAgo(d) { return new Date(Date.now() - d * 86400000).toISOString().replace("T", " ").slice(0, 19); }

  function createSeed() {
    return {
      nextUserId: 5, nextProdId: 11, nextRevId: 8, nextVcId: 5, nextOrdId: 7,
      otps: {},
      users: [
        { id: 1, username: "admin", email: "admin@techshop.vn", password: "admin123", full_name: "Quản Trị TechShop", phone: "0909000111", default_address: "120 Nguyễn Huệ, Q.1, TP.HCM", role: "admin", auth_provider: "local", avatar_color: "#4f46e5" },
        { id: 2, username: "khachhang", email: "khach@techshop.vn", password: "123456", full_name: "Nguyễn Minh Khoa", phone: "0912345678", default_address: "45 Lý Tự Trọng, Q.1, TP.HCM", role: "customer", auth_provider: "local", avatar_color: "#0f766e" },
        { id: 3, username: "minh.google", email: "minh.nguyen@gmail.com", password: null, full_name: "Trần Hoàng Minh", phone: "0988112233", default_address: "88 Cầu Giấy, Hà Nội", role: "customer", auth_provider: "google", avatar_color: "#ea4335" },
        { id: 4, username: "lan.fb", email: "lan.pham@facebook.com", password: null, full_name: "Phạm Thảo Lan", phone: "0977445566", default_address: "15 Lê Duẩn, Hải Châu, Đà Nẵng", role: "customer", auth_provider: "facebook", avatar_color: "#1877f2" }
      ],
      wishlists: { 2: [2, 7] },
      categories: [
        { id: 1, slug: "ban-phim", name: "Bàn phím cơ" },
        { id: 2, slug: "chuot", name: "Chuột không dây" },
        { id: 3, slug: "tai-nghe", name: "Tai nghe & Audio" },
        { id: 4, slug: "man-hinh-phu-kien", name: "Màn hình & Phụ kiện" }
      ],
      products: [
        { id: 1, sku: "KB-PRO75", category_id: 1, name: "Bàn phím cơ KeyPro 75% Wireless Hot-Swap", brand: "KeyPro", price: 1490000, compare_price: 1890000, stock: 24, image_key: "keyboard", variants: ["Đen Carbon • Red Switch", "Trắng Sữa • Brown Switch", "Navy • Linear Silent"], specs: { "Kết nối": "Bluetooth 5.3 / 2.4G / Type-C", "Cấu trúc": "Gasket Mount + Foam 3 lớp", "Pin": "4000mAh (200 giờ)", "Bảo hành": "24 tháng chính hãng" }, summary: "Layout 75% gọn gàng có núm xoay nhôm CNC, 3 chế độ kết nối đa thiết bị Mac/Win, cảm giác gõ êm chắc tay.", is_featured: 1 },
        { id: 2, sku: "KB-MINI65", category_id: 1, name: "Bàn phím cơ Alum65 Nhôm Nguyên Khối CNC", brand: "KeyPro", price: 2290000, compare_price: 2790000, stock: 12, image_key: "keyboard_alu", variants: ["Bạc Anode • Linear", "Xám Space • Tactile"], specs: { "Khung vỏ": "Nhôm CNC 6063 nặng 1.4kg", "Hỗ trợ": "QMK / VIA tùy biến phím", "Pin": "5000mAh", "Bảo hành": "24 tháng" }, summary: "Khung nhôm CNC cao cấp cho âm gõ trầm ấm chuẩn custom, hỗ trợ lập trình macro VIA tiện lợi cho lập trình viên.", is_featured: 1 },
        { id: 3, sku: "MS-AERO54", category_id: 2, name: "Chuột Gaming Không Dây AeroX Ultra-Light 54g", brand: "AeroGear", price: 890000, compare_price: 1150000, stock: 35, image_key: "mouse", variants: ["Đen Nhám", "Trắng Ngọc", "Đỏ Esports"], specs: { "Trọng lượng": "54g siêu nhẹ", "Cảm biến": "PixArt PAW3395 • 26.000 DPI", "Polling Rate": "4000Hz", "Bảo hành": "24 tháng" }, summary: "Thiết kế đối xứng ôm tay, cảm biến flagship 26.000 DPI và switch quang học triệt tiêu lỗi double-click.", is_featured: 1 },
        { id: 4, sku: "MS-ERGO3", category_id: 2, name: "Chuột Công Thái Học ErgoMaster 3S Đa Thiết Bị", brand: "AeroGear", price: 1390000, compare_price: 1690000, stock: 21, image_key: "mouse_ergo", variants: ["Xám Graphite", "Trắng Bạc"], specs: { "Con lăn": "MagSpeed 1000 dòng/giây", "Độ ồn": "Click siêu êm -90%", "Đa thiết bị": "Chuyển nhanh 3 máy Mac/Win", "Bảo hành": "24 tháng" }, summary: "Lựa chọn số 1 cho lập trình viên, designer và văn phòng — ôm sát lòng bàn tay giảm mỏi cổ tay.", is_featured: 0 },
        { id: 5, sku: "HP-ANC9", category_id: 3, name: "Tai nghe Chống Ồn Chủ Động SonicAir Pro ANC", brand: "SonicLab", price: 1650000, compare_price: 2190000, stock: 18, image_key: "headphone", variants: ["Đen Titan", "Bạc Platinum"], specs: { "Chống ồn": "Hybrid ANC -42dB", "Driver": "40mm Titanium Hi-Res", "Pin": "55 giờ (ANC bật)", "Bảo hành": "18 tháng" }, summary: "Tách biệt hoàn toàn tiếng ồn quán cafe và văn phòng, đệm tai Memory Foam đeo êm cả ngày.", is_featured: 1 },
        { id: 6, sku: "MIC-POD1", category_id: 3, name: "Micro Thu Âm USB Condenser StudioCast Pro", brand: "SonicLab", price: 1190000, compare_price: 1490000, stock: 19, image_key: "mic", variants: ["Đen Studio", "Trắng Polar"], specs: { "Hướng thu": "Cardioid lọc tạp âm", "Tần số": "24-bit / 96kHz", "Kết nối": "USB-C Plug & Play", "Bảo hành": "18 tháng" }, summary: "Cắm là chạy cho họp Online, dạy học, Stream và Podcast — chất âm ấm rõ ràng không cần soundcard rời.", is_featured: 0 },
        { id: 7, sku: "MN-27QHD", category_id: 4, name: "Màn hình IPS 27 inch 2K QHD 165Hz 99% sRGB", brand: "VisionTech", price: 4890000, compare_price: 5690000, stock: 11, image_key: "monitor", variants: ["Bản Chân Đế Xoay Dọc", "Combo Kèm Arm NB"], specs: { "Độ phân giải": "2560 × 1440 (2K QHD)", "Tấm nền": "Fast IPS 165Hz • 1ms", "Độ phủ màu": "99% sRGB • Delta E < 2", "Bảo hành": "36 tháng 1 đổi 1" }, summary: "Chữ siêu nét cho lập trình & thiết kế, hỗ trợ xoay dọc 90 độ đọc code và sạc ngược laptop qua 1 dây USB-C.", is_featured: 1 },
        { id: 8, sku: "HUB-8IN1", category_id: 4, name: "Hub Chuyển Đổi USB-C 8-in-1 HDMI 4K & PD 100W", brand: "HyperLink", price: 690000, compare_price: 890000, stock: 42, image_key: "hub", variants: ["Xám Không Gian", "Bạc Nhôm"], specs: { "Xuất hình": "HDMI 4K@60Hz", "Sạc nhanh": "PD 100W Pass-Through", "Mạng": "LAN Gigabit 1000Mbps", "Bảo hành": "18 tháng" }, summary: "Vỏ nhôm nguyên khối CNC tản nhiệt cực tốt, tương thích hoàn hảo MacBook M1–M4, iPad Pro và Windows.", is_featured: 0 },
        { id: 9, sku: "GAN-100W", category_id: 4, name: "Củ Sạc Nhanh GaN 100W 4 Cổng (3C + 1A)", brand: "HyperLink", price: 590000, compare_price: 790000, stock: 50, image_key: "charger", variants: ["Đen Nhám", "Trắng Tối Giản"], specs: { "Công suất": "100W GaN III siêu gọn", "Cổng": "3× USB-C + 1× USB-A", "Bảo vệ": "Chống quá áp/nhiệt 7 lớp", "Bảo hành": "24 tháng" }, summary: "1 củ sạc nhỏ gọn trong balo để sạc cùng lúc Laptop, Điện thoại và Tai nghe nhanh ổn định.", is_featured: 0 },
        { id: 10, sku: "SSD-NVME1T", category_id: 4, name: "Ổ Cứng Di Động SSD NVMe 1TB Tốc Độ 1050MB/s", brand: "HyperLink", price: 1850000, compare_price: 2290000, stock: 16, image_key: "ssd", variants: ["1TB • Xám Titan", "2TB • Đen Carbon"], specs: { "Tốc độ": "1050MB/s USB 3.2 Gen 2", "Độ bền": "IP55 chống rơi 2m", "Bảo hành": "36 tháng" }, summary: "Sao lưu dự án, video 4K trong nháy mắt với vỏ hợp kim tản nhiệt và mã hóa phần cứng AES-256.", is_featured: 0 }
      ],
      reviews: [
        { id: 1, product_id: 1, author_name: "Nguyễn Minh Khoa", rating: 5, comment: "Phím gõ siêu êm, âm thocky rất đã tai. Pin dùng hơn 2 tuần chưa phải sạc lại!" },
        { id: 2, product_id: 1, author_name: "Trần Hoàng Minh", rating: 5, comment: "Chuyển đổi qua lại giữa MacBook công ty và PC ở nhà cực mượt, đáng tiền từng đồng." },
        { id: 3, product_id: 2, author_name: "Phạm Thảo Lan", rating: 5, comment: "Vỏ nhôm CNC cầm rất đầm tay, nhìn sang hẳn góc bàn làm việc." },
        { id: 4, product_id: 3, author_name: "Nguyễn Minh Khoa", rating: 5, comment: "Chuột 54g nhẹ tênh, di chuột rất chuẩn, giao hàng siêu nhanh." },
        { id: 5, product_id: 5, author_name: "Trần Hoàng Minh", rating: 4, comment: "Chống ồn cực tốt ở quán cafe, đệm tai mềm đeo lâu không đau tai." },
        { id: 6, product_id: 7, author_name: "Phạm Thảo Lan", rating: 5, comment: "Màn 2K chữ sắc nét, xoay dọc đọc code thích mê." },
        { id: 7, product_id: 8, author_name: "Nguyễn Minh Khoa", rating: 5, comment: "Hub chạy mát, xuất 4K 60Hz ổn định không bị chớp." }
      ],
      vouchers: [
        { id: 1, code: "GIAM10", title: "Giảm 10% tối đa 150.000đ (Đơn từ 500k)", discount_type: "percent", discount_value: 10, min_order: 500000, max_discount: 150000, is_active: 1 },
        { id: 2, code: "GIAM50K", title: "Giảm ngay 50.000đ cho đơn từ 300k", discount_type: "fixed", discount_value: 50000, min_order: 300000, max_discount: 50000, is_active: 1 },
        { id: 3, code: "NEWUSER100K", title: "Ưu đãi thành viên mới giảm 100.000đ (Đơn từ 1tr)", discount_type: "fixed", discount_value: 100000, min_order: 1000000, max_discount: 100000, is_active: 1 },
        { id: 4, code: "FREESHIP", title: "Hỗ trợ 30.000đ phí vận chuyển mọi đơn", discount_type: "fixed", discount_value: 30000, min_order: 0, max_discount: 30000, is_active: 1 }
      ],
      orders: [
        { id: 1, order_code: "TS-261201", user_id: 2, customer_name: "Nguyễn Minh Khoa", customer_phone: "0912345678", customer_email: "khach@techshop.vn", shipping_address: "45 Lý Tự Trọng, Q.1, TP.HCM", shipping_method: "standard", payment_method: "vietqr", voucher_code: "GIAM10", subtotal: 2380000, discount_amount: 150000, shipping_fee: 0, total_amount: 2230000, status: "delivered", created_at: daysAgo(5), items: [{ product_id: 1, product_name: "Bàn phím cơ KeyPro 75% Wireless Hot-Swap", variant_label: "Đen Carbon • Red Switch", unit_price: 1490000, qty: 1, line_total: 1490000 }, { product_id: 3, product_name: "Chuột Gaming Không Dây AeroX Ultra-Light 54g", variant_label: "Đen Nhám", unit_price: 890000, qty: 1, line_total: 890000 }] },
        { id: 2, order_code: "TS-261202", user_id: 3, customer_name: "Trần Hoàng Minh", customer_phone: "0988112233", customer_email: "minh.nguyen@gmail.com", shipping_address: "88 Cầu Giấy, Hà Nội", shipping_method: "standard", payment_method: "vietqr", voucher_code: "NEWUSER100K", subtotal: 4890000, discount_amount: 100000, shipping_fee: 0, total_amount: 4790000, status: "delivered", created_at: daysAgo(4), items: [{ product_id: 7, product_name: "Màn hình IPS 27 inch 2K QHD 165Hz 99% sRGB", variant_label: "Bản Chân Đế Xoay Dọc", unit_price: 4890000, qty: 1, line_total: 4890000 }] },
        { id: 3, order_code: "TS-261203", user_id: 4, customer_name: "Phạm Thảo Lan", customer_phone: "0977445566", customer_email: "lan.pham@facebook.com", shipping_address: "15 Lê Duẩn, Đà Nẵng", shipping_method: "express", payment_method: "vietqr", voucher_code: "GIAM10", subtotal: 1650000, discount_amount: 150000, shipping_fee: 55000, total_amount: 1555000, status: "shipping", created_at: daysAgo(2), items: [{ product_id: 5, product_name: "Tai nghe Chống Ồn Chủ Động SonicAir Pro ANC", variant_label: "Bạc Platinum", unit_price: 1650000, qty: 1, line_total: 1650000 }] },
        { id: 4, order_code: "TS-261204", user_id: 2, customer_name: "Nguyễn Minh Khoa", customer_phone: "0912345678", customer_email: "khach@techshop.vn", shipping_address: "45 Lý Tự Trọng, Q.1, TP.HCM", shipping_method: "standard", payment_method: "cod", voucher_code: "GIAM50K", subtotal: 1280000, discount_amount: 50000, shipping_fee: 0, total_amount: 1230000, status: "confirmed", created_at: daysAgo(1), items: [{ product_id: 8, product_name: "Hub Chuyển Đổi USB-C 8-in-1 HDMI 4K & PD 100W", variant_label: "Xám Không Gian", unit_price: 690000, qty: 1, line_total: 690000 }, { product_id: 9, product_name: "Củ Sạc Nhanh GaN 100W 4 Cổng (3C + 1A)", variant_label: "Đen Nhám", unit_price: 590000, qty: 1, line_total: 590000 }] },
        { id: 5, order_code: "TS-261205", user_id: 3, customer_name: "Trần Hoàng Minh", customer_phone: "0988112233", customer_email: "minh.nguyen@gmail.com", shipping_address: "88 Cầu Giấy, Hà Nội", shipping_method: "standard", payment_method: "vietqr", voucher_code: "GIAM10", subtotal: 2290000, discount_amount: 150000, shipping_fee: 0, total_amount: 2140000, status: "pending", created_at: daysAgo(0), items: [{ product_id: 2, product_name: "Bàn phím cơ Alum65 Nhôm Nguyên Khối CNC", variant_label: "Bạc Anode • Linear", unit_price: 2290000, qty: 1, line_total: 2290000 }] }
      ]
    };
  }

  function load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} const s = createSeed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
  function safeUser(u) { const { password, ...rest } = u; return rest; }
  function userFromTok(st, tok) {
    if (!tok || !tok.startsWith("demo-u-")) return null;
    return st.users.find((u) => u.id === Number(tok.replace("demo-u-", ""))) || null;
  }
  function enrichProd(st, p) {
    const c = st.categories.find((x) => x.id === p.category_id) || {};
    const revs = st.reviews.filter((r) => r.product_id === p.id);
    const avg = revs.length ? Number((revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1)) : 5.0;
    return { ...p, category_name: c.name || "", avg_rating: avg, review_count: revs.length };
  }
  function qrFor(o) {
    return `https://img.vietqr.io/image/${VIETQR.bank}-${VIETQR.account}-compact2.png?amount=${o.total_amount}&addInfo=${encodeURIComponent(o.order_code)}&accountName=${encodeURIComponent(VIETQR.name)}`;
  }

  window.VIETKIT_ECOM_V2_DEMO_API = async function (url, options = {}, token = "") {
    const method = (options.method || "GET").toUpperCase();
    const b = options.body ? JSON.parse(options.body) : {};
    const st = load();
    const me = userFromTok(st, token);

    if (url === "/api/auth/oauth/providers") return { google: { configured: false, mode: "sandbox" }, facebook: { configured: false, mode: "sandbox" } };

    if (url === "/api/auth/register" && method === "POST") {
      const email = String(b.email || "").trim().toLowerCase();
      if (!email || !b.full_name || String(b.password || "").length < 6) throw new Error("Nhập đủ họ tên, Email hợp lệ và mật khẩu >= 6 ký tự.");
      if (st.users.some((u) => u.email.toLowerCase() === email)) throw new Error("Email này đã được đăng ký.");
      const u = { id: st.nextUserId++, username: email.split("@")[0], email, password: b.password, full_name: b.full_name.trim(), phone: b.phone || "", default_address: "", role: "customer", auth_provider: "local", avatar_color: "#0f766e" };
      st.users.push(u); save(st);
      return { token: `demo-u-${u.id}`, user: safeUser(u) };
    }

    if ((url === "/api/auth/login" || url === "/api/admin/login") && method === "POST") {
      const idVal = String(b.identifier || b.username || b.email || "").trim().toLowerCase();
      const u = st.users.find((x) => x.email.toLowerCase() === idVal || x.username.toLowerCase() === idVal);
      if (!u) throw new Error("Tài khoản không tồn tại.");
      if (url === "/api/admin/login" && u.role !== "admin") throw new Error("Sai tài khoản Quản trị viên (Demo: admin / admin123).");
      if (!u.password) throw new Error(`Tài khoản này dùng ${u.auth_provider.toUpperCase()}. Hãy bấm đăng nhập bằng ${u.auth_provider.toUpperCase()}.`);
      if (u.password !== b.password) throw new Error("Mật khẩu không chính xác.");
      return { token: `demo-u-${u.id}`, user: safeUser(u) };
    }

    if (url === "/api/auth/oauth/demo" && method === "POST") {
      const provider = b.provider === "facebook" ? "facebook" : "google";
      const email = String(b.email || "").trim().toLowerCase();
      let u = st.users.find((x) => x.email.toLowerCase() === email);
      if (!u) {
        u = { id: st.nextUserId++, username: email.split("@")[0], email, password: null, full_name: b.full_name || email.split("@")[0], phone: "", default_address: "", role: "customer", auth_provider: provider, avatar_color: provider === "google" ? "#ea4335" : "#1877f2" };
        st.users.push(u); save(st);
      }
      return { token: `demo-u-${u.id}`, user: safeUser(u) };
    }

    if (url === "/api/auth/forgot-password" && method === "POST") {
      const email = String(b.email || "").trim().toLowerCase();
      const u = st.users.find((x) => x.email.toLowerCase() === email);
      if (!u) throw new Error("Không tìm thấy tài khoản nào gắn với Email này.");
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      st.otps[email] = otp; save(st);
      return { message: "Đã gửi mã OTP 6 số.", demo_otp: otp };
    }

    if (url === "/api/auth/reset-password" && method === "POST") {
      const email = String(b.email || "").trim().toLowerCase();
      if (!st.otps[email] || st.otps[email] !== String(b.otp || "").trim()) throw new Error("Mã OTP không chính xác.");
      const u = st.users.find((x) => x.email.toLowerCase() === email);
      if (!u) throw new Error("Tài khoản không tồn tại.");
      u.password = b.new_password; delete st.otps[email]; save(st);
      return { ok: true, message: "Đặt lại mật khẩu thành công!" };
    }

    if (url === "/api/auth/me") {
      if (!me) throw new Error("Chưa đăng nhập.");
      return { user: safeUser(me), wishlist_ids: st.wishlists[me.id] || [] };
    }
    if (url === "/api/auth/profile" && method === "PUT") {
      if (!me) throw new Error("Chưa đăng nhập.");
      me.full_name = b.full_name.trim(); me.phone = b.phone || ""; me.default_address = b.default_address || ""; save(st);
      return { user: safeUser(me) };
    }
    if (url === "/api/auth/change-password" && method === "PUT") {
      if (!me) throw new Error("Chưa đăng nhập.");
      if (me.password && me.password !== b.old_password) throw new Error("Mật khẩu hiện tại không đúng.");
      me.password = b.new_password; save(st); return { ok: true };
    }

    if (url === "/api/catalog") {
      return { categories: st.categories, products: st.products.map((p) => enrichProd(st, p)), vouchers: st.vouchers.filter((v) => v.is_active), vietqr: VIETQR };
    }

    const pDet = url.match(/^\/api\/products\/(\d+)$/);
    if (pDet && method === "GET") {
      const p = st.products.find((x) => x.id === Number(pDet[1]));
      if (!p) throw new Error("Không tìm thấy sản phẩm.");
      return { product: enrichProd(st, p), reviews: st.reviews.filter((r) => r.product_id === p.id).slice().reverse() };
    }

    const pRev = url.match(/^\/api\/products\/(\d+)\/reviews$/);
    if (pRev && method === "POST") {
      if (!me) throw new Error("Vui lòng đăng nhập.");
      st.reviews.push({ id: st.nextRevId++, product_id: Number(pRev[1]), author_name: me.full_name, rating: Number(b.rating) || 5, comment: b.comment });
      save(st); return { ok: true };
    }

    if (url === "/api/wishlist/toggle" && method === "POST") {
      if (!me) throw new Error("Vui lòng đăng nhập.");
      const list = st.wishlists[me.id] || [];
      const pid = Number(b.product_id);
      const idx = list.indexOf(pid);
      if (idx >= 0) list.splice(idx, 1); else list.push(pid);
      st.wishlists[me.id] = list; save(st);
      return { liked: idx < 0, wishlist_ids: list };
    }

    if (url === "/api/vouchers/validate" && method === "POST") {
      const v = st.vouchers.find((x) => x.code === String(b.code || "").toUpperCase() && x.is_active);
      if (!v) throw new Error("Mã giảm giá không hợp lệ hoặc đã tắt.");
      if (b.subtotal < v.min_order) throw new Error(`Đơn tối thiểu ${v.min_order.toLocaleString("vi-VN")}đ để dùng mã này.`);
      let d = v.discount_type === "percent" ? Math.round((b.subtotal * v.discount_value) / 100) : v.discount_value;
      if (v.max_discount > 0) d = Math.min(d, v.max_discount);
      return { code: v.code, title: v.title, discount: Math.min(d, b.subtotal) };
    }

    if (url === "/api/orders" && method === "POST") {
      let subtotal = 0; const items = [];
      for (const it of b.items || []) {
        const p = st.products.find((x) => x.id === Number(it.product_id));
        if (!p || p.stock < it.qty) throw new Error(`Sản phẩm ${p ? p.name : ""} không đủ tồn kho.`);
        subtotal += p.price * it.qty;
        items.push({ product_id: p.id, product_name: p.name, variant_label: it.variant || "", unit_price: p.price, qty: it.qty, line_total: p.price * it.qty });
      }
      let disc = 0;
      if (b.voucher_code) {
        const v = st.vouchers.find((x) => x.code === b.voucher_code && x.is_active);
        if (v && subtotal >= v.min_order) {
          disc = v.discount_type === "percent" ? Math.round((subtotal * v.discount_value) / 100) : v.discount_value;
          if (v.max_discount > 0) disc = Math.min(disc, v.max_discount);
        }
      }
      const shipFee = b.shipping_method === "express" ? 55000 : subtotal >= 800000 ? 0 : 30000;
      const total = Math.max(0, subtotal - disc + shipFee);
      items.forEach((it) => { const p = st.products.find((x) => x.id === it.product_id); if (p) p.stock -= it.qty; });
      const ord = { id: st.nextOrdId++, order_code: "TS-" + String(Date.now()).slice(-6), user_id: me ? me.id : null, customer_name: b.customer_name, customer_phone: b.customer_phone, customer_email: b.customer_email || (me ? me.email : ""), shipping_address: b.shipping_address, shipping_method: b.shipping_method, payment_method: b.payment_method, voucher_code: b.voucher_code || "", subtotal, discount_amount: disc, shipping_fee: shipFee, total_amount: total, status: "pending", created_at: daysAgo(0), items };
      st.orders.unshift(ord); save(st);
      return { ...ord, qr_url: qrFor(ord) };
    }

    if (url === "/api/my-orders") {
      if (!me) throw new Error("Vui lòng đăng nhập.");
      return st.orders.filter((o) => o.user_id === me.id || (o.customer_email || "").toLowerCase() === me.email.toLowerCase()).map((o) => ({ ...o, qr_url: qrFor(o) }));
    }

    if (url.startsWith("/api/orders/lookup")) {
      const q = new URLSearchParams(url.split("?")[1] || "").get("q") || "";
      return st.orders.filter((o) => o.order_code.toUpperCase() === q.trim().toUpperCase() || o.customer_phone === q.trim()).map((o) => ({ ...o, qr_url: qrFor(o) }));
    }

    const canM = url.match(/^\/api\/orders\/(\d+)\/cancel$/);
    if (canM && method === "PATCH") {
      const o = st.orders.find((x) => x.id === Number(canM[1]));
      if (!o || o.status !== "pending") throw new Error("Chỉ hủy được đơn đang Chờ xác nhận.");
      o.items.forEach((it) => { const p = st.products.find((x) => x.id === it.product_id); if (p) p.stock += it.qty; });
      o.status = "cancelled"; save(st); return { ok: true, status: "cancelled" };
    }

    if (url === "/api/admin/overview") {
      if (!me || me.role !== "admin") throw new Error("Yêu cầu quyền Admin.");
      const active = st.orders.filter((o) => o.status !== "cancelled");
      const dailyMap = {};
      for (let i = 6; i >= 0; i--) dailyMap[new Date(Date.now() - i * 86400000).toISOString().slice(5, 10)] = 0;
      active.forEach((o) => { const k = String(o.created_at || "").slice(5, 10); if (k in dailyMap) dailyMap[k] += o.total_amount; });
      const catRev = st.categories.map((c) => {
        const pids = new Set(st.products.filter((p) => p.category_id === c.id).map((p) => p.id));
        const amt = active.reduce((s, o) => s + o.items.filter((i) => pids.has(i.product_id)).reduce((a, b2) => a + b2.line_total, 0), 0);
        return { label: c.name, amount: amt };
      });
      const customers = st.users.map((u) => {
        const uo = st.orders.filter((o) => o.user_id === u.id);
        return { ...safeUser(u), order_count: uo.length, total_spent: uo.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total_amount, 0) };
      });
      return {
        kpi: { total_orders: st.orders.length, pending_orders: st.orders.filter((o) => o.status === "pending").length, revenue: active.reduce((s, o) => s + o.total_amount, 0), total_customers: st.users.filter((u) => u.role === "customer").length },
        charts: { daily: Object.entries(dailyMap).map(([label, amount]) => ({ label, amount })), categories: catRev },
        orders: st.orders.map((o) => ({ ...o, qr_url: qrFor(o) })),
        products: st.products.map((p) => enrichProd(st, p)),
        vouchers: st.vouchers, categories: st.categories, customers
      };
    }

    const admSt = url.match(/^\/api\/admin\/orders\/(\d+)\/status$/);
    if (admSt && method === "PATCH") {
      const o = st.orders.find((x) => x.id === Number(admSt[1]));
      if (o && o.status !== "cancelled" && b.status === "cancelled") {
        o.items.forEach((it) => { const p = st.products.find((x) => x.id === it.product_id); if (p) p.stock += it.qty; });
      }
      if (o) o.status = b.status;
      save(st); return { ok: true };
    }

    if (url === "/api/admin/products" && method === "POST") {
      const vars = String(b.variants || "Tiêu chuẩn").split(",").map((s) => s.trim()).filter(Boolean);
      const p = { id: st.nextProdId++, sku: b.sku.toUpperCase(), category_id: Number(b.category_id), name: b.name, brand: b.brand || "TechShop", price: Number(b.price), compare_price: Number(b.compare_price) || 0, stock: Number(b.stock), image_key: b.image_key || "keyboard", variants: vars, specs: { "Bảo hành": "24 tháng" }, summary: b.summary || "", is_featured: 0 };
      st.products.push(p); save(st); return { id: p.id };
    }
    const admP = url.match(/^\/api\/admin\/products\/(\d+)$/);
    if (admP && method === "PUT") {
      const p = st.products.find((x) => x.id === Number(admP[1]));
      if (p) Object.assign(p, { name: b.name, brand: b.brand, category_id: Number(b.category_id), price: Number(b.price), compare_price: Number(b.compare_price) || 0, stock: Number(b.stock), image_key: b.image_key, variants: String(b.variants || "Tiêu chuẩn").split(",").map((s) => s.trim()).filter(Boolean), summary: b.summary });
      save(st); return { ok: true };
    }
    if (admP && method === "DELETE") {
      st.products = st.products.filter((x) => x.id !== Number(admP[1])); save(st); return { ok: true };
    }
    if (url === "/api/admin/vouchers" && method === "POST") {
      st.vouchers.unshift({ id: st.nextVcId++, code: b.code.toUpperCase(), title: b.title, discount_type: b.discount_type, discount_value: Number(b.discount_value), min_order: Number(b.min_order), max_discount: Number(b.max_discount), is_active: 1 });
      save(st); return { ok: true };
    }
    const admV = url.match(/^\/api\/admin\/vouchers\/(\d+)\/toggle$/);
    if (admV && method === "PATCH") {
      const v = st.vouchers.find((x) => x.id === Number(admV[1]));
      if (v) v.is_active = v.is_active ? 0 : 1;
      save(st); return { is_active: v ? v.is_active : 0 };
    }
    throw new Error("Endpoint không tồn tại: " + url);
  };
})();
