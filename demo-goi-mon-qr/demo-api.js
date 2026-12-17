(function () {
  const KEY = "vk_demo_viettable_qr_v2";
  function createSeed() {
    return {
      nextOrderId: 10, nextItemId: 20, nextCallId: 5, nextMenuId: 15,
      tables: [
        { id: 1, table_code: "B01", table_name: "Bàn 01 - Cửa kính", zone: "Tầng 1", seats: 4, status: "occupied" },
        { id: 2, table_code: "B02", table_name: "Bàn 02 - Trung tâm", zone: "Tầng 1", seats: 4, status: "empty" },
        { id: 3, table_code: "B03", table_name: "Bàn 03 - Gia đình", zone: "Tầng 1", seats: 6, status: "occupied" },
        { id: 4, table_code: "B04", table_name: "Bàn 04 - Góc xanh", zone: "Tầng 1", seats: 4, status: "empty" },
        { id: 5, table_code: "B05", table_name: "Bàn 05 - Sân vườn", zone: "Sân vườn", seats: 6, status: "empty" },
        { id: 6, table_code: "B06", table_name: "Bàn 06 - Sân vườn", zone: "Sân vườn", seats: 4, status: "empty" },
        { id: 7, table_code: "VIP1", table_name: "Phòng VIP 01", zone: "Tầng 2", seats: 10, status: "empty" },
        { id: 8, table_code: "VIP2", table_name: "Phòng VIP 02", zone: "Tầng 2", seats: 8, status: "empty" }
      ],
      categories: [
        { id: 1, name: "Lẩu & Nướng" }, { id: 2, name: "Món Chính" },
        { id: 3, name: "Khai Vị" }, { id: 4, name: "Đồ Uống & Tráng Miệng" }
      ],
      menu: [
        { id: 1, category_id: 1, category_name: "Lẩu & Nướng", name: "Lẩu Thái Tomyum Hải Sản (Nồi lớn)", price: 289000, image_key: "hotpot", spicy_options: 1, is_available: 1, description: "Tôm sú, mực tươi, nghêu, nấm kim châm & rau lẩu" },
        { id: 2, category_id: 1, category_name: "Lẩu & Nướng", name: "Ba Chỉ Bò Mỹ Nướng Sốt Tiêu Đen", price: 159000, image_key: "grill", spicy_options: 1, is_available: 1, description: "250g ba chỉ bò Mỹ ướp sốt tiêu đen thơm lừng" },
        { id: 3, category_id: 1, category_name: "Lẩu & Nướng", name: "Sườn Nướng Tảng BBQ Mật Ong", price: 215000, image_key: "grill", spicy_options: 1, is_available: 1, description: "Sườn non nướng mềm kèm khoai tây chiên & salad" },
        { id: 4, category_id: 2, category_name: "Món Chính", name: "Cơm Chiên Hải Sản Trứng Muối", price: 89000, image_key: "rice", spicy_options: 0, is_available: 1, description: "Hạt cơm tơi vàng quyện sốt trứng muối béo nhẹ" },
        { id: 5, category_id: 2, category_name: "Món Chính", name: "Mì Ý Bò Bằm Phô Mai Đút Lò", price: 95000, image_key: "pasta", spicy_options: 0, is_available: 1, description: "Sốt cà chua tươi hầm thịt bò Úc & phô mai kéo sợi" },
        { id: 6, category_id: 2, category_name: "Món Chính", name: "Bò Lúc Lắc Khoai Tây Chiên", price: 135000, image_key: "steak", spicy_options: 1, is_available: 1, description: "Thăn bò mềm áp chảo lửa lớn cùng ớt chuông" },
        { id: 7, category_id: 3, category_name: "Khai Vị", name: "Gỏi Ngó Sen Tôm Thịt", price: 75000, image_key: "salad", spicy_options: 1, is_available: 1, description: "Ngó sen giòn rụm kèm bánh phồng tôm nhà làm" },
        { id: 8, category_id: 3, category_name: "Khai Vị", name: "Khoai Tây Lắc Phô Mai", price: 45000, image_key: "fries", spicy_options: 0, is_available: 1, description: "Chiên giòn rụm phủ bột phô mai Hàn Quốc" },
        { id: 9, category_id: 3, category_name: "Khai Vị", name: "Chả Giò Hải Sản Mayonnaise", price: 68000, image_key: "roll", spicy_options: 0, is_available: 1, description: "6 cuốn chả giò nhân tôm cua giòn tan" },
        { id: 10, category_id: 4, category_name: "Đồ Uống & Tráng Miệng", name: "Trà Đào Cam Sả (Ly lớn)", price: 39000, image_key: "drink", spicy_options: 0, is_available: 1, description: "Trà đen ủ lạnh cùng đào miếng giòn & sả tươi" },
        { id: 11, category_id: 4, category_name: "Đồ Uống & Tráng Miệng", name: "Bia Tươi Thủ Công (Tháp 1.5L)", price: 145000, image_key: "beer", spicy_options: 0, is_available: 1, description: "Lạnh sâu 4°C, vị hoa bia dịu nhẹ" },
        { id: 12, category_id: 4, category_name: "Đồ Uống & Tráng Miệng", name: "Chè Khúc Bạch Hạnh Nhân", price: 38000, image_key: "dessert", spicy_options: 0, is_available: 1, description: "Khúc bạch nhà làm vị phô mai & trà xanh" }
      ],
      orders: [
        { id: 1, order_code: "VT-2612-001", table_id: 1, table_code: "B01", customer_name: "Nhóm anh Minh (B01)", subtotal: 487000, discount: 0, total_amount: 487000, status: "open", created_at: "2026-12-17" },
        { id: 2, order_code: "VT-2612-002", table_id: 3, table_code: "B03", customer_name: "Gia đình chị Hạnh (B03)", subtotal: 379000, discount: 0, total_amount: 379000, status: "open", created_at: "2026-12-17" },
        { id: 3, order_code: "VT-2612-901", table_id: 2, table_code: "B02", customer_name: "Bàn 02 - Khách lẻ", subtotal: 520000, discount: 0, total_amount: 520000, payment_method: "vietqr", status: "paid", created_at: "2026-12-14" },
        { id: 4, order_code: "VT-2612-902", table_id: 5, table_code: "B05", customer_name: "Bàn 05 - Sinh nhật", subtotal: 980000, discount: 0, total_amount: 980000, payment_method: "vietqr", status: "paid", created_at: "2026-12-15" },
        { id: 5, order_code: "VT-2612-903", table_id: 4, table_code: "B04", customer_name: "Bàn 04 - Văn phòng", subtotal: 415000, discount: 0, total_amount: 415000, payment_method: "cash", status: "paid", created_at: "2026-12-16" },
        { id: 6, order_code: "VT-2612-904", table_id: 7, table_code: "VIP1", customer_name: "VIP 01 - Liên hoan", subtotal: 1450000, discount: 0, total_amount: 1450000, payment_method: "vietqr", status: "paid", created_at: "2026-12-16" },
        { id: 7, order_code: "VT-2612-905", table_id: 6, table_code: "B06", customer_name: "Bàn 06 - Gia đình", subtotal: 635000, discount: 0, total_amount: 635000, payment_method: "cash", status: "paid", created_at: "2026-12-17" }
      ],
      items: [
        { id: 1, order_id: 1, menu_item_id: 1, item_name: "Lẩu Thái Tomyum Hải Sản (Nồi lớn)", unit_price: 289000, qty: 1, note: "Cay vừa, nhiều rau", kitchen_status: "cooking" },
        { id: 2, order_id: 1, menu_item_id: 2, item_name: "Ba Chỉ Bò Mỹ Nướng Sốt Tiêu Đen", unit_price: 159000, qty: 1, note: "Chín vừa", kitchen_status: "pending" },
        { id: 3, order_id: 1, menu_item_id: 10, item_name: "Trà Đào Cam Sả (Ly lớn)", unit_price: 39000, qty: 1, note: "Ít đá", kitchen_status: "served" },
        { id: 4, order_id: 2, menu_item_id: 3, item_name: "Sườn Nướng Tảng BBQ Mật Ong", unit_price: 215000, qty: 1, note: "Không cay (có trẻ nhỏ)", kitchen_status: "pending" },
        { id: 5, order_id: 2, menu_item_id: 4, item_name: "Cơm Chiên Hải Sản Trứng Muối", unit_price: 89000, qty: 1, note: "", kitchen_status: "cooking" },
        { id: 6, order_id: 2, menu_item_id: 7, item_name: "Gỏi Ngó Sen Tôm Thịt", unit_price: 75000, qty: 1, note: "Để riêng nước chấm", kitchen_status: "served" }
      ],
      calls: [{ id: 1, table_id: 1, table_code: "B01", table_name: "Bàn 01 - Cửa kính", call_type: "ice", message: "Bàn B01 xin thêm 1 xô đá & chén đũa", resolved: 0 }]
    };
  }
  function load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} const s = createSeed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

  window.VIETTABLE_DEMO_API = async function (url, opts = {}, token = "") {
    const s = load();
    const m = (opts.method || "GET").toUpperCase();
    const b = opts.body ? JSON.parse(opts.body) : {};

    if (url === "/api/auth/login" && m === "POST") {
      if ((b.username === "admin" && b.password === "admin123") || (b.username === "bep" && b.password === "123456")) {
        const isAdm = b.username === "admin";
        return { token: "demo-staff-token", user: { id: isAdm ? 1 : 2, username: b.username, full_name: isAdm ? "Quản Lý Nhà Hàng" : "Bếp Trưởng Minh Tuấn", role: isAdm ? "admin" : "kitchen" } };
      }
      throw new Error("Sai tài khoản (Demo: admin/admin123 hoặc bep/123456).");
    }
    if (url === "/api/auth/register" && m === "POST") {
      return { token: "demo-staff-token", user: { id: 9, username: b.email, full_name: b.full_name, role: "admin" } };
    }
    if (url === "/api/auth/oauth/demo" && m === "POST") {
      const g = b.provider !== "facebook";
      return { token: "demo-staff-token", user: { id: g ? 10 : 11, username: g ? "quanly@gmail.com" : "bep@facebook.com", full_name: g ? "Quản Lý Google OAuth" : "Thu Ngân Facebook OAuth", role: "admin" } };
    }
    if (url === "/api/auth/forgot-password" && m === "POST") return { message: "Đã gửi mã OTP 6 số (Demo).", demo_otp: "482916" };
    if (url === "/api/auth/reset-password" && m === "POST") return { message: "Đặt lại mật khẩu thành công!" };

    if (url === "/api/bootstrap") return { tables: s.tables, categories: s.categories, menu: s.menu };

    const sesM = url.match(/^\/api\/tables\/([^/]+)\/session$/);
    if (sesM) {
      const code = decodeURIComponent(sesM[1]).toUpperCase();
      const table = s.tables.find((t) => t.table_code === code);
      const order = s.orders.find((o) => o.table_id === table.id && o.status === "open") || null;
      const items = order ? s.items.filter((i) => i.order_id === order.id).reverse() : [];
      return { table, order, items };
    }

    const ordM = url.match(/^\/api\/tables\/([^/]+)\/order$/);
    if (ordM && m === "POST") {
      const code = decodeURIComponent(ordM[1]).toUpperCase();
      const table = s.tables.find((t) => t.table_code === code);
      let order = s.orders.find((o) => o.table_id === table.id && o.status === "open");
      if (!order) {
        order = { id: s.nextOrderId++, order_code: `VT-${Date.now().toString().slice(-6)}`, table_id: table.id, table_code: table.table_code, customer_name: b.customer_name || `Khách bàn ${table.table_code}`, subtotal: 0, discount: 0, total_amount: 0, status: "open", created_at: "2026-12-17" };
        s.orders.unshift(order); table.status = "occupied";
      }
      (b.items || []).forEach((c) => {
        const mi = s.menu.find((x) => x.id === Number(c.menu_item_id));
        if (!mi) return;
        s.items.push({ id: s.nextItemId++, order_id: order.id, menu_item_id: mi.id, item_name: mi.name, unit_price: mi.price, qty: Number(c.qty) || 1, note: c.note || "", kitchen_status: "pending" });
      });
      order.subtotal = s.items.filter((i) => i.order_id === order.id).reduce((sum, i) => sum + i.unit_price * i.qty, 0);
      order.total_amount = Math.max(0, order.subtotal - (order.discount || 0));
      save(s);
      return { message: "Đã gửi món thẳng xuống Bếp KDS!", order };
    }

    const callM = url.match(/^\/api\/tables\/([^/]+)\/call$/);
    if (callM && m === "POST") {
      const code = decodeURIComponent(callM[1]).toUpperCase();
      const table = s.tables.find((t) => t.table_code === code);
      const msgs = { staff: `Bàn ${code} gọi nhân viên hỗ trợ`, bill: `Bàn ${code} yêu cầu tính tiền`, ice: `Bàn ${code} xin thêm đá / chén đũa` };
      s.calls.unshift({ id: s.nextCallId++, table_id: table.id, table_code: code, table_name: table.table_name, call_type: b.call_type || "staff", message: msgs[b.call_type] || msgs.staff, resolved: 0 });
      save(s);
      return { message: "Đã gửi tín hiệu tới quầy Thu ngân & Bếp!" };
    }

    if (url === "/api/kds/queue") {
      const openIds = new Set(s.orders.filter((o) => o.status === "open").map((o) => o.id));
      const tickets = s.items.filter((i) => openIds.has(i.order_id)).map((i) => {
        const o = s.orders.find((x) => x.id === i.order_id);
        return { ...i, order_code: o.order_code, table_code: o.table_code };
      });
      return { tickets, calls: s.calls.filter((c) => !c.resolved) };
    }

    if (!token) throw new Error("Vui lòng đăng nhập (admin/admin123 hoặc Google OAuth).");

    const kdsM = url.match(/^\/api\/kds\/items\/(\d+)\/status$/);
    if (kdsM && m === "PATCH") {
      const it = s.items.find((i) => i.id === Number(kdsM[1]));
      if (it) it.kitchen_status = b.status;
      save(s); return { ok: true };
    }
    const resC = url.match(/^\/api\/kds\/calls\/(\d+)\/resolve$/);
    if (resC && m === "PATCH") {
      const c = s.calls.find((x) => x.id === Number(resC[1]));
      if (c) c.resolved = 1;
      save(s); return { ok: true };
    }

    if (url === "/api/admin/overview") {
      const tables = s.tables.map((t) => {
        const o = s.orders.find((x) => x.table_id === t.id && x.status === "open");
        const cnt = o ? s.items.filter((i) => i.order_id === o.id).length : 0;
        return { ...t, open_order_id: o ? o.id : null, order_code: o ? o.order_code : null, open_total: o ? o.total_amount : 0, item_count: cnt };
      });
      const paidOrders = s.orders.filter((o) => o.status === "paid");
      const kpi = {
        total_revenue: paidOrders.reduce((a, b) => a + b.total_amount, 0),
        qr_revenue: paidOrders.filter((o) => o.payment_method === "vietqr").reduce((a, b) => a + b.total_amount, 0),
        cash_revenue: paidOrders.filter((o) => o.payment_method === "cash").reduce((a, b) => a + b.total_amount, 0),
        open_tables: s.orders.filter((o) => o.status === "open").length
      };
      const byDay = {};
      paidOrders.forEach((o) => { byDay[o.created_at] = (byDay[o.created_at] || 0) + o.total_amount; });
      const daily = Object.keys(byDay).sort().map((day) => ({ day, revenue: byDay[day] }));
      return { kpi, tables, paidOrders, daily, menu: s.menu };
    }

    const payM = url.match(/^\/api\/admin\/orders\/(\d+)\/pay$/);
    if (payM && m === "POST") {
      const o = s.orders.find((x) => x.id === Number(payM[1]));
      o.discount = Number(b.discount) || 0;
      o.total_amount = Math.max(0, o.subtotal - o.discount);
      o.payment_method = b.payment_method || "vietqr";
      o.status = "paid";
      const t = s.tables.find((x) => x.id === o.table_id); if (t) t.status = "empty";
      s.calls.forEach((c) => { if (c.table_id === o.table_id) c.resolved = 1; });
      save(s); return { ok: true };
    }

    if (url === "/api/admin/menu" && m === "POST") {
      const cat = s.categories.find((c) => c.id === Number(b.category_id)) || s.categories[0];
      s.menu.unshift({ id: s.nextMenuId++, category_id: cat.id, category_name: cat.name, name: b.name, price: Number(b.price), image_key: "grill", spicy_options: 1, is_available: 1, description: b.description || "" });
      save(s); return { ok: true };
    }

    const tmM = url.match(/^\/api\/admin\/menu\/(\d+)\/toggle$/);
    if (tmM && m === "PATCH") {
      const mi = s.menu.find((x) => x.id === Number(tmM[1]));
      if (mi) mi.is_available = mi.is_available ? 0 : 1;
      save(s); return { ok: true };
    }

    throw new Error("Endpoint demo không hỗ trợ: " + url);
  };
})();
