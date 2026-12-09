(function () {
  const KEY = "vietkit_demo_techshop_v1";
  function initialState() {
    return {
      nextId: 100,
      categories: [
        { id: 1, slug: "ban-phim", name: "Bàn phím cơ" },
        { id: 2, slug: "chuot", name: "Chuột Gaming & Văn phòng" },
        { id: 3, slug: "tai-nghe", name: "Tai nghe & Âm thanh" },
        { id: 4, slug: "phu-kien", name: "Sạc nhanh & Phụ kiện" }
      ],
      products: [
        { id: 1, category_id: 1, category_slug: "ban-phim", category_name: "Bàn phím cơ", sku: "KB-75PRO", name: "Bàn Phím Cơ 75% Gasket Mount 3 Mode RGB", brand: "KeyCraft", price: 1290000, compare_price: 1590000, stock: 18, badge: "Bán chạy", short_desc: "Hotswap 5 pin, Pin 4000mAh, Bluetooth 5.3 / 2.4G / Type-C", color_tag: "#0f766e" },
        { id: 2, category_id: 1, category_slug: "ban-phim", category_name: "Bàn phím cơ", sku: "KB-ALUM80", name: "Bàn Phím Cơ Nhôm CNC TKL Linear Switch", brand: "KeyCraft", price: 1890000, compare_price: 2190000, stock: 9, badge: "Mới về", short_desc: "Khung nhôm nguyên khối, keycap PBT Double-shot", color_tag: "#1e40af" },
        { id: 3, category_id: 2, category_slug: "chuot", category_name: "Chuột Gaming & Văn phòng", sku: "MS-AIR55", name: "Chuột Không Dây Siêu Nhẹ 55g PAW3395", brand: "VeloTech", price: 890000, compare_price: 1150000, stock: 24, badge: "Giảm 23%", short_desc: "Cảm biến 26.000 DPI, Polling Rate 4000Hz, pin 70 giờ", color_tag: "#7c3aed" },
        { id: 4, category_id: 2, category_slug: "chuot", category_name: "Chuột Gaming & Văn phòng", sku: "MS-ERGO02", name: "Chuột Công Thái Học Văn Phòng Silent Click", brand: "LogiPro", price: 590000, compare_price: 750000, stock: 32, badge: "", short_desc: "Kết nối 3 thiết bị, chống mỏi cổ tay, bấm siêu êm", color_tag: "#047857" },
        { id: 5, category_id: 3, category_slug: "tai-nghe", category_name: "Tai nghe & Âm thanh", sku: "HP-ANC90", name: "Tai Nghe Chụp Tai Chống Ồn Chủ Động ANC", brand: "SoundPeak", price: 1450000, compare_price: 1790000, stock: 14, badge: "Hot", short_desc: "Khử ồn -45dB, Hi-Res Audio, thời lượng pin 60 giờ", color_tag: "#be123c" },
        { id: 6, category_id: 3, category_slug: "tai-nghe", category_name: "Tai nghe & Âm thanh", sku: "HP-PODS3", name: "Tai Nghe True Wireless Gaming Độ Trễ Thấp", brand: "SoundPeak", price: 490000, compare_price: 650000, stock: 40, badge: "Giá tốt", short_desc: "Chế độ Game Mode 45ms, kháng nước IPX5", color_tag: "#b45309" },
        { id: 7, category_id: 4, category_slug: "phu-kien", category_name: "Sạc nhanh & Phụ kiện", sku: "PK-GAN65", name: "Củ Sạc Nhanh GaN 65W 3 Cổng (2C + 1A)", brand: "VoltMax", price: 390000, compare_price: 520000, stock: 50, badge: "Bán chạy", short_desc: "Sạc cùng lúc Laptop, điện thoại, thiết kế siêu gọn", color_tag: "#0f766e" },
        { id: 8, category_id: 4, category_slug: "phu-kien", category_name: "Sạc nhanh & Phụ kiện", sku: "PK-HUB7", name: "Hub Chuyển Đổi Type-C 7-in-1 HDMI 4K PD100W", brand: "VoltMax", price: 450000, compare_price: 590000, stock: 27, badge: "", short_desc: "Vỏ hợp kim tản nhiệt, đọc thẻ SD/TF tốc độ cao", color_tag: "#334155" }
      ],
      vouchers: [
        { code: "GIAM10", discount_type: "percent", discount_value: 10, min_order: 500000, max_discount: 300000 },
        { code: "GIAM50K", discount_type: "fixed", discount_value: 50000, min_order: 300000, max_discount: 50000 },
        { code: "FREESHIP", discount_type: "fixed", discount_value: 30000, min_order: 0, max_discount: 30000 }
      ],
      orders: [
        { id: 1, order_code: "TS-202612-801", customer_name: "Nguyễn Hoàng Quân", customer_phone: "0912345678", shipping_address: "12 Điện Biên Phủ, TP.HCM", payment_method: "vietqr", voucher_code: "GIAM10", total_amount: 1161000, status: "delivered", items: [{ product_name: "Bàn Phím Cơ 75% Gasket Mount", qty: 1 }] },
        { id: 2, order_code: "TS-202612-802", customer_name: "Trần Thị Mai Phương", customer_phone: "0987654321", shipping_address: "88 Cầu Giấy, Hà Nội", payment_method: "vietqr", voucher_code: "GIAM50K", total_amount: 840000, status: "shipping", items: [{ product_name: "Chuột Không Dây 55g PAW3395", qty: 1 }] }
      ]
    };
  }
  function load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} const s = initialState(); save(s); return s; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

  function calcV(db, code, subtotal) {
    if (!code) return { voucher: null, discount: 0 };
    const v = db.vouchers.find((x) => x.code === String(code).trim().toUpperCase());
    if (!v) return { error: "Mã giảm giá không hợp lệ." };
    if (subtotal < v.min_order) return { error: `Mã ${v.code} cần đơn tối thiểu ${v.min_order.toLocaleString("vi-VN")}đ.` };
    const d = Math.min(v.discount_type === "percent" ? Math.round(subtotal * v.discount_value / 100) : v.discount_value, v.max_discount, subtotal);
    return { voucher: v, discount: d };
  }

  window.VIETKIT_ECOM_DEMO_API = async function (url, options = {}) {
    const db = load();
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const parsed = new URL(url, "http://demo.local");
    const p = parsed.pathname;

    if (p === "/api/catalog") {
      const cat = parsed.searchParams.get("category") || "";
      const q = (parsed.searchParams.get("q") || "").toLowerCase();
      const sort = parsed.searchParams.get("sort") || "";
      let prods = db.products.filter((x) => (!cat || x.category_slug === cat) && (!q || x.name.toLowerCase().includes(q) || x.brand.toLowerCase().includes(q)));
      if (sort === "price_asc") prods = [...prods].sort((a, b) => a.price - b.price);
      if (sort === "price_desc") prods = [...prods].sort((a, b) => b.price - a.price);
      return { categories: db.categories, products: prods, vouchers: db.vouchers };
    }
    if (p === "/api/vouchers/validate" && method === "POST") {
      const out = calcV(db, body.code, Number(body.subtotal) || 0);
      if (out.error) throw new Error(out.error);
      return { code: out.voucher.code, discount: out.discount };
    }
    if (p === "/api/orders" && method === "POST") {
      let sub = 0;
      const items = (body.items || []).map((it) => {
        const prod = db.products.find((x) => x.id === Number(it.product_id));
        const qty = Math.max(1, Number(it.qty) || 1);
        prod.stock = Math.max(0, prod.stock - qty);
        sub += prod.price * qty;
        return { product_id: prod.id, product_name: prod.name, qty, unit_price: prod.price, line_total: prod.price * qty };
      });
      const vRes = calcV(db, body.voucher_code, sub);
      if (vRes.error) throw new Error(vRes.error);
      const ship = sub >= 800000 ? 0 : 30000;
      const ord = {
        id: ++db.nextId,
        order_code: `TS-202612-${Math.floor(1000 + Math.random() * 9000)}`,
        customer_name: body.customer_name,
        customer_phone: body.customer_phone,
        shipping_address: body.shipping_address,
        payment_method: body.payment_method,
        voucher_code: vRes.voucher ? vRes.voucher.code : "",
        subtotal: sub,
        discount_amount: vRes.discount,
        shipping_fee: ship,
        total_amount: Math.max(0, sub - vRes.discount + ship),
        status: "pending",
        items
      };
      db.orders.unshift(ord);
      save(db);
      return ord;
    }
    if (p === "/api/admin/login" && method === "POST") {
      if (body.username === "admin" && body.password === "admin123") return { token: "demo-ecom-adm", user: { username: "admin" } };
      throw new Error("Sai tài khoản (Demo: admin / admin123).");
    }
    if (p === "/api/admin/overview") {
      return {
        stats: {
          total_orders: db.orders.length,
          pending_orders: db.orders.filter((o) => o.status === "pending").length,
          total_revenue: db.orders.filter((o) => o.status !== "cancelled").reduce((s, x) => s + x.total_amount, 0)
        },
        orders: db.orders,
        products: db.products
      };
    }
    const mSt = p.match(/^\/api\/admin\/orders\/(\d+)\/status$/);
    if (mSt && method === "PATCH") {
      const o = db.orders.find((x) => x.id === Number(mSt[1]));
      if (o) o.status = body.status;
      save(db);
      return o;
    }
    throw new Error("Endpoint demo không hợp lệ.");
  };
})();
