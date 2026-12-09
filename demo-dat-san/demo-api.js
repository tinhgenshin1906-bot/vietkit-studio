(function () {
  const KEY = "vietkit_demo_sport_v1";
  function todayIso(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function initialState() {
    const today = todayIso(0);
    const tomorrow = todayIso(1);
    const courts = [
      { id: 1, court_code: "PB-01", court_name: "Sân Pickleball 01 (VIP)", sport_type: "pickleball", surface_type: "Acrylic 7 lớp có mái che", price_normal: 150000, price_peak: 220000, is_active: 1 },
      { id: 2, court_code: "PB-02", court_name: "Sân Pickleball 02", sport_type: "pickleball", surface_type: "Acrylic có mái che", price_normal: 140000, price_peak: 200000, is_active: 1 },
      { id: 3, court_code: "PB-03", court_name: "Sân Pickleball 03", sport_type: "pickleball", surface_type: "Acrylic có mái che", price_normal: 140000, price_peak: 200000, is_active: 1 },
      { id: 4, court_code: "CL-01", court_name: "Sân Cầu Lông 01", sport_type: "badminton", surface_type: "Thảm PVC chuẩn BWF", price_normal: 90000, price_peak: 140000, is_active: 1 },
      { id: 5, court_code: "CL-02", court_name: "Sân Cầu Lông 02", sport_type: "badminton", surface_type: "Thảm PVC chuẩn BWF", price_normal: 90000, price_peak: 140000, is_active: 1 },
      { id: 6, court_code: "CL-03", court_name: "Sân Cầu Lông 03", sport_type: "badminton", surface_type: "Thảm PVC chuẩn BWF", price_normal: 90000, price_peak: 140000, is_active: 1 }
    ];
    const bookings = [
      { id: 1, booking_code: "VS-202612-101", customer_name: "Trần Minh Tuấn", customer_phone: "0911223344", play_date: today, total_amount: 440000, deposit_amount: 220000, paid_amount: 220000, status: "confirmed", note: "Thuê 2 vợt", slots: [{ court_id: 1, court_code: "PB-01", court_name: "Sân Pickleball 01 (VIP)", slot_hour: 17, unit_price: 220000 }, { court_id: 1, court_code: "PB-01", court_name: "Sân Pickleball 01 (VIP)", slot_hour: 18, unit_price: 220000 }] },
      { id: 2, booking_code: "VS-202612-102", customer_name: "Lê Hoàng Phúc", customer_phone: "0988776655", play_date: today, total_amount: 400000, deposit_amount: 200000, paid_amount: 400000, status: "completed", note: "", slots: [{ court_id: 2, court_code: "PB-02", court_name: "Sân Pickleball 02", slot_hour: 18, unit_price: 200000 }, { court_id: 2, court_code: "PB-02", court_name: "Sân Pickleball 02", slot_hour: 19, unit_price: 200000 }] },
      { id: 3, booking_code: "VS-202612-103", customer_name: "Nguyễn Thảo Vy", customer_phone: "0933445566", play_date: today, total_amount: 280000, deposit_amount: 140000, paid_amount: 0, status: "pending", note: "", slots: [{ court_id: 4, court_code: "CL-01", court_name: "Sân Cầu Lông 01", slot_hour: 19, unit_price: 140000 }, { court_id: 4, court_code: "CL-01", court_name: "Sân Cầu Lông 01", slot_hour: 20, unit_price: 140000 }] },
      { id: 4, booking_code: "VS-202612-104", customer_name: "Võ Anh Khoa", customer_phone: "0944556677", play_date: tomorrow, total_amount: 420000, deposit_amount: 210000, paid_amount: 210000, status: "confirmed", note: "", slots: [{ court_id: 1, court_code: "PB-01", court_name: "Sân Pickleball 01 (VIP)", slot_hour: 19, unit_price: 220000 }, { court_id: 2, court_code: "PB-02", court_name: "Sân Pickleball 02", slot_hour: 19, unit_price: 200000 }] }
    ];
    const settings = {
      club_name: "VietSport Pickleball & Badminton Arena",
      club_address: "88 Lê Văn Việt, TP. Thủ Đức, TP.HCM",
      club_phone: "0908 777 888",
      open_hour: "5",
      close_hour: "22",
      peak_start: "17",
      peak_end: "21",
      deposit_percent: "50",
      bank_id: "VCB",
      bank_acc: "1234567890",
      bank_owner: "NGUYEN VAN A"
    };
    return { nextId: 50, courts, bookings, settings };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const s = initialState();
    save(s);
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

  window.VIETKIT_SPORT_DEMO_API = async function (url, options = {}) {
    const db = load();
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const parsed = new URL(url, "http://demo.local");
    const p = parsed.pathname;

    if (p === "/api/schedule") {
      const date = parsed.searchParams.get("date") || todayIso(0);
      const sport = parsed.searchParams.get("sport") || "";
      const courts = db.courts.filter((c) => !sport || c.sport_type === sport);
      const bookedSlots = [];
      db.bookings.filter((b) => b.play_date === date && b.status !== "cancelled").forEach((b) => {
        b.slots.forEach((s) => bookedSlots.push({ court_id: s.court_id, slot_hour: s.slot_hour, booking_code: b.booking_code, status: b.status }));
      });
      return { date, settings: db.settings, courts, bookedSlots };
    }

    if (p === "/api/bookings" && method === "POST") {
      const peakS = Number(db.settings.peak_start || 17);
      const peakE = Number(db.settings.peak_end || 21);
      const pct = Number(db.settings.deposit_percent || 50) / 100;
      const hydrated = (body.slots || []).map((s) => {
        const c = db.courts.find((x) => x.id === Number(s.court_id));
        const h = Number(s.slot_hour);
        const isPeak = h >= peakS && h < peakE;
        return { court_id: c.id, court_code: c.court_code, court_name: c.court_name, slot_hour: h, unit_price: isPeak ? c.price_peak : c.price_normal };
      });
      const total = hydrated.reduce((sum, x) => sum + x.unit_price, 0);
      const bk = {
        id: ++db.nextId,
        booking_code: `VS-${String(body.play_date).replace(/-/g, "").slice(0, 6)}-${Math.floor(1000 + Math.random() * 9000)}`,
        customer_name: body.customer_name,
        customer_phone: body.customer_phone,
        play_date: body.play_date,
        total_amount: total,
        deposit_amount: Math.round(total * pct),
        paid_amount: 0,
        status: "pending",
        note: body.note || "",
        slots: hydrated
      };
      db.bookings.unshift(bk);
      save(db);
      return bk;
    }

    if (p === "/api/bookings/lookup") {
      const q = (parsed.searchParams.get("q") || "").toLowerCase();
      return db.bookings.filter((b) => b.customer_phone.toLowerCase().includes(q) || b.booking_code.toLowerCase().includes(q));
    }

    if (p === "/api/admin/login" && method === "POST") {
      if (body.username === "admin" && body.password === "admin123") {
        return { token: "demo-sport-admin", user: { username: "admin", full_name: "Quản Lý Cụm Sân" } };
      }
      throw new Error("Sai tài khoản (Demo: admin / admin123).");
    }

    if (p === "/api/admin/overview") {
      const active = db.bookings.filter((b) => b.status !== "cancelled");
      return {
        stats: {
          total_bookings: db.bookings.length,
          pending_count: db.bookings.filter((b) => b.status === "pending").length,
          total_revenue: active.reduce((s, x) => s + x.total_amount, 0),
          collected_revenue: active.reduce((s, x) => s + x.paid_amount, 0)
        },
        bookings: db.bookings,
        courts: db.courts,
        settings: db.settings
      };
    }

    if (p.endsWith("/status") && method === "PATCH") {
      const id = Number(p.split("/")[4]);
      const bk = db.bookings.find((x) => x.id === id);
      if (bk) {
        bk.status = body.status;
        if (bk.status === "confirmed" && bk.paid_amount < bk.deposit_amount) bk.paid_amount = bk.deposit_amount;
        if (bk.status === "completed") bk.paid_amount = bk.total_amount;
      }
      save(db);
      return bk;
    }

    throw new Error("Endpoint không hỗ trợ trong Demo.");
  };
})();
