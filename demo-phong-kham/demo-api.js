(function () {
  const KEY = "vk_demo_vietcare_clinic_v2";
  function createSeed() {
    const today = new Date().toISOString().slice(0, 10);
    return {
      nextApptId: 10, nextInvId: 10, nextSvcId: 10,
      doctors: [
        { id: 1, doctor_code: "BS01", full_name: "BS.CKI Nguyễn Minh Quân", specialty: "Nha Khoa Tổng Quát & Phục Hình", experience_years: 11, consult_fee: 150000, room_no: "P.101" },
        { id: 2, doctor_code: "BS02", full_name: "ThS.BS Lê Hoàng Ngọc Anh", specialty: "Chỉnh Nha & Niềng Răng Thẩm Mỹ", experience_years: 9, consult_fee: 200000, room_no: "P.102" },
        { id: 3, doctor_code: "BS03", full_name: "BS.CKII Phạm Quốc Dũng", specialty: "Cấy Ghép Implant & Tiểu Phẫu", experience_years: 14, consult_fee: 250000, room_no: "P.201" },
        { id: 4, doctor_code: "BS04", full_name: "BS. Trần Khánh Linh", specialty: "Nha Khoa Trẻ Em & Nội Khoa", experience_years: 7, consult_fee: 150000, room_no: "P.202" }
      ],
      services: [
        { id: 1, service_code: "DV01", name: "Khám tổng quát & Cạo vôi răng siêu âm", category: "Nha khoa cơ bản", price: 250000, duration_min: 30 },
        { id: 2, service_code: "DV02", name: "Trám răng thẩm mỹ Composite (1 răng)", category: "Điều trị", price: 350000, duration_min: 30 },
        { id: 3, service_code: "DV03", name: "Tẩy trắng răng Laser Whitening toàn hàm", category: "Thẩm mỹ", price: 1450000, duration_min: 60 },
        { id: 4, service_code: "DV04", name: "Nhổ răng khôn không đau (Piezotome)", category: "Tiểu phẫu", price: 1200000, duration_min: 45 },
        { id: 5, service_code: "DV05", name: "Điều trị tủy răng (1 ống tủy)", category: "Điều trị", price: 800000, duration_min: 45 },
        { id: 6, service_code: "DV06", name: "Tư vấn & Chụp phim X-Quang Panorex", category: "Chẩn đoán", price: 200000, duration_min: 20 }
      ],
      appointments: [
        { id: 1, appt_code: "VC-2612-001", patient_name: "Trần Thảo Vy", patient_phone: "0909888777", birth_year: 1997, doctor_id: 1, service_id: 1, appt_date: today, time_slot: "09:00", symptoms: "Ê buốt nhẹ răng hàm dưới", status: "completed", diagnosis: "Viêm nướu nhẹ do vôi răng độ 1", treatment_note: "Đã cạo vôi răng siêu âm & đánh bóng 2 hàm.", prescription_text: "1. Nước súc miệng Kin Gingival 250ml — Súc 2 lần/ngày\n2. Vitamin C 500mg — 10 viên (Sáng 1 viên sau ăn)", follow_up_date: "Tái khám sau 6 tháng" },
        { id: 2, appt_code: "VC-2612-002", patient_name: "Nguyễn Hoàng Phúc", patient_phone: "0912334455", birth_year: 1992, doctor_id: 1, service_id: 2, appt_date: today, time_slot: "10:00", symptoms: "Sâu răng hàm số 6 bên trái", status: "confirmed" },
        { id: 3, appt_code: "VC-2612-003", patient_name: "Lê Mỹ Duyên", patient_phone: "0938776655", birth_year: 2000, doctor_id: 2, service_id: 3, appt_date: today, time_slot: "14:00", symptoms: "Tư vấn tẩy trắng răng", status: "pending" },
        { id: 4, appt_code: "VC-2612-004", patient_name: "Phạm Gia Huy", patient_phone: "0988112233", birth_year: 1988, doctor_id: 3, service_id: 4, appt_date: today, time_slot: "15:00", symptoms: "Đau nhức răng khôn mọc lệch", status: "confirmed" }
      ],
      invoices: [
        { id: 1, invoice_code: "HD-2612-001", appointment_id: 1, patient_name: "Trần Thảo Vy", service_fee: 250000, medicine_fee: 145000, discount: 0, total_amount: 395000, payment_method: "vietqr", status: "paid", created_at: "2026-12-15" },
        { id: 2, invoice_code: "HD-2612-002", appointment_id: 2, patient_name: "Đỗ Quốc Bảo", service_fee: 1450000, medicine_fee: 120000, discount: 100000, total_amount: 1470000, payment_method: "vietqr", status: "paid", created_at: "2026-12-16" },
        { id: 3, invoice_code: "HD-2612-003", appointment_id: 4, patient_name: "Võ Minh Thư", service_fee: 1200000, medicine_fee: 180000, discount: 0, total_amount: 1380000, payment_method: "cash", status: "paid", created_at: "2026-12-17" }
      ]
    };
  }
  function load() { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} const s = createSeed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
  function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
  function hydrate(s, a) {
    const doc = s.doctors.find((d) => d.id === a.doctor_id) || s.doctors[0];
    const svc = s.services.find((x) => x.id === a.service_id) || s.services[0];
    return { ...a, doctor_name: doc.full_name, room_no: doc.room_no, service_name: svc.name, service_price: svc.price };
  }

  window.VIETCARE_DEMO_API = async function (url, opts = {}, token = "") {
    const s = load();
    const m = (opts.method || "GET").toUpperCase();
    const b = opts.body ? JSON.parse(opts.body) : {};

    if (url === "/api/auth/login" && m === "POST") {
      if ((b.username === "admin" && b.password === "admin123") || (b.username === "bacsi" && b.password === "123456")) {
        const isAdm = b.username === "admin";
        return { token: "demo-clinic-tok", user: { id: isAdm ? 1 : 2, username: b.username, full_name: isAdm ? "Quản Trị Phòng Khám" : "BS.CKI Nguyễn Minh Quân", role: isAdm ? "admin" : "doctor" } };
      }
      throw new Error("Sai tài khoản (Demo: admin/admin123 hoặc bacsi/123456).");
    }
    if (url === "/api/auth/register" && m === "POST") return { token: "demo-clinic-tok", user: { id: 9, username: b.email, full_name: b.full_name, role: "admin" } };
    if (url === "/api/auth/oauth/demo" && m === "POST") {
      const g = b.provider !== "facebook";
      return { token: "demo-clinic-tok", user: { id: g ? 10 : 11, username: g ? "admin@gmail.com" : "bacsi@facebook.com", full_name: g ? "Quản Trị Google OAuth" : "Bác Sĩ Facebook OAuth", role: "admin" } };
    }
    if (url === "/api/auth/forgot-password" && m === "POST") return { message: "Đã gửi mã OTP 6 số (Demo).", demo_otp: "739204" };
    if (url === "/api/auth/reset-password" && m === "POST") return { message: "Đổi mật khẩu thành công!" };

    if (url === "/api/bootstrap") return { doctors: s.doctors, services: s.services };
    if (url.startsWith("/api/slots")) {
      const u = new URL("http://x" + url);
      const docId = Number(u.searchParams.get("doctor_id"));
      const dt = u.searchParams.get("date");
      return { booked: s.appointments.filter((a) => a.doctor_id === docId && a.appt_date === dt && a.status !== "cancelled").map((a) => a.time_slot) };
    }
    if (url === "/api/appointments" && m === "POST") {
      if (s.appointments.some((a) => a.doctor_id === Number(b.doctor_id) && a.appt_date === b.appt_date && a.time_slot === b.time_slot && a.status !== "cancelled")) {
        throw new Error(`Bác sĩ đã có lịch hẹn lúc ${b.time_slot}. Vui lòng chọn giờ khác.`);
      }
      const code = `VC-${Date.now().toString().slice(-6)}`;
      const id = s.nextApptId++;
      s.appointments.unshift({ id, appt_code: code, patient_name: b.patient_name, patient_phone: b.patient_phone, birth_year: Number(b.birth_year) || 1995, doctor_id: Number(b.doctor_id), service_id: Number(b.service_id), appt_date: b.appt_date, time_slot: b.time_slot, symptoms: b.symptoms || "", status: "pending" });
      save(s); return { id, appt_code: code };
    }
    if (url.startsWith("/api/appointments/lookup")) {
      const q = (new URL("http://x" + url).searchParams.get("q") || "").toLowerCase();
      return { list: s.appointments.filter((a) => a.patient_phone.toLowerCase().includes(q) || a.appt_code.toLowerCase() === q).map((a) => hydrate(s, a)) };
    }
    const cancM = url.match(/^\/api\/appointments\/(\d+)\/cancel$/);
    if (cancM && m === "PATCH") {
      const a = s.appointments.find((x) => x.id === Number(cancM[1]));
      if (a) a.status = "cancelled";
      save(s); return { ok: true };
    }

    if (!token) throw new Error("Vui lòng đăng nhập.");
    if (url === "/api/admin/overview") {
      const appts = s.appointments.map((a) => hydrate(s, a));
      const paid = s.invoices.filter((i) => i.status === "paid");
      const byDay = {}; paid.forEach((i) => { byDay[i.created_at] = (byDay[i.created_at] || 0) + i.total_amount; });
      return {
        kpi: { total_appts: appts.length, waiting_count: appts.filter((a) => ["pending", "confirmed"].includes(a.status)).length, completed_count: appts.filter((a) => a.status === "completed").length, total_revenue: paid.reduce((x, y) => x + y.total_amount, 0), unpaid_count: s.invoices.filter((i) => i.status === "unpaid").length },
        appointments: appts, invoices: s.invoices, daily: Object.keys(byDay).sort().map((day) => ({ day, revenue: byDay[day] })), doctors: s.doctors, services: s.services
      };
    }
    const stM = url.match(/^\/api\/admin\/appointments\/(\d+)\/status$/);
    if (stM && m === "PATCH") {
      const a = s.appointments.find((x) => x.id === Number(stM[1]));
      if (a) a.status = b.status;
      save(s); return { ok: true };
    }
    if (url === "/api/doctor/examine" && m === "POST") {
      const a = s.appointments.find((x) => x.id === Number(b.appointment_id));
      a.diagnosis = b.diagnosis; a.treatment_note = b.treatment_note; a.prescription_text = b.prescription_text; a.follow_up_date = b.follow_up_date; a.status = "completed";
      const sf = Number(b.service_fee) || 250000, mf = Number(b.medicine_fee) || 0;
      const ic = `HD-${Date.now().toString().slice(-6)}`;
      s.invoices.unshift({ id: s.nextInvId++, invoice_code: ic, appointment_id: a.id, patient_name: a.patient_name, service_fee: sf, medicine_fee: mf, discount: 0, total_amount: sf + mf, status: "unpaid", created_at: new Date().toISOString().slice(0, 10) });
      save(s); return { invoice_code: ic };
    }
    const payM = url.match(/^\/api\/admin\/invoices\/(\d+)\/pay$/);
    if (payM && m === "POST") {
      const inv = s.invoices.find((x) => x.id === Number(payM[1]));
      if (inv) { inv.status = "paid"; inv.payment_method = b.payment_method || "vietqr"; }
      save(s); return { ok: true };
    }
    if (url === "/api/admin/services" && m === "POST") {
      s.services.push({ id: s.nextSvcId++, service_code: String(b.service_code).toUpperCase(), name: b.name, category: b.category, price: Number(b.price), duration_min: Number(b.duration_min) || 30 });
      save(s); return { ok: true };
    }
    throw new Error("Không hỗ trợ: " + url);
  };
})();
