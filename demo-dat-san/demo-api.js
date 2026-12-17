// Live Demo in-browser API cho VietSport Arena v2.0 (Đặt sân Pickleball & Cầu Lông)
(function () {
  const KEY = "vk_demo_sport_v2_state";
  const VIETQR = { bank: "VCB", account: "1031183832", name: "VIETSPORT ARENA" };
  const PEAK_START = 17, PEAK_END = 21;

  function createSeed() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      nextU: 4, nextC: 7, nextB: 5, otps: {},
      users: [
        { id: 1, username: "admin", email: "admin@vietsport.vn", password: "admin123", full_name: "Quản Trị Cụm Sân", phone: "0909888777", role: "admin", auth_provider: "local" },
        { id: 2, username: "khachsan", email: "khach@vietsport.vn", password: "123456", full_name: "Nguyễn Hoàng Long", phone: "0912345678", role: "customer", auth_provider: "local" },
        { id: 3, username: "vy.google", email: "vy.pickleball@gmail.com", password: null, full_name: "Lê Thảo Vy", phone: "0988123456", role: "customer", auth_provider: "google" }
      ],
      courts: [
        { id: 1, code: "PB-01", name: "Sân Pickleball 01 (VIP)", sport_type: "Pickleball", normal_price: 140000, peak_price: 220000, is_active: 1 },
        { id: 2, code: "PB-02", name: "Sân Pickleball 02", sport_type: "Pickleball", normal_price: 140000, peak_price: 220000, is_active: 1 },
        { id: 3, code: "PB-03", name: "Sân Pickleball 03", sport_type: "Pickleball", normal_price: 120000, peak_price: 190000, is_active: 1 },
        { id: 4, code: "CL-01", name: "Sân Cầu Lông 01", sport_type: "Cầu lông", normal_price: 90000, peak_price: 140000, is_active: 1 },
        { id: 5, code: "CL-02", name: "Sân Cầu Lông 02", sport_type: "Cầu lông", normal_price: 90000, peak_price: 140000, is_active: 1 },
        { id: 6, code: "CL-03", name: "Sân Cầu Lông 03", sport_type: "Cầu lông", normal_price: 90000, peak_price: 140000, is_active: 1 }
      ],
      addons: [
        { id: 1, name: "Thuê vợt Pickleball Carbon T700", unit: "cây", price: 40000 },
        { id: 2, name: "Bóng Pickleball X-40 / Ống cầu", unit: "bộ", price: 35000 },
        { id: 3, name: "Nước điện giải Revive (ướp lạnh)", unit: "chai", price: 15000 },
        { id: 4, name: "Khăn lạnh + Quấn cán vợt", unit: "bộ", price: 25000 }
      ],
      bookings: [
        { id: 1, booking_code: "VS-1001", user_id: 2, customer_name: "Nguyễn Hoàng Long", customer_phone: "0912345678", play_date: today, booking_type: "single", addons_text: "Thuê vợt ×2", total_amount: 520000, deposit_amount: 260000, status: "deposited", slots: [{ court_id: 1, court_code: "PB-01", court_name: "Sân Pickleball 01 (VIP)", play_date: today, slot_hour: 18, unit_price: 220000 }, { court_id: 1, court_code: "PB-01", court_name: "Sân Pickleball 01 (VIP)", play_date: today, slot_hour: 19, unit_price: 220000 }] },
        { id: 2, booking_code: "VS-1002", user_id: 3, customer_name: "Lê Thảo Vy", customer_phone: "0988123456", play_date: today, booking_type: "single", addons_text: "Nước điện giải ×3", total_amount: 325000, deposit_amount: 325000, status: "paid", slots: [{ court_id: 2, court_code: "PB-02", court_name: "Sân Pickleball 02", play_date: today, slot_hour: 8, unit_price: 140000 }, { court_id: 2, court_code: "PB-02", court_name: "Sân Pickleball 02", play_date: today, slot_hour: 9, unit_price: 140000 }] },
        { id: 3, booking_code: "VS-1003", user_id: null, customer_name: "Trần Minh Quân", customer_phone: "0933445566", play_date: today, booking_type: "single", addons_text: "Ống cầu ×1", total_amount: 315000, deposit_amount: 157500, status: "pending", slots: [{ court_id: 4, court_code: "CL-01", court_name: "Sân Cầu Lông 01", play_date: today, slot_hour: 19, unit_price: 140000 }, { court_id: 4, court_code: "CL-01", court_name: "Sân Cầu Lông 01", play_date: today, slot_hour: 20, unit_price: 140000 }] },
        { id: 4, booking_code: "VS-1004", user_id: 2, customer_name: "Nguyễn Hoàng Long", customer_phone: "0912345678", play_date: today, booking_type: "monthly", addons_text: "Gói cố định 4 buổi (-10%)", total_amount: 1368000, deposit_amount: 684000, status: "paid", slots: [{ court_id: 3, court_code: "PB-03", court_name: "Sân Pickleball 03", play_date: today, slot_hour: 17, unit_price: 190000 }, { court_id: 3, court_code: "PB-03", court_name: "Sân Pickleball 03", play_date: today, slot_hour: 18, unit_price: 190000 }] }
      ]
    };
  }
  function load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} const s = createSeed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
  function qr(b) { return `https://img.vietqr.io/image/${VIETQR.bank}-${VIETQR.account}-compact2.png?amount=${b.deposit_amount}&addInfo=${encodeURIComponent(b.booking_code)}&accountName=${encodeURIComponent(VIETQR.name)}`; }

  window.VIETKIT_SPORT_V2_DEMO_API = async function (url, options = {}, token = "") {
    const m = (options.method || "GET").toUpperCase();
    const b = options.body ? JSON.parse(options.body) : {};
    const st = load();
    const uid = token && token.startsWith("demo-vs-") ? Number(token.replace("demo-vs-", "")) : 0;
    const me = st.users.find((u) => u.id === uid) || null;

    if ((url === "/api/auth/login" || url === "/api/admin/login") && m === "POST") {
      const idv = String(b.identifier || b.username || "").toLowerCase();
      const u = st.users.find((x) => x.username === idv || x.email.toLowerCase() === idv);
      if (!u || u.password !== b.password) throw new Error("Sai tài khoản hoặc mật khẩu.");
      if (url === "/api/admin/login" && u.role !== "admin") throw new Error("Sai tài khoản Chủ sân (admin/admin123).");
      return { token: `demo-vs-${u.id}`, user: u };
    }
    if (url === "/api/auth/register" && m === "POST") {
      const email = String(b.email || "").toLowerCase();
      if (st.users.some((u) => u.email.toLowerCase() === email)) throw new Error("Email đã tồn tại.");
      const u = { id: st.nextU++, username: email.split("@")[0], email, password: b.password, full_name: b.full_name, phone: b.phone || "", role: "customer", auth_provider: "local" };
      st.users.push(u); save(st); return { token: `demo-vs-${u.id}`, user: u };
    }
    if (url === "/api/auth/oauth/demo" && m === "POST") {
      const email = String(b.email || "").toLowerCase();
      let u = st.users.find((x) => x.email.toLowerCase() === email);
      if (!u) { u = { id: st.nextU++, username: email.split("@")[0], email, password: null, full_name: b.full_name, phone: "", role: "customer", auth_provider: b.provider }; st.users.push(u); save(st); }
      return { token: `demo-vs-${u.id}`, user: u };
    }
    if (url === "/api/auth/forgot-password" && m === "POST") {
      const email = String(b.email || "").toLowerCase();
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      st.otps[email] = otp; save(st); return { demo_otp: otp };
    }
    if (url === "/api/auth/reset-password" && m === "POST") {
      const email = String(b.email || "").toLowerCase();
      if (st.otps[email] !== String(b.otp || "").trim()) throw new Error("OTP sai.");
      const u = st.users.find((x) => x.email.toLowerCase() === email); if (u) u.password = b.new_password; save(st); return { ok: true };
    }
    if (url === "/api/auth/me") { if (!me) throw new Error("Chưa đăng nhập"); return { user: me }; }

    if (url.startsWith("/api/schedule")) {
      const dt = new URLSearchParams(url.split("?")[1] || "").get("date") || new Date().toISOString().slice(0, 10);
      const booked = [];
      st.bookings.filter((x) => x.status !== "cancelled" && x.play_date === dt).forEach((x) => x.slots.forEach((s) => booked.push({ court_id: s.court_id, slot_hour: s.slot_hour })));
      return { date: dt, peak_start: PEAK_START, peak_end: PEAK_END, courts: st.courts, addons: st.addons, booked, vietqr: VIETQR };
    }
    if (url === "/api/bookings" && m === "POST") {
      const mult = b.booking_type === "monthly" ? 4 : 1;
      const cTot = (b.slots || []).reduce((s, x) => s + Number(x.unit_price), 0) * mult;
      const disc = b.booking_type === "monthly" ? Math.round(cTot * 0.1) : 0;
      let aTot = 0; const aTxt = [];
      (b.addons || []).forEach((ad) => { const f = st.addons.find((x) => x.id === ad.id); if (f && ad.qty > 0) { aTot += f.price * ad.qty; aTxt.push(`${f.name} ×${ad.qty}`); } });
      const total = Math.max(0, cTot - disc + aTot), dep = Math.round(total * 0.5);
      const bk = {
        id: st.nextB++, booking_code: "VS-" + String(Date.now()).slice(-6), user_id: me ? me.id : null,
        customer_name: b.customer_name, customer_phone: b.customer_phone, play_date: b.play_date, booking_type: b.booking_type,
        addons_text: aTxt.join(", "), total_amount: total, deposit_amount: dep, status: "pending",
        slots: (b.slots || []).map((s) => { const c = st.courts.find((x) => x.id === s.court_id) || {}; return { ...s, court_code: c.code || "", court_name: c.name || "" }; })
      };
      st.bookings.unshift(bk); save(st); return { ...bk, qr_url: qr(bk) };
    }
    if (url.startsWith("/api/bookings/lookup")) {
      const q = (new URLSearchParams(url.split("?")[1] || "").get("q") || "").trim().toUpperCase();
      return st.bookings.filter((x) => x.booking_code.toUpperCase() === q || x.customer_phone === q.toLowerCase()).map((x) => ({ ...x, qr_url: qr(x) }));
    }
    if (url === "/api/my-bookings") return st.bookings.filter((x) => me && (x.user_id === me.id || x.customer_phone === me.phone)).map((x) => ({ ...x, qr_url: qr(x) }));
    const canM = url.match(/^\/api\/bookings\/(\d+)\/cancel$/);
    if (canM && m === "PATCH") { const x = st.bookings.find((o) => o.id === Number(canM[1])); if (x) x.status = "cancelled"; save(st); return { ok: true }; }
    if (url === "/api/admin/overview") {
      const act = st.bookings.filter((x) => x.status !== "cancelled");
      const h = {}; for (let i = 6; i <= 21; i++) h[i] = 0;
      act.forEach((x) => x.slots.forEach((s) => { if (s.slot_hour in h) h[s.slot_hour]++; }));
      return {
        kpi: { total_bookings: st.bookings.length, pending: st.bookings.filter((x) => x.status === "pending").length, revenue: act.reduce((s, x) => s + x.total_amount, 0), monthly_packs: act.filter((x) => x.booking_type === "monthly").length },
        hourlyChart: Object.entries(h).map(([k, count]) => ({ label: `${k}h`, count })), bookings: st.bookings, courts: st.courts
      };
    }
    const admS = url.match(/^\/api\/admin\/bookings\/(\d+)\/status$/);
    if (admS && m === "PATCH") { const x = st.bookings.find((o) => o.id === Number(admS[1])); if (x) x.status = b.status; save(st); return { ok: true }; }
    if (url === "/api/admin/courts" && m === "POST") {
      st.courts.push({ id: st.nextC++, code: b.code.toUpperCase(), name: b.name, sport_type: b.sport_type, normal_price: Number(b.normal_price), peak_price: Number(b.peak_price), is_active: 1 });
      save(st); return { ok: true };
    }
    throw new Error("Không hỗ trợ: " + url);
  };
})();
