// Live Demo in-browser API cho VietBrew POS Cafe & Trà Sữa v2.0 (GitHub Pages)
(function () {
  const KEY = "vk_demo_pos_v2_state";
  const SHOP = { name: "VIETBREW COFFEE & TEA", bank: "VCB", account: "1031183832", accountName: "VIETBREW COFFEE" };

  function createSeed() {
    return {
      nextU: 4, nextP: 13, nextO: 7, nextOi: 20, nextM: 4, nextSh: 2, otps: {},
      users: [
        { id: 1, username: "admin", email: "admin@vietbrew.vn", password: "admin123", full_name: "Quản Lý Cửa Hàng", role: "admin", auth_provider: "local" },
        { id: 2, username: "thungan", email: "thungan@vietbrew.vn", password: "123456", full_name: "Nguyễn Bảo Ngọc", role: "cashier", auth_provider: "local" },
        { id: 3, username: "minh.barista", email: "minh.barista@gmail.com", password: null, full_name: "Trần Minh Barista", role: "cashier", auth_provider: "google" }
      ],
      categories: [
        { id: 1, name: "Cà phê" }, { id: 2, name: "Trà sữa" }, { id: 3, name: "Trà trái cây" }, { id: 4, name: "Đá xay & Matcha" }, { id: 5, name: "Bánh ngọt" }
      ],
      products: [
        { id: 1, category_id: 1, name: "Cà Phê Sữa Đá Sài Gòn", price: 29000, image_key: "coffee", has_options: 1, is_available: 1 },
        { id: 2, category_id: 1, name: "Bạc Xỉu Kem Muối", price: 35000, image_key: "bacxiu", has_options: 1, is_available: 1 },
        { id: 3, category_id: 1, name: "Cold Brew Cam Sả", price: 45000, image_key: "coldbrew", has_options: 1, is_available: 1 },
        { id: 4, category_id: 2, name: "Trà Sữa Trân Châu Đường Đen", price: 42000, image_key: "milktea", has_options: 1, is_available: 1 },
        { id: 5, category_id: 2, name: "Trà Sữa Oolong Nướng Kem Cheese", price: 48000, image_key: "oolong", has_options: 1, is_available: 1 },
        { id: 6, category_id: 3, name: "Trà Đào Cam Sả Nhiệt Đới", price: 42000, image_key: "peachtea", has_options: 1, is_available: 1 },
        { id: 7, category_id: 3, name: "Trà Dâu Tằm Đác Thơm", price: 45000, image_key: "berrytea", has_options: 1, is_available: 1 },
        { id: 8, category_id: 4, name: "Matcha Uji Nhật Bản Đá Xay", price: 52000, image_key: "matcha", has_options: 1, is_available: 1 },
        { id: 9, category_id: 4, name: "Chocolate Cookie Đá Xay", price: 49000, image_key: "choco", has_options: 1, is_available: 1 },
        { id: 10, category_id: 5, name: "Bánh Croissant Bơ Pháp", price: 35000, image_key: "croissant", has_options: 0, is_available: 1 },
        { id: 11, category_id: 5, name: "Bánh Tiramisu Cà Phê", price: 45000, image_key: "tiramisu", has_options: 0, is_available: 1 },
        { id: 12, category_id: 5, name: "Bánh Mousse Chanh Dây", price: 42000, image_key: "mousse", has_options: 0, is_available: 1 }
      ],
      tables: [
        { id: 1, code: "T01", name: "Bàn 01", area: "Tầng trệt", status: "occupied" },
        { id: 2, code: "T02", name: "Bàn 02", area: "Tầng trệt", status: "empty" },
        { id: 3, code: "T03", name: "Bàn 03", area: "Tầng trệt", status: "occupied" },
        { id: 4, code: "T04", name: "Bàn 04", area: "Tầng trệt", status: "empty" },
        { id: 5, code: "SV1", name: "Sân vườn 1", area: "Sân vườn", status: "empty" },
        { id: 6, code: "SV2", name: "Sân vườn 2", area: "Sân vườn", status: "empty" },
        { id: 7, code: "L01", name: "Lầu 1 - 01", area: "Tầng lầu", status: "empty" },
        { id: 8, code: "L02", name: "Lầu 1 - 02", area: "Tầng lầu", status: "empty" },
        { id: 9, code: "MV1", name: "Mang về 01", area: "Mang về", status: "empty" },
        { id: 10, code: "MV2", name: "App Grab/Shopee", area: "Mang về", status: "empty" }
      ],
      members: [
        { id: 1, phone: "0901234567", full_name: "Lê Thảo Vy", points: 42, total_spent: 420000 },
        { id: 2, phone: "0912345678", full_name: "Nguyễn Hoàng Nam", points: 28, total_spent: 285000 }
      ],
      shifts: [{ id: 1, user_id: 1, staff_name: "Quản Lý Cửa Hàng", opening_cash: 1000000, closing_cash: null, expected_cash: null, diff_cash: null, status: "open", opened_at: "2026-12-10 07:30" }],
      orders: [
        { id: 1, order_code: "VB-1001", table_id: 2, shift_id: 1, member_id: 1, subtotal: 134000, discount: 10000, total_amount: 124000, payment_method: "vietqr", status: "paid", paid_at: "2026-12-10 08:15" },
        { id: 2, order_code: "VB-1002", table_id: 5, shift_id: 1, member_id: 2, subtotal: 149000, discount: 0, total_amount: 149000, payment_method: "cash", status: "paid", paid_at: "2026-12-10 09:20" },
        { id: 3, order_code: "VB-1003", table_id: 9, shift_id: 1, member_id: null, subtotal: 114000, discount: 0, total_amount: 114000, payment_method: "vietqr", status: "paid", paid_at: "2026-12-10 10:40" },
        { id: 4, order_code: "VB-1004", table_id: 7, shift_id: 1, member_id: null, subtotal: 188000, discount: 20000, total_amount: 168000, payment_method: "cash", status: "paid", paid_at: "2026-12-10 13:10" },
        { id: 5, order_code: "VB-OPEN01", table_id: 1, shift_id: 1, member_id: null, subtotal: 103000, discount: 0, total_amount: 103000, payment_method: "vietqr", status: "open", paid_at: null },
        { id: 6, order_code: "VB-OPEN03", table_id: 3, shift_id: 1, member_id: null, subtotal: 85000, discount: 0, total_amount: 85000, payment_method: "vietqr", status: "open", paid_at: null }
      ],
      items: [
        { id: 1, order_id: 1, product_id: 4, product_name: "Trà Sữa Trân Châu Đường Đen", size_label: "L (+10k)", sugar_label: "70% đường", ice_label: "Ít đá", toppings_text: "Trân châu đen (+7k)", note: "", unit_price: 59000, qty: 2, line_total: 118000 },
        { id: 2, order_id: 2, product_id: 8, product_name: "Matcha Uji Nhật Bản Đá Xay", size_label: "L (+10k)", sugar_label: "50% đường", ice_label: "Đá vừa", toppings_text: "Kem cheese (+10k)", note: "", unit_price: 72000, qty: 2, line_total: 144000 },
        { id: 3, order_id: 3, product_id: 5, product_name: "Trà Sữa Oolong Nướng Kem Cheese", size_label: "M (+5k)", sugar_label: "50% đường", ice_label: "Ít đá", toppings_text: "Pudding trứng (+8k)", note: "", unit_price: 61000, qty: 2, line_total: 122000 },
        { id: 4, order_id: 4, product_id: 1, product_name: "Cà Phê Sữa Đá Sài Gòn", size_label: "M (+5k)", sugar_label: "100% đường", ice_label: "Đá vừa", toppings_text: "", note: "", unit_price: 34000, qty: 4, line_total: 136000 },
        { id: 5, order_id: 5, product_id: 4, product_name: "Trà Sữa Trân Châu Đường Đen", size_label: "L (+10k)", sugar_label: "50% đường", ice_label: "Ít đá", toppings_text: "Trân châu đen (+7k), Kem cheese (+10k)", note: "Ít ngọt", unit_price: 69000, qty: 1, line_total: 69000 },
        { id: 6, order_id: 5, product_id: 1, product_name: "Cà Phê Sữa Đá Sài Gòn", size_label: "M (+5k)", sugar_label: "100% đường", ice_label: "Đá vừa", toppings_text: "", note: "", unit_price: 34000, qty: 1, line_total: 34000 },
        { id: 7, order_id: 6, product_id: 3, product_name: "Cold Brew Cam Sả", size_label: "M (+5k)", sugar_label: "30% đường", ice_label: "Ít đá", toppings_text: "", note: "", unit_price: 50000, qty: 1, line_total: 50000 },
        { id: 8, order_id: 6, product_id: 10, product_name: "Bánh Croissant Bơ Pháp", size_label: "Tiêu chuẩn", sugar_label: "", ice_label: "", toppings_text: "", note: "Hâm nóng", unit_price: 35000, qty: 1, line_total: 35000 }
      ]
    };
  }

  function load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} const s = createSeed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
  function recalc(st, oid) {
    const o = st.orders.find((x) => x.id === oid);
    if (!o) return;
    o.subtotal = st.items.filter((i) => i.order_id === oid).reduce((s, i) => s + i.line_total, 0);
    o.total_amount = Math.max(0, o.subtotal - (o.discount || 0));
  }

  window.VIETKIT_POS_V2_DEMO_API = async function (url, options = {}, token = "") {
    const method = (options.method || "GET").toUpperCase();
    const b = options.body ? JSON.parse(options.body) : {};
    const st = load();
    const uid = token && token.startsWith("demo-pos-") ? Number(token.replace("demo-pos-", "")) : 0;
    const me = st.users.find((u) => u.id === uid) || null;

    if (url === "/api/auth/login" && method === "POST") {
      const idv = String(b.identifier || "").toLowerCase();
      const u = st.users.find((x) => x.username === idv || x.email.toLowerCase() === idv);
      if (!u || u.password !== b.password) throw new Error("Sai tài khoản hoặc mật khẩu (admin/admin123).");
      return { token: `demo-pos-${u.id}`, user: u };
    }
    if (url === "/api/auth/register" && method === "POST") {
      const email = String(b.email || "").toLowerCase();
      if (st.users.some((u) => u.email.toLowerCase() === email)) throw new Error("Email nhân viên đã tồn tại.");
      const u = { id: st.nextU++, username: email.split("@")[0], email, password: b.password, full_name: b.full_name, role: b.role || "cashier", auth_provider: "local" };
      st.users.push(u); save(st); return { token: `demo-pos-${u.id}`, user: u };
    }
    if (url === "/api/auth/oauth/demo" && method === "POST") {
      const email = String(b.email || "").toLowerCase();
      let u = st.users.find((x) => x.email.toLowerCase() === email);
      if (!u) { u = { id: st.nextU++, username: email.split("@")[0], email, password: null, full_name: b.full_name, role: "cashier", auth_provider: b.provider }; st.users.push(u); save(st); }
      return { token: `demo-pos-${u.id}`, user: u };
    }
    if (url === "/api/auth/forgot-password" && method === "POST") {
      const email = String(b.email || "").toLowerCase();
      if (!st.users.some((u) => u.email.toLowerCase() === email)) throw new Error("Không tìm thấy Email nhân viên.");
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      st.otps[email] = otp; save(st); return { demo_otp: otp };
    }
    if (url === "/api/auth/reset-password" && method === "POST") {
      const email = String(b.email || "").toLowerCase();
      if (st.otps[email] !== String(b.otp || "").trim()) throw new Error("OTP không đúng.");
      const u = st.users.find((x) => x.email.toLowerCase() === email);
      if (u) u.password = b.new_password; delete st.otps[email]; save(st); return { ok: true };
    }
    if (!me) throw new Error("Chưa đăng nhập.");

    if (url === "/api/pos/bootstrap") {
      const activeShift = st.shifts.find((s) => s.status === "open") || null;
      const paid = st.orders.filter((o) => o.status === "paid" && (!activeShift || o.shift_id === activeShift.id));
      const cashRev = paid.filter((o) => o.payment_method === "cash").reduce((s, o) => s + o.total_amount, 0);
      const qrRev = paid.filter((o) => o.payment_method === "vietqr").reduce((s, o) => s + o.total_amount, 0);
      const tables = st.tables.map((t) => {
        const ao = st.orders.find((o) => o.table_id === t.id && o.status === "open");
        const ai = ao ? st.items.filter((i) => i.order_id === ao.id).reduce((s, i) => s + i.qty, 0) : 0;
        return { ...t, active_order_id: ao ? ao.id : null, active_total: ao ? ao.total_amount : 0, active_items: ai };
      });
      const products = st.products.map((p) => ({ ...p, category_name: (st.categories.find((c) => c.id === p.category_id) || {}).name || "" }));
      const recentOrders = st.orders.filter((o) => o.status === "paid").slice().reverse().map((o) => ({
        ...o, table_name: (st.tables.find((t) => t.id === o.table_id) || {}).name || "", member_name: (st.members.find((m) => m.id === o.member_id) || {}).full_name || null
      }));
      const topMap = {};
      const paidIds = new Set(st.orders.filter((o) => o.status === "paid").map((o) => o.id));
      st.items.filter((i) => paidIds.has(i.order_id)).forEach((i) => {
        if (!topMap[i.product_name]) topMap[i.product_name] = { label: i.product_name, qty_sold: 0, revenue: 0 };
        topMap[i.product_name].qty_sold += i.qty; topMap[i.product_name].revenue += i.line_total;
      });
      const topItems = Object.values(topMap).sort((a, b2) => b2.revenue - a.revenue).slice(0, 6);
      return {
        user: me, shop: SHOP, activeShift, shifts: st.shifts.slice().reverse(),
        kpi: { total_revenue: cashRev + qrRev, cash_revenue: cashRev, vietqr_revenue: qrRev, paid_orders: paid.length, open_tables: tables.filter((t) => t.status === "occupied").length, expected_cash_in_drawer: (activeShift ? activeShift.opening_cash : 0) + cashRev },
        categories: st.categories, products, tables, recentOrders, members: st.members, topItems
      };
    }

    if (url === "/api/shifts/open" && method === "POST") {
      st.shifts.push({ id: st.nextSh++, user_id: me.id, staff_name: me.full_name, opening_cash: Number(b.opening_cash) || 0, closing_cash: null, diff_cash: null, status: "open", opened_at: new Date().toISOString().replace("T", " ").slice(0, 16) });
      save(st); return { ok: true };
    }
    if (url === "/api/shifts/close" && method === "POST") {
      const sh = st.shifts.find((s) => s.status === "open");
      const cashRev = st.orders.filter((o) => o.shift_id === sh.id && o.status === "paid" && o.payment_method === "cash").reduce((s, o) => s + o.total_amount, 0);
      const exp = sh.opening_cash + cashRev;
      sh.closing_cash = Number(b.closing_cash) || 0; sh.expected_cash = exp; sh.diff_cash = sh.closing_cash - exp; sh.status = "closed";
      save(st); return { diff_cash: sh.diff_cash };
    }

    const tOrd = url.match(/^\/api\/pos\/tables\/(\d+)\/order$/);
    if (tOrd) {
      const o = st.orders.find((x) => x.table_id === Number(tOrd[1]) && x.status === "open") || null;
      return { order: o, items: o ? st.items.filter((i) => i.order_id === o.id) : [] };
    }
    const tAdd = url.match(/^\/api\/pos\/tables\/(\d+)\/items$/);
    if (tAdd && method === "POST") {
      const tid = Number(tAdd[1]);
      const p = st.products.find((x) => x.id === Number(b.product_id));
      let o = st.orders.find((x) => x.table_id === tid && x.status === "open");
      if (!o) {
        const sh = st.shifts.find((s) => s.status === "open");
        o = { id: st.nextO++, order_code: "VB-" + String(Date.now()).slice(-6), table_id: tid, shift_id: sh ? sh.id : null, member_id: null, subtotal: 0, discount: 0, total_amount: 0, payment_method: "vietqr", status: "open" };
        st.orders.push(o);
        const t = st.tables.find((x) => x.id === tid); if (t) t.status = "occupied";
      }
      const up = p.price + (Number(b.extra_price) || 0);
      st.items.push({ id: st.nextOi++, order_id: o.id, product_id: p.id, product_name: p.name, size_label: b.size_label || "M", sugar_label: b.sugar_label || "", ice_label: b.ice_label || "", toppings_text: b.toppings_text || "", note: b.note || "", unit_price: up, qty: 1, line_total: up });
      recalc(st, o.id); save(st); return { order: o };
    }
    const itAdj = url.match(/^\/api\/pos\/order-items\/(\d+)$/);
    if (itAdj && method === "PATCH") {
      const it = st.items.find((x) => x.id === Number(itAdj[1]));
      if (it) {
        it.qty += Number(b.delta) || 0;
        if (it.qty <= 0) st.items = st.items.filter((x) => x.id !== it.id);
        else it.line_total = it.qty * it.unit_price;
        recalc(st, it.order_id);
        if (!st.items.some((x) => x.order_id === it.order_id)) {
          const o = st.orders.find((x) => x.id === it.order_id);
          if (o) { const t = st.tables.find((x) => x.id === o.table_id); if (t) t.status = "empty"; }
          st.orders = st.orders.filter((x) => x.id !== it.order_id);
        }
      }
      save(st); return { ok: true };
    }
    const mv = url.match(/^\/api\/pos\/orders\/(\d+)\/(move|merge)$/);
    if (mv && method === "POST") {
      const src = st.orders.find((x) => x.id === Number(mv[1]));
      const tid = Number(b.target_table_id);
      if (mv[2] === "move") {
        st.tables.find((t) => t.id === src.table_id).status = "empty";
        src.table_id = tid; st.tables.find((t) => t.id === tid).status = "occupied";
      } else {
        const dst = st.orders.find((x) => x.table_id === tid && x.status === "open");
        st.items.filter((i) => i.order_id === src.id).forEach((i) => (i.order_id = dst.id));
        st.tables.find((t) => t.id === src.table_id).status = "empty";
        st.orders = st.orders.filter((x) => x.id !== src.id);
        recalc(st, dst.id);
      }
      save(st); return { ok: true };
    }
    if (url.startsWith("/api/members/lookup")) {
      const ph = new URLSearchParams(url.split("?")[1] || "").get("phone") || "";
      const m = st.members.find((x) => x.phone === ph.trim());
      if (!m) throw new Error("Chưa có hội viên với SĐT này (thử: 0901234567).");
      return m;
    }
    if (url === "/api/members" && method === "POST") {
      const m = { id: st.nextM++, phone: b.phone, full_name: b.full_name, points: 0, total_spent: 0 };
      st.members.push(m); save(st); return m;
    }
    const payM = url.match(/^\/api\/pos\/orders\/(\d+)\/pay$/);
    if (payM && method === "POST") {
      const o = st.orders.find((x) => x.id === Number(payM[1]));
      recalc(st, o.id);
      o.discount = Math.min(o.subtotal, Number(b.discount) || 0);
      o.total_amount = Math.max(0, o.subtotal - o.discount);
      o.payment_method = b.payment_method === "cash" ? "cash" : "vietqr";
      o.cash_received = o.payment_method === "cash" ? Math.max(o.total_amount, Number(b.cash_received) || o.total_amount) : 0;
      o.change_amount = o.payment_method === "cash" ? Math.max(0, o.cash_received - o.total_amount) : 0;
      o.member_id = b.member_id || null;
      o.status = "paid"; o.paid_at = new Date().toISOString().replace("T", " ").slice(0, 16);
      st.tables.find((t) => t.id === o.table_id).status = "empty";
      if (o.member_id) { const m = st.members.find((x) => x.id === o.member_id); if (m) { m.points += Math.floor(o.total_amount / 10000); m.total_spent += o.total_amount; } }
      save(st);
      const t = st.tables.find((x) => x.id === o.table_id);
      const qrUrl = `https://img.vietqr.io/image/${SHOP.bank}-${SHOP.account}-compact2.png?amount=${o.total_amount}&addInfo=${encodeURIComponent(o.order_code)}&accountName=${encodeURIComponent(SHOP.accountName)}`;
      return { order: { ...o, table_name: t ? t.name : "" }, items: st.items.filter((i) => i.order_id === o.id), qr_url: qrUrl };
    }
    if (url === "/api/products" && method === "POST") {
      st.products.push({ id: st.nextP++, category_id: Number(b.category_id), name: b.name, price: Number(b.price), image_key: b.image_key || "coffee", has_options: b.has_options ? 1 : 0, is_available: 1 });
      save(st); return { ok: true };
    }
    const ptog = url.match(/^\/api\/products\/(\d+)\/toggle$/);
    if (ptog && method === "PATCH") { const p = st.products.find((x) => x.id === Number(ptog[1])); if (p) p.is_available = p.is_available ? 0 : 1; save(st); return { ok: true }; }
    const pdel = url.match(/^\/api\/products\/(\d+)$/);
    if (pdel && method === "DELETE") { st.products = st.products.filter((x) => x.id !== Number(pdel[1])); save(st); return { ok: true }; }
    throw new Error("Không hỗ trợ: " + url);
  };
})();
