// In-browser Interactive Live Demo backend (mirrors exact REST API of Node.js + Express + SQLite version)
(function () {
  const DEMO_KEY = "vietkit_demo_nhatro_db_v2";

  function initialDb() {
    const rooms = [
      { id: 1, room_code: "P101", floor_name: "Tầng 1", area_m2: 25, base_rent: 3500000, status: "occupied", amenities: "Máy lạnh, Tủ lạnh, Gác lửng, Wifi", last_elec_index: 1335, last_water_index: 53 },
      { id: 2, room_code: "P102", floor_name: "Tầng 1", area_m2: 20, base_rent: 3000000, status: "occupied", amenities: "Máy lạnh, Gác lửng, Wifi", last_elec_index: 942, last_water_index: 32 },
      { id: 3, room_code: "P103", floor_name: "Tầng 1", area_m2: 22, base_rent: 3200000, status: "occupied", amenities: "Máy lạnh, Bếp riêng, Wifi", last_elec_index: 695, last_water_index: 38 },
      { id: 4, room_code: "P104", floor_name: "Tầng 1", area_m2: 20, base_rent: 3000000, status: "vacant", amenities: "Máy lạnh, Mới sơn sửa", last_elec_index: 420, last_water_index: 19 },
      { id: 5, room_code: "P201", floor_name: "Tầng 2", area_m2: 26, base_rent: 3600000, status: "occupied", amenities: "Máy lạnh, Ban công", last_elec_index: 1640, last_water_index: 71 },
      { id: 6, room_code: "P202", floor_name: "Tầng 2", area_m2: 22, base_rent: 3100000, status: "occupied", amenities: "Máy lạnh, Cửa sổ trời", last_elec_index: 398, last_water_index: 18 },
      { id: 7, room_code: "P203", floor_name: "Tầng 2", area_m2: 24, base_rent: 3400000, status: "occupied", amenities: "Máy lạnh, Ban công", last_elec_index: 1085, last_water_index: 47 },
      { id: 8, room_code: "P204", floor_name: "Tầng 2", area_m2: 22, base_rent: 3100000, status: "occupied", amenities: "Máy lạnh, Gác lửng", last_elec_index: 268, last_water_index: 14 },
      { id: 9, room_code: "P205", floor_name: "Tầng 2", area_m2: 23, base_rent: 3300000, status: "occupied", amenities: "Máy lạnh, Bếp kệ", last_elec_index: 255, last_water_index: 14 },
      { id: 10, room_code: "P206", floor_name: "Tầng 2", area_m2: 24, base_rent: 3300000, status: "maintenance", amenities: "Đang bảo trì điều hòa", last_elec_index: 100, last_water_index: 5 }
    ];
    const tenants = [
      { id: 1, room_id: 1, full_name: "Nguyễn Minh Anh", phone: "0912345601", cccd: "079201001234", num_people: 2, num_bikes: 2, deposit_amount: 3500000, start_date: "2026-03-01", end_date: "2027-03-01", is_active: 1, note: "HĐ 12 tháng" },
      { id: 2, room_id: 2, full_name: "Trần Quốc Bảo", phone: "0912345602", cccd: "079199002345", num_people: 1, num_bikes: 1, deposit_amount: 3000000, start_date: "2026-04-15", end_date: "2027-04-15", is_active: 1, note: "" },
      { id: 3, room_id: 3, full_name: "Lê Thị Hồng Nhung", phone: "0912345603", cccd: "079202003456", num_people: 2, num_bikes: 1, deposit_amount: 3200000, start_date: "2026-06-01", end_date: "2027-06-01", is_active: 1, note: "" },
      { id: 4, room_id: 5, full_name: "Phạm Đức Huy", phone: "0912345605", cccd: "079198004567", num_people: 2, num_bikes: 2, deposit_amount: 3600000, start_date: "2026-01-10", end_date: "2027-01-10", is_active: 1, note: "" },
      { id: 5, room_id: 6, full_name: "Võ Thanh Thảo", phone: "0912345606", cccd: "079203005678", num_people: 1, num_bikes: 1, deposit_amount: 3100000, start_date: "2026-08-01", end_date: "2027-08-01", is_active: 1, note: "" },
      { id: 6, room_id: 7, full_name: "Đặng Hoàng Nam", phone: "0912345607", cccd: "079197006789", num_people: 2, num_bikes: 2, deposit_amount: 3400000, start_date: "2026-05-05", end_date: "2027-05-05", is_active: 1, note: "" },
      { id: 7, room_id: 8, full_name: "Bùi Ngọc Linh", phone: "0912345608", cccd: "079200007890", num_people: 1, num_bikes: 1, deposit_amount: 3100000, start_date: "2026-09-20", end_date: "2027-09-20", is_active: 1, note: "" },
      { id: 8, room_id: 9, full_name: "Hoàng Gia Kiệt", phone: "0912345609", cccd: "079201008901", num_people: 2, num_bikes: 1, deposit_amount: 3300000, start_date: "2026-10-01", end_date: "2027-10-01", is_active: 1, note: "" }
    ];
    const invoices = [
      { id: 1, invoice_code: "HD202607-1001", room_id: 1, tenant_id: 1, billing_month: "2026-07", room_rent: 21500000, elec_old: 0, elec_new: 450, elec_rate: 3800, elec_amount: 1710000, water_old: 0, water_new: 35, water_rate: 18000, water_amount: 630000, service_amount: 1680000, extra_amount: 0, total_amount: 25520000, paid_amount: 25520000, status: "paid", note: "" },
      { id: 2, invoice_code: "HD202608-1002", room_id: 1, tenant_id: 1, billing_month: "2026-08", room_rent: 23000000, elec_old: 0, elec_new: 480, elec_rate: 3800, elec_amount: 1824000, water_old: 0, water_new: 38, water_rate: 18000, water_amount: 684000, service_amount: 1800000, extra_amount: 0, total_amount: 27308000, paid_amount: 27308000, status: "paid", note: "" },
      { id: 3, invoice_code: "HD202609-1003", room_id: 1, tenant_id: 1, billing_month: "2026-09", room_rent: 24500000, elec_old: 0, elec_new: 500, elec_rate: 3800, elec_amount: 1900000, water_old: 0, water_new: 40, water_rate: 18000, water_amount: 720000, service_amount: 1900000, extra_amount: 0, total_amount: 29020000, paid_amount: 29020000, status: "paid", note: "" },
      { id: 4, invoice_code: "HD202610-1004", room_id: 1, tenant_id: 1, billing_month: "2026-10", room_rent: 26000000, elec_old: 0, elec_new: 520, elec_rate: 3800, elec_amount: 1976000, water_old: 0, water_new: 42, water_rate: 18000, water_amount: 756000, service_amount: 2050000, extra_amount: 0, total_amount: 30782000, paid_amount: 30782000, status: "paid", note: "" },
      { id: 5, invoice_code: "HD202611-1005", room_id: 1, tenant_id: 1, billing_month: "2026-11", room_rent: 26200000, elec_old: 0, elec_new: 540, elec_rate: 3800, elec_amount: 2052000, water_old: 0, water_new: 44, water_rate: 18000, water_amount: 792000, service_amount: 2140000, extra_amount: 0, total_amount: 31184000, paid_amount: 31184000, status: "paid", note: "" },
      { id: 6, invoice_code: "HD202612-P101", room_id: 1, tenant_id: 1, billing_month: "2026-12", room_rent: 3500000, elec_old: 1240, elec_new: 1335, elec_rate: 3800, elec_amount: 361000, water_old: 45, water_new: 53, water_rate: 18000, water_amount: 144000, service_amount: 330000, extra_amount: 0, total_amount: 4335000, paid_amount: 4335000, status: "paid", note: "" },
      { id: 7, invoice_code: "HD202612-P102", room_id: 2, tenant_id: 2, billing_month: "2026-12", room_rent: 3000000, elec_old: 880, elec_new: 942, elec_rate: 3800, elec_amount: 235600, water_old: 28, water_new: 32, water_rate: 18000, water_amount: 72000, service_amount: 230000, extra_amount: 0, total_amount: 3537600, paid_amount: 3537600, status: "paid", note: "" },
      { id: 8, invoice_code: "HD202612-P103", room_id: 3, tenant_id: 3, billing_month: "2026-12", room_rent: 3200000, elec_old: 610, elec_new: 695, elec_rate: 3800, elec_amount: 323000, water_old: 31, water_new: 38, water_rate: 18000, water_amount: 126000, service_amount: 230000, extra_amount: 0, total_amount: 3879000, paid_amount: 0, status: "unpaid", note: "" },
      { id: 9, invoice_code: "HD202612-P201", room_id: 5, tenant_id: 4, billing_month: "2026-12", room_rent: 3600000, elec_old: 1520, elec_new: 1640, elec_rate: 3800, elec_amount: 456000, water_old: 62, water_new: 71, water_rate: 18000, water_amount: 162000, service_amount: 330000, extra_amount: 0, total_amount: 4548000, paid_amount: 4548000, status: "paid", note: "" },
      { id: 10, invoice_code: "HD202612-P202", room_id: 6, tenant_id: 5, billing_month: "2026-12", room_rent: 3100000, elec_old: 340, elec_new: 398, elec_rate: 3800, elec_amount: 220400, water_old: 14, water_new: 18, water_rate: 18000, water_amount: 72000, service_amount: 230000, extra_amount: -100000, total_amount: 3522400, paid_amount: 2000000, status: "partial", note: "" },
      { id: 11, invoice_code: "HD202612-P203", room_id: 7, tenant_id: 6, billing_month: "2026-12", room_rent: 3400000, elec_old: 990, elec_new: 1085, elec_rate: 3800, elec_amount: 361000, water_old: 40, water_new: 47, water_rate: 18000, water_amount: 126000, service_amount: 330000, extra_amount: 50000, total_amount: 4267000, paid_amount: 0, status: "unpaid", note: "" },
      { id: 12, invoice_code: "HD202612-P204", room_id: 8, tenant_id: 7, billing_month: "2026-12", room_rent: 3100000, elec_old: 215, elec_new: 268, elec_rate: 3800, elec_amount: 201400, water_old: 10, water_new: 14, water_rate: 18000, water_amount: 72000, service_amount: 230000, extra_amount: 0, total_amount: 3603400, paid_amount: 3603400, status: "paid", note: "" },
      { id: 13, invoice_code: "HD202612-P205", room_id: 9, tenant_id: 8, billing_month: "2026-12", room_rent: 3300000, elec_old: 180, elec_new: 255, elec_rate: 3800, elec_amount: 285000, water_old: 8, water_new: 14, water_rate: 18000, water_amount: 108000, service_amount: 230000, extra_amount: 0, total_amount: 3923000, paid_amount: 3923000, status: "paid", note: "" }
    ];
    const settings = {
      house_name: "Nhà Trọ An Bình Residence",
      house_address: "123 Đường Số 8, TP. Thủ Đức, TP.HCM",
      house_phone: "0909 123 456",
      elec_rate: "3800",
      water_rate: "18000",
      wifi_fee: "100000",
      trash_fee: "30000",
      parking_fee: "100000",
      bank_id: "VCB",
      bank_acc: "1234567890",
      bank_owner: "NGUYEN VAN A",
      bill_note: "Vui lòng thanh toán trước ngày 05 hàng tháng. Cảm ơn quý khách!"
    };
    const expenses = [
      { id: 1, expense_month: "2026-12", category: "Điện nước tổng", title: "Tiền điện tổng nhà trọ (EVN)", amount: 2850000, note: "Đã thanh toán qua app EVN" },
      { id: 2, expense_month: "2026-12", category: "Internet & Rác", title: "Cước Wifi cáp quang 3 đường truyền + Rác", amount: 980000, note: "VNPT + Viettel" },
      { id: 3, expense_month: "2026-12", category: "Bảo trì sửa chữa", title: "Vệ sinh bảo dưỡng 3 máy lạnh tầng 2", amount: 750000, note: "Phòng P201, P203, P206" }
    ];
    return { nextId: 100, rooms, tenants, invoices, expenses, otps: {}, settings };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const db = initialDb();
    saveDb(db);
    return db;
  }

  function saveDb(db) {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(db)); } catch {}
  }

  function enrichInvoices(db) {
    return db.invoices.map((i) => {
      const r = db.rooms.find((x) => x.id === i.room_id) || {};
      const t = db.tenants.find((x) => x.id === i.tenant_id) || {};
      return { ...i, room_code: r.room_code || "?", floor_name: r.floor_name || "", tenant_name: t.full_name || "", tenant_phone: t.phone || "" };
    });
  }

  // Tự động cấp phiên demo để khách từ Topcode/Sharecode vào thẳng Dashboard xem biểu đồ ngay lập tức
  try {
    if (!localStorage.getItem("vk_nhatro_token") && !sessionStorage.getItem("vk_demo_logged_out")) {
      localStorage.setItem("vk_nhatro_token", "demo-token-admin");
    }
  } catch {}

  window.VIETKIT_DEMO_API = async function (url, options = {}) {
    const db = loadDb();
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const parsed = new URL(url, "http://demo.local");
    const path = parsed.pathname;

    if (path === "/api/auth/login" && method === "POST") {
      if ((body.username === "admin" && body.password === "admin123") || (body.username === "nhanvien" && body.password === "123456")) {
        const user = body.username === "admin"
          ? { id: 1, username: "admin", full_name: "Quản Trị Nhà Trọ (Demo)", role: "admin" }
          : { id: 2, username: "nhanvien", full_name: "Nhân Viên Thu Ngân (Demo)", role: "staff" };
        return { token: "demo-token-" + user.username, user };
      }
      throw new Error("Sai tên đăng nhập hoặc mật khẩu (Demo: admin / admin123).");
    }

    if (path === "/api/auth/register" && method === "POST") {
      return { token: "demo-token-reg", user: { id: 9, username: body.email, full_name: body.full_name || "Chủ Trọ Mới", role: "admin" } };
    }
    if (path === "/api/auth/oauth/demo" && method === "POST") {
      return { token: "demo-token-oauth", user: { id: 10, username: body.email, full_name: body.full_name || "Chủ Trọ OAuth", role: "admin", auth_provider: body.provider } };
    }
    if (path === "/api/auth/forgot-password" && method === "POST") {
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      db.otps = db.otps || {}; db.otps[String(body.email || "").toLowerCase()] = otp; saveDb(db);
      return { message: "Đã gửi mã OTP 6 số.", demo_otp: otp };
    }
    if (path === "/api/auth/reset-password" && method === "POST") {
      return { ok: true };
    }
    if (path === "/api/portal/lookup") {
      const q = (parsed.searchParams.get("q") || "").trim().toUpperCase();
      const list = enrichInvoices(db).filter((i) => i.room_code.toUpperCase() === q || i.invoice_code.toUpperCase() === q || i.tenant_phone === q.toLowerCase());
      return { settings: db.settings, invoices: list };
    }
    if (path === "/api/expenses" && method === "GET") {
      const m = parsed.searchParams.get("month") || "";
      db.expenses = db.expenses || [];
      return m ? db.expenses.filter((e) => e.expense_month === m) : db.expenses;
    }
    if (path === "/api/expenses" && method === "POST") {
      db.expenses = db.expenses || [];
      const item = { id: ++db.nextId, expense_month: body.expense_month || "2026-12", category: body.category || "Khác", title: body.title, amount: Number(body.amount) || 0, note: body.note || "" };
      db.expenses.unshift(item); saveDb(db); return item;
    }
    if (path.startsWith("/api/expenses/") && method === "DELETE") {
      const id = Number(path.split("/").pop());
      db.expenses = (db.expenses || []).filter((e) => e.id !== id); saveDb(db); return { deleted: true };
    }

    if (path === "/api/auth/me") {
      return { user: { id: 1, username: "admin", full_name: "Quản Trị Nhà Trọ (Demo)", role: "admin" } };
    }

    if (path === "/api/dashboard") {
      const month = parsed.searchParams.get("month") || "2026-12";
      const monthInvs = db.invoices.filter((i) => i.billing_month === month);
      const byMonth = {};
      db.invoices.forEach((i) => {
        if (!byMonth[i.billing_month]) byMonth[i.billing_month] = { billing_month: i.billing_month, billed: 0, paid: 0 };
        byMonth[i.billing_month].billed += i.total_amount;
        byMonth[i.billing_month].paid += i.paid_amount;
      });
      return {
        month,
        rooms: {
          total_rooms: db.rooms.length,
          occupied_rooms: db.rooms.filter((r) => r.status === "occupied").length,
          vacant_rooms: db.rooms.filter((r) => r.status === "vacant").length,
          maintenance_rooms: db.rooms.filter((r) => r.status === "maintenance").length
        },
        tenants: { active_tenants: db.tenants.filter((t) => t.is_active === 1).length },
        billing: {
          invoice_count: monthInvs.length,
          total_billed: monthInvs.reduce((s, x) => s + x.total_amount, 0),
          total_paid: monthInvs.reduce((s, x) => s + x.paid_amount, 0),
          total_debt: monthInvs.reduce((s, x) => s + (x.total_amount - x.paid_amount), 0),
          unpaid_count: monthInvs.filter((x) => x.status !== "paid").length
        },
        revenueSeries: Object.values(byMonth).sort((a, b) => a.billing_month.localeCompare(b.billing_month)),
        unpaidInvoices: enrichInvoices(db).filter((i) => i.status !== "paid")
      };
    }

    if (path === "/api/rooms" && method === "GET") {
      const q = (parsed.searchParams.get("q") || "").toLowerCase();
      const st = parsed.searchParams.get("status") || "";
      return db.rooms
        .map((r) => {
          const t = db.tenants.find((x) => x.room_id === r.id && x.is_active === 1);
          return { ...r, tenant_id: t?.id || null, tenant_name: t?.full_name || "", tenant_phone: t?.phone || "", num_bikes: t?.num_bikes || 0 };
        })
        .filter((r) => (!st || r.status === st) && (!q || r.room_code.toLowerCase().includes(q) || r.floor_name.toLowerCase().includes(q) || r.tenant_name.toLowerCase().includes(q)));
    }
    if (path === "/api/rooms" && method === "POST") {
      const item = {
        id: ++db.nextId,
        room_code: String(body.room_code || "").toUpperCase(),
        floor_name: body.floor_name || "Tầng 1",
        area_m2: Number(body.area_m2) || 22,
        base_rent: Number(body.base_rent) || 3000000,
        status: body.status || "vacant",
        amenities: body.amenities || "",
        last_elec_index: Number(body.last_elec_index) || 0,
        last_water_index: Number(body.last_water_index) || 0
      };
      db.rooms.push(item);
      saveDb(db);
      return item;
    }
    if (path.startsWith("/api/rooms/") && method === "PUT") {
      const id = Number(path.split("/").pop());
      const r = db.rooms.find((x) => x.id === id);
      if (r) Object.assign(r, { ...body, area_m2: Number(body.area_m2), base_rent: Number(body.base_rent), last_elec_index: Number(body.last_elec_index), last_water_index: Number(body.last_water_index) });
      saveDb(db);
      return r;
    }
    if (path.startsWith("/api/rooms/") && method === "DELETE") {
      const id = Number(path.split("/").pop());
      db.rooms = db.rooms.filter((x) => x.id !== id);
      saveDb(db);
      return { deleted: true };
    }

    if (path === "/api/tenants" && method === "GET") {
      return db.tenants.map((t) => {
        const r = db.rooms.find((x) => x.id === t.room_id);
        return { ...t, room_code: r?.room_code || "", base_rent: r?.base_rent || 0 };
      });
    }
    if (path === "/api/tenants" && method === "POST") {
      const item = {
        id: ++db.nextId,
        room_id: body.room_id ? Number(body.room_id) : null,
        full_name: body.full_name,
        phone: body.phone,
        cccd: body.cccd || "",
        num_people: Number(body.num_people) || 1,
        num_bikes: Number(body.num_bikes) || 1,
        deposit_amount: Number(body.deposit_amount) || 0,
        start_date: body.start_date || "2026-12-01",
        end_date: body.end_date || "",
        is_active: 1,
        note: body.note || ""
      };
      db.tenants.push(item);
      const r = db.rooms.find((x) => x.id === item.room_id);
      if (r) r.status = "occupied";
      saveDb(db);
      return item;
    }
    if (path.startsWith("/api/tenants/") && method === "PUT") {
      const id = Number(path.split("/").pop());
      const t = db.tenants.find((x) => x.id === id);
      if (t) Object.assign(t, { ...body, room_id: body.room_id ? Number(body.room_id) : null, num_people: Number(body.num_people), num_bikes: Number(body.num_bikes), deposit_amount: Number(body.deposit_amount), is_active: Number(body.is_active) });
      saveDb(db);
      return t;
    }
    if (path.startsWith("/api/tenants/") && method === "DELETE") {
      const id = Number(path.split("/").pop());
      db.tenants = db.tenants.filter((x) => x.id !== id);
      saveDb(db);
      return { deleted: true };
    }

    if (path === "/api/invoices" && method === "GET") {
      const month = parsed.searchParams.get("month") || "";
      const st = parsed.searchParams.get("status") || "";
      return enrichInvoices(db).filter((i) => (!month || i.billing_month === month) && (!st || i.status === st));
    }
    if (path === "/api/invoices" && method === "POST") {
      const room = db.rooms.find((x) => x.id === Number(body.room_id));
      const tenant = db.tenants.find((x) => x.room_id === room.id && x.is_active === 1);
      const eOld = Number(body.elec_old) || 0;
      const eNew = Math.max(eOld, Number(body.elec_new) || eOld);
      const wOld = Number(body.water_old) || 0;
      const wNew = Math.max(wOld, Number(body.water_new) || wOld);
      const eRate = Number(db.settings.elec_rate) || 3800;
      const wRate = Number(db.settings.water_rate) || 18000;
      const eAmt = (eNew - eOld) * eRate;
      const wAmt = (wNew - wOld) * wRate;
      const svc = Number(db.settings.wifi_fee || 0) + Number(db.settings.trash_fee || 0) + (tenant?.num_bikes || 0) * Number(db.settings.parking_fee || 0);
      const extra = Number(body.extra_amount) || 0;
      const total = Math.max(0, room.base_rent + eAmt + wAmt + svc + extra);
      const inv = {
        id: ++db.nextId,
        invoice_code: `HD${String(body.billing_month).replace("-", "")}-${room.room_code}-${Math.floor(100 + Math.random() * 900)}`,
        room_id: room.id,
        tenant_id: tenant?.id || null,
        billing_month: body.billing_month,
        room_rent: room.base_rent,
        elec_old: eOld,
        elec_new: eNew,
        elec_rate: eRate,
        elec_amount: eAmt,
        water_old: wOld,
        water_new: wNew,
        water_rate: wRate,
        water_amount: wAmt,
        service_amount: svc,
        extra_amount: extra,
        total_amount: total,
        paid_amount: 0,
        status: "unpaid",
        note: body.note || ""
      };
      room.last_elec_index = eNew;
      room.last_water_index = wNew;
      db.invoices.push(inv);
      saveDb(db);
      return enrichInvoices(db).find((x) => x.id === inv.id);
    }
    if (path.endsWith("/pay") && method === "PATCH") {
      const id = Number(path.split("/")[3]);
      const inv = db.invoices.find((x) => x.id === id);
      if (inv) {
        inv.paid_amount = Number(body.paid_amount ?? inv.total_amount);
        inv.status = inv.paid_amount >= inv.total_amount ? "paid" : inv.paid_amount > 0 ? "partial" : "unpaid";
      }
      saveDb(db);
      return inv;
    }
    if (path.startsWith("/api/invoices/") && method === "DELETE") {
      const id = Number(path.split("/").pop());
      db.invoices = db.invoices.filter((x) => x.id !== id);
      saveDb(db);
      return { deleted: true };
    }

    if (path === "/api/settings" && method === "GET") return db.settings;
    if (path === "/api/settings" && method === "PUT") {
      Object.assign(db.settings, body);
      saveDb(db);
      return db.settings;
    }

    throw new Error("Không tìm thấy endpoint demo.");
  };
})();
