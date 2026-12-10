(function () {
  const KEY = "vietkit_demo_pos_cafe_v1";
  function initialState() {
    return {
      nextId: 200,
      settings: { shop_name: "Cà Phê Góc Phố Studio", shop_address: "45 Nguyễn Gia Trí, Q. Bình Thạnh, TP.HCM", shop_phone: "0909 555 666", bank_id: "VCB", bank_acc: "1234567890", bank_owner: "NGUYEN VAN A" },
      categories: [
        { id: 1, name: "Cà phê" },
        { id: 2, name: "Trà sữa & Trà trái cây" },
        { id: 3, name: "Đá xay & Sinh tố" },
        { id: 4, name: "Bánh ngọt & Ăn vặt" }
      ],
      products: [
        { id: 1, category_id: 1, name: "Cà phê sữa đá", price: 29000 },
        { id: 2, category_id: 1, name: "Cà phê đen đá", price: 25000 },
        { id: 3, category_id: 1, name: "Bạc xỉu đá", price: 32000 },
        { id: 4, category_id: 1, name: "Cà phê muối kem béo", price: 38000 },
        { id: 5, category_id: 1, name: "Cold Brew Cam Sả", price: 45000 },
        { id: 6, category_id: 2, name: "Trà đào cam sả", price: 42000 },
        { id: 7, category_id: 2, name: "Trà vải hạt chia", price: 42000 },
        { id: 8, category_id: 2, name: "Trà sữa Ô Long nướng", price: 45000 },
        { id: 9, category_id: 2, name: "Trà sữa Trân châu đường đen", price: 48000 },
        { id: 10, category_id: 3, name: "Matcha Đá Xay Kem Cheese", price: 52000 },
        { id: 11, category_id: 3, name: "Cookie Cream Đá Xay", price: 50000 },
        { id: 12, category_id: 4, name: "Bánh Croissant bơ tỏi", price: 35000 },
        { id: 13, category_id: 4, name: "Tiramisu Cacao", price: 42000 },
        { id: 14, category_id: 4, name: "Khô gà lá chanh", price: 25000 }
      ],
      tables: [
        { id: 1, table_code: "B01", table_name: "Bàn 01", area_name: "Tầng trệt", status: "occupied" },
        { id: 2, table_code: "B02", table_name: "Bàn 02", area_name: "Tầng trệt", status: "empty" },
        { id: 3, table_code: "B03", table_name: "Bàn 03", area_name: "Tầng trệt", status: "occupied" },
        { id: 4, table_code: "B04", table_name: "Bàn 04", area_name: "Tầng trệt", status: "empty" },
        { id: 5, table_code: "B05", table_name: "Bàn 05", area_name: "Sân vườn", status: "empty" },
        { id: 6, table_code: "B06", table_name: "Bàn 06", area_name: "Sân vườn", status: "empty" },
        { id: 7, table_code: "L01", table_name: "Bàn Lầu 01", area_name: "Tầng lầu", status: "occupied" },
        { id: 8, table_code: "L02", table_name: "Bàn Lầu 02", area_name: "Tầng lầu", status: "empty" },
        { id: 9, table_code: "L03", table_name: "Bàn Lầu 03", area_name: "Tầng lầu", status: "empty" },
        { id: 10, table_code: "MV0", table_name: "Mang về", area_name: "Quầy thu ngân", status: "empty" }
      ],
      orders: [
        { id: 1, order_code: "CF-1001", table_id: 1, table_name: "Bàn 01", subtotal: 93000, discount_amount: 0, total_amount: 93000, payment_method: "vietqr", status: "open", items: [{ product_id: 1, product_name: "Cà phê sữa đá", qty: 2, unit_price: 29000, line_total: 58000 }, { product_id: 12, product_name: "Bánh Croissant bơ tỏi", qty: 1, unit_price: 35000, line_total: 35000 }] },
        { id: 2, order_code: "CF-1002", table_id: 3, table_name: "Bàn 03", subtotal: 129000, discount_amount: 0, total_amount: 129000, payment_method: "vietqr", status: "open", items: [{ product_id: 6, product_name: "Trà đào cam sả", qty: 2, unit_price: 42000, line_total: 84000 }, { product_id: 8, product_name: "Trà sữa Ô Long nướng", qty: 1, unit_price: 45000, line_total: 45000 }] },
        { id: 3, order_code: "CF-1003", table_id: 7, table_name: "Bàn Lầu 01", subtotal: 146000, discount_amount: 0, total_amount: 146000, payment_method: "cash", status: "open", items: [{ product_id: 10, product_name: "Matcha Đá Xay Kem Cheese", qty: 2, unit_price: 52000, line_total: 104000 }, { product_id: 13, product_name: "Tiramisu Cacao", qty: 1, unit_price: 42000, line_total: 42000 }] },
        { id: 4, order_code: "CF-0998", table_id: 2, table_name: "Bàn 02", subtotal: 139000, discount_amount: 0, total_amount: 139000, payment_method: "vietqr", status: "paid", items: [{ product_id: 4, product_name: "Cà phê muối kem béo", qty: 3, unit_price: 38000, line_total: 114000 }, { product_id: 14, product_name: "Khô gà lá chanh", qty: 1, unit_price: 25000, line_total: 25000 }] },
        { id: 5, order_code: "CF-0999", table_id: 5, table_name: "Bàn 05", subtotal: 148000, discount_amount: 0, total_amount: 148000, payment_method: "cash", status: "paid", items: [{ product_id: 3, product_name: "Bạc xỉu đá", qty: 2, unit_price: 32000, line_total: 64000 }, { product_id: 6, product_name: "Trà đào cam sả", qty: 2, unit_price: 42000, line_total: 84000 }] }
      ]
    };
  }
  function load() {
    try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {}
    const s = initialState(); save(s); return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

  // Tự động cấp phiên demo để khách vào thẳng màn hình POS 3 cột trải nghiệm ngay lập tức
  try {
    if (!localStorage.getItem("vk_pos_cafe_token") && !sessionStorage.getItem("vk_pos_logged_out")) {
      localStorage.setItem("vk_pos_cafe_token", "demo-pos");
    }
  } catch {}

  window.VIETKIT_POS_DEMO_API = async function (url, options = {}) {
    const db = load();
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const p = new URL(url, "http://demo.local").pathname;

    if (p === "/api/auth/login" && method === "POST") {
      if ((body.username === "admin" && body.password === "admin123") || (body.username === "thungan" && body.password === "123456")) {
        return { token: "demo-pos", user: { username: body.username, full_name: body.username === "admin" ? "Quản Lý Quán (Demo)" : "Thu Ngân (Demo)", role: body.username } };
      }
      throw new Error("Sai tài khoản (Demo: admin / admin123).");
    }

    if (p === "/api/pos/bootstrap") {
      const tables = db.tables.map((t) => {
        const ao = db.orders.find((o) => o.table_id === t.id && o.status === "open");
        return { ...t, active_order: ao ? { id: ao.id, order_code: ao.order_code, total_amount: ao.total_amount } : null };
      });
      const paid = db.orders.filter((o) => o.status === "paid");
      const open = db.orders.filter((o) => o.status === "open");
      return {
        settings: db.settings,
        categories: db.categories,
        products: db.products,
        tables,
        recentOrders: [...db.orders].reverse(),
        stats: {
          paid_orders: paid.length,
          open_orders: open.length,
          revenue_paid: paid.reduce((s, x) => s + x.total_amount, 0),
          revenue_qr: paid.filter((x) => x.payment_method === "vietqr").reduce((s, x) => s + x.total_amount, 0),
          revenue_cash: paid.filter((x) => x.payment_method === "cash").reduce((s, x) => s + x.total_amount, 0)
        }
      };
    }

    const mOrder = p.match(/^\/api\/pos\/tables\/(\d+)\/order$/);
    if (mOrder && method === "GET") {
      const tid = Number(mOrder[1]);
      return { order: db.orders.find((o) => o.table_id === tid && o.status === "open") || null };
    }

    const mItems = p.match(/^\/api\/pos\/tables\/(\d+)\/items$/);
    if (mItems && method === "POST") {
      const tid = Number(mItems[1]);
      const tbl = db.tables.find((t) => t.id === tid);
      const prod = db.products.find((x) => x.id === Number(body.product_id));
      let ord = db.orders.find((o) => o.table_id === tid && o.status === "open");
      if (!ord) {
        ord = { id: ++db.nextId, order_code: `CF-${Math.floor(1000 + Math.random() * 9000)}`, table_id: tid, table_name: tbl.table_name, subtotal: 0, discount_amount: 0, total_amount: 0, payment_method: "vietqr", status: "open", items: [] };
        db.orders.push(ord);
        if (tbl.table_code !== "MV0") tbl.status = "occupied";
      }
      const ex = ord.items.find((i) => i.product_id === prod.id);
      const delta = Number(body.qty ?? 1);
      if (ex) {
        ex.qty += delta;
        if (ex.qty <= 0) ord.items = ord.items.filter((i) => i.product_id !== prod.id);
        else ex.line_total = ex.qty * ex.unit_price;
      } else if (delta > 0) {
        ord.items.push({ product_id: prod.id, product_name: prod.name, qty: delta, unit_price: prod.price, line_total: delta * prod.price });
      }
      ord.subtotal = ord.items.reduce((s, x) => s + x.line_total, 0);
      ord.total_amount = Math.max(0, ord.subtotal - ord.discount_amount);
      save(db);
      return { order: ord };
    }

    const mMove = p.match(/^\/api\/pos\/orders\/(\d+)\/move$/);
    if (mMove && method === "POST") {
      const ord = db.orders.find((o) => o.id === Number(mMove[1]));
      const oldT = db.tables.find((t) => t.id === ord.table_id);
      const newT = db.tables.find((t) => t.id === Number(body.target_table_id));
      if (oldT) oldT.status = "empty";
      newT.status = "occupied";
      ord.table_id = newT.id;
      ord.table_name = newT.table_name;
      save(db);
      return { order: ord };
    }

    const mPay = p.match(/^\/api\/pos\/orders\/(\d+)\/pay$/);
    if (mPay && method === "POST") {
      const ord = db.orders.find((o) => o.id === Number(mPay[1]));
      ord.discount_amount = Math.max(0, Number(body.discount_amount) || 0);
      ord.total_amount = Math.max(0, ord.subtotal - ord.discount_amount);
      ord.payment_method = body.payment_method === "cash" ? "cash" : "vietqr";
      ord.status = "paid";
      const tbl = db.tables.find((t) => t.id === ord.table_id);
      if (tbl) tbl.status = "empty";
      save(db);
      return { order: ord };
    }

    if (p === "/api/pos/products" && method === "POST") {
      const np = { id: ++db.nextId, category_id: Number(body.category_id), name: body.name, price: Number(body.price) };
      db.products.push(np);
      save(db);
      return np;
    }

    throw new Error("Endpoint không tồn tại trong Demo.");
  };
})();
