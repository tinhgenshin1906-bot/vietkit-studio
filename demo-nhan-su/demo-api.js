// Live Demo in-browser API cho HRPro 2026 (GitHub Pages)
(function () {
  const STORAGE_KEY = "vk_demo_hrm2026_v2";
  const PERSONAL_DEDUCTION = 15500000;
  const DEPENDENT_DEDUCTION = 6200000;
  const INS_RATE = 0.105;
  const INS_CAP = 46800000;

  function calcPit2026(taxable) {
    if (taxable <= 0) return 0;
    const brackets = [[10000000, 0.05], [30000000, 0.10], [60000000, 0.20], [100000000, 0.30], [Infinity, 0.35]];
    let tax = 0, prev = 0;
    for (const [lim, rate] of brackets) {
      if (taxable <= prev) break;
      tax += (Math.min(taxable, lim) - prev) * rate;
      prev = lim;
    }
    return Math.round(tax);
  }

  function calcPayroll({ base_salary, allowance, dependents, standard_days, worked_days, ot_hours, bonus }) {
    const std = Math.max(1, Number(standard_days) || 22);
    const worked = Math.max(0, Number(worked_days) || 0);
    const base = Math.max(0, Number(base_salary) || 0);
    const allow = Math.max(0, Number(allowance) || 0);
    const ot = Math.max(0, Number(ot_hours) || 0);
    const bn = Math.max(0, Number(bonus) || 0);
    const deps = Math.max(0, Number(dependents) || 0);
    const proratedBase = Math.round((base / std) * worked);
    const otPay = Math.round((base / (std * 8)) * 1.5 * ot);
    const gross = proratedBase + allow + otPay + bn;
    const insurance = Math.round(Math.min(base, INS_CAP) * INS_RATE);
    const taxable = Math.max(0, gross - insurance - PERSONAL_DEDUCTION - deps * DEPENDENT_DEDUCTION);
    const pit = calcPit2026(taxable);
    return { gross_income: gross, insurance_amt: insurance, pit_tax: pit, net_salary: Math.max(0, gross - insurance - pit) };
  }

  function createSeed() {
    const month = new Date().toISOString().slice(0, 7);
    const departments = [
      { id: 1, code: "ENG", name: "Kỹ Thuật & Phần Mềm", manager_name: "Trần Quốc Hưng" },
      { id: 2, code: "MKT", name: "Kinh Doanh & Marketing", manager_name: "Lê Thu Hà" },
      { id: 3, code: "OPS", name: "Vận Hành & Kế Toán", manager_name: "Nguyễn Minh Châu" }
    ];
    const employees = [
      { id: 1, emp_code: "NV001", full_name: "Trần Quốc Hưng", department_id: 1, position: "Tech Lead Backend", base_salary: 34000000, allowance: 2000000, dependents: 2, bank_code: "VCB", bank_account: "0011009988771", status: "active" },
      { id: 2, emp_code: "NV002", full_name: "Phạm Hoàng Nam", department_id: 1, position: "Lập trình viên Full-Stack", base_salary: 24000000, allowance: 1500000, dependents: 1, bank_code: "TCB", bank_account: "1903556677882", status: "active" },
      { id: 3, emp_code: "NV003", full_name: "Nguyễn Ngọc Linh", department_id: 1, position: "UI/UX Designer", base_salary: 19000000, allowance: 1200000, dependents: 0, bank_code: "MB", bank_account: "098877665503", status: "active" },
      { id: 4, emp_code: "NV004", full_name: "Lê Thu Hà", department_id: 2, position: "Trưởng phòng Marketing", base_salary: 28000000, allowance: 2000000, dependents: 1, bank_code: "VCB", bank_account: "0011009988774", status: "active" },
      { id: 5, emp_code: "NV005", full_name: "Võ Tuấn Kiệt", department_id: 2, position: "Chuyên viên Digital Ads", base_salary: 17000000, allowance: 1000000, dependents: 0, bank_code: "ACB", bank_account: "1889922005", status: "active" },
      { id: 6, emp_code: "NV006", full_name: "Nguyễn Minh Châu", department_id: 3, position: "Kế toán tổng hợp", base_salary: 21000000, allowance: 1500000, dependents: 1, bank_code: "BIDV", bank_account: "2151000088996", status: "active" },
      { id: 7, emp_code: "NV007", full_name: "Đặng Bảo Trâm", department_id: 3, position: "Chuyên viên Nhân sự", base_salary: 15000000, allowance: 1000000, dependents: 0, bank_code: "VPB", bank_account: "223344556607", status: "active" },
      { id: 8, emp_code: "NV008", full_name: "Bùi Đức Mạnh", department_id: 2, position: "Chuyên viên Chăm sóc KH", base_salary: 13500000, allowance: 1000000, dependents: 0, bank_code: "MB", bank_account: "097766554408", status: "leave" }
    ];
    const seedAtt = [[1,22,22,6,3000000,"paid"],[2,22,21.5,4,1500000,"paid"],[3,22,22,2,1000000,"unpaid"],[4,22,22,0,2500000,"paid"],[5,22,20,3,800000,"unpaid"],[6,22,22,0,1000000,"paid"],[7,22,21,0,500000,"unpaid"],[8,22,18,0,0,"unpaid"]];
    const payroll = seedAtt.map(([eid, std, wrk, ot, bn, paid], idx) => {
      const emp = employees.find((x) => x.id === eid);
      return { id: idx + 1, payroll_month: month, employee_id: eid, standard_days: std, worked_days: wrk, ot_hours: ot, bonus: bn, ...calcPayroll({ ...emp, standard_days: std, worked_days: wrk, ot_hours: ot, bonus: bn }), paid_status: paid };
    });
    const leaves = [
      { id: 1, employee_id: 3, leave_type: "Nghỉ phép năm", from_date: "2026-12-18", to_date: "2026-12-19", days_count: 2, reason: "Về quê giải quyết việc gia đình", status: "pending" },
      { id: 2, employee_id: 5, leave_type: "Nghỉ ốm (có giấy BV)", from_date: "2026-12-12", to_date: "2026-12-12", days_count: 1, reason: "Khám sức khỏe định kỳ", status: "approved" },
      { id: 3, employee_id: 7, leave_type: "Làm việc từ xa (WFH)", from_date: "2026-12-21", to_date: "2026-12-21", days_count: 1, reason: "Hỗ trợ phỏng vấn ứng viên online", status: "pending" }
    ];
    return { nextEmpId: 9, nextPayId: 9, nextLvId: 4, departments, employees, payroll, leaves };
  }

  function load() {
    try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch {}
    const s = createSeed();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    return s;
  }
  function save(s) { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }

  window.VIETKIT_HRM_DEMO_API = async function (url, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const st = load();

    if (url === "/api/auth/login" || url === "/api/auth/register" || url === "/api/auth/oauth/demo") {
      return { token: "demo-hr-token", user: { username: body.username || "admin", full_name: body.full_name || "Quản Trị Nhân Sự (Demo)" } };
    }
    if (url === "/api/auth/forgot-password") return { demo_otp: "682419" };
    if (url === "/api/auth/reset-password") return { ok: true };
    if (url === "/api/leaves" && method === "POST") {
      st.leaves = st.leaves || [];
      st.leaves.unshift({ id: st.nextLvId++, employee_id: Number(body.employee_id), leave_type: body.leave_type, from_date: body.from_date, to_date: body.to_date, days_count: Number(body.days_count) || 1, reason: body.reason, status: "pending" });
      save(st); return { ok: true };
    }
    const lvM = url.match(/^\/api\/leaves\/(\d+)\/status$/);
    if (lvM && method === "PATCH") {
      const l = (st.leaves || []).find((x) => x.id === Number(lvM[1])); if (l) l.status = body.status; save(st); return { ok: true };
    }

    if (url.startsWith("/api/bootstrap") && method === "GET") {
      const qs = new URLSearchParams(url.split("?")[1] || "");
      const month = qs.get("month") || new Date().toISOString().slice(0, 7);
      const departments = st.departments.map((d) => ({ ...d, emp_count: st.employees.filter((e) => e.department_id === d.id).length }));
      const employees = st.employees.map((e) => {
        const d = st.departments.find((x) => x.id === e.department_id) || {};
        return { ...e, dept_code: d.code || "", dept_name: d.name || "" };
      });
      const payroll = st.payroll
        .filter((p) => p.payroll_month === month)
        .map((p) => {
          const e = employees.find((x) => x.id === p.employee_id) || {};
          return { ...p, emp_code: e.emp_code, full_name: e.full_name, position: e.position, base_salary: e.base_salary, allowance: e.allowance, dependents: e.dependents, bank_code: e.bank_code, bank_account: e.bank_account, dept_name: e.dept_name };
        });
      const leaves = (st.leaves || []).map((l) => {
        const e = employees.find((x) => x.id === l.employee_id) || {};
        return { ...l, emp_code: e.emp_code || "", full_name: e.full_name || "", dept_name: e.dept_name || "" };
      });
      const kpi = {
        active_employees: employees.filter((e) => e.status === "active").length,
        total_employees: employees.length,
        total_gross: payroll.reduce((a, b) => a + b.gross_income, 0),
        total_pit: payroll.reduce((a, b) => a + b.pit_tax, 0),
        total_net: payroll.reduce((a, b) => a + b.net_salary, 0),
        paid_count: payroll.filter((r) => r.paid_status === "paid").length,
        total_records: payroll.length,
        pending_leaves: leaves.filter((l) => l.status === "pending").length
      };
      return { month, kpi, departments, employees, payroll, leaves };
    }

    if (url === "/api/employees" && method === "POST") {
      const code = String(body.emp_code || "").trim().toUpperCase();
      if (st.employees.some((e) => e.emp_code === code)) throw new Error("Mã nhân viên đã tồn tại.");
      const id = st.nextEmpId++;
      st.employees.push({
        id, emp_code: code, full_name: String(body.full_name || "").trim(), department_id: Number(body.department_id),
        position: String(body.position || "Chuyên viên").trim(), base_salary: Number(body.base_salary) || 0,
        allowance: Number(body.allowance) || 0, dependents: Number(body.dependents) || 0,
        bank_code: String(body.bank_code || "VCB").toUpperCase(), bank_account: String(body.bank_account || "").trim(), status: "active"
      });
      save(st);
      return { id };
    }

    if (url === "/api/payroll/upsert" && method === "POST") {
      const empId = Number(body.employee_id);
      const month = String(body.payroll_month || new Date().toISOString().slice(0, 7));
      const emp = st.employees.find((e) => e.id === empId);
      if (!emp) throw new Error("Không tìm thấy nhân viên.");
      const std = Number(body.standard_days) || 22;
      const wrk = Number(body.worked_days ?? 22);
      const ot = Number(body.ot_hours) || 0;
      const bonus = Number(body.bonus) || 0;
      const calc = calcPayroll({ ...emp, standard_days: std, worked_days: wrk, ot_hours: ot, bonus });
      let rec = st.payroll.find((p) => p.payroll_month === month && p.employee_id === empId);
      if (rec) {
        Object.assign(rec, { standard_days: std, worked_days: wrk, ot_hours: ot, bonus, ...calc });
      } else {
        rec = { id: st.nextPayId++, payroll_month: month, employee_id: empId, standard_days: std, worked_days: wrk, ot_hours: ot, bonus, ...calc, paid_status: "unpaid" };
        st.payroll.push(rec);
      }
      save(st);
      return { id: rec.id, ...calc };
    }

    const payMatch = url.match(/^\/api\/payroll\/(\d+)\/pay$/);
    if (payMatch && method === "PATCH") {
      const rec = st.payroll.find((p) => p.id === Number(payMatch[1]));
      if (!rec) throw new Error("Không tìm thấy phiếu lương.");
      rec.paid_status = rec.paid_status === "paid" ? "unpaid" : "paid";
      save(st);
      return { id: rec.id, paid_status: rec.paid_status };
    }

    throw new Error("Không hỗ trợ: " + url);
  };
})();
