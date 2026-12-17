(function () {
  const TOK_KEY = "vk_hrm_token";
  let token = localStorage.getItem(TOK_KEY) || (window.VIETKIT_HRM_DEMO_API ? "demo-hr-token" : "");
  let state = { month: new Date().toISOString().slice(0, 7), departments: [], employees: [], payroll: [] };
  let activeSlipId = null;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const vnd = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  async function api(url, options = {}) {
    if (window.VIETKIT_HRM_DEMO_API) return window.VIETKIT_HRM_DEMO_API(url, options);
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function showApp(loggedIn) {
    $("login-box").style.display = loggedIn ? "none" : "block";
    $("app-shell").style.display = loggedIn ? "block" : "none";
    $("app-nav").style.display = loggedIn ? "flex" : "none";
  }

  async function loadAll() {
    try {
      const m = $("month-pick").value || state.month;
      const data = await api(`/api/bootstrap?month=${encodeURIComponent(m)}`);
      state = data;
      $("month-pick").value = data.month;
      showApp(true);

      $("k-emp").textContent = `${data.kpi.active_employees} / ${data.kpi.total_employees}`;
      $("k-net").textContent = vnd(data.kpi.total_net);
      $("k-pit").textContent = vnd(data.kpi.total_pit);
      $("k-paid").textContent = `${data.kpi.paid_count} / ${data.kpi.total_records} NV`;

      $("p-emp").innerHTML = data.employees.map((e) => `<option value="${e.id}">${esc(e.emp_code)} — ${esc(e.full_name)} (${vnd(e.base_salary)})</option>`).join("");
      if ($("lv-emp")) $("lv-emp").innerHTML = data.employees.map((e) => `<option value="${e.id}">${esc(e.emp_code)} — ${esc(e.full_name)}</option>`).join("");
      if ($("lv-pend-cnt")) $("lv-pend-cnt").textContent = data.kpi.pending_leaves || 0;
      $("e-dept").innerHTML = data.departments.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join("");
      const curF = $("dept-filter").value;
      $("dept-filter").innerHTML = `<option value="">Tất cả phòng ban (${data.employees.length})</option>` + data.departments.map((d) => `<option value="${d.id}">${esc(d.name)} (${d.emp_count})</option>`).join("");
      $("dept-filter").value = curF;

      renderPayroll();
      renderEmployees();
      renderLeaves();
    } catch {
      token = "";
      localStorage.removeItem(TOK_KEY);
      showApp(false);
    }
  }

  function renderPayroll() {
    if (!state.payroll.length) {
      $("payroll-body").innerHTML = `<tr><td colspan="8" class="muted" style="text-align:center; padding:22px;">Chưa có bảng lương cho tháng ${esc(state.month)}. Chọn nhân viên bên phải để tính lương ngay.</td></tr>`;
      return;
    }
    $("payroll-body").innerHTML = state.payroll
      .map(
        (r) => `
      <tr>
        <td><strong>${esc(r.full_name)}</strong><br/><small class="muted">${esc(r.emp_code)} • ${esc(r.dept_name)}</small></td>
        <td class="num">${r.worked_days}/${r.standard_days}<br/><small class="muted">OT: ${r.ot_hours}h</small></td>
        <td class="num">${vnd(r.gross_income)}</td>
        <td class="num">${vnd(r.insurance_amt)}</td>
        <td class="num">${vnd(r.pit_tax)}</td>
        <td class="num"><strong style="color:#0f766e;">${vnd(r.net_salary)}</strong></td>
        <td>${r.paid_status === "paid" ? '<span class="badge b-ok">Đã chi</span>' : '<span class="badge b-warn">Chờ chi</span>'}</td>
        <td>
          <div class="actions-cell">
            <button class="btn btn-secondary btn-sm" data-slip="${r.id}" type="button">Phiếu lương</button>
            <button class="btn btn-primary btn-sm" data-pay="${r.id}" type="button">${r.paid_status === "paid" ? "Hoàn" : "Chi"}</button>
          </div>
        </td>
      </tr>`
      )
      .join("");

    $("payroll-body").querySelectorAll("[data-slip]").forEach((b) => b.addEventListener("click", () => openSlip(Number(b.dataset.slip))));
    $("payroll-body").querySelectorAll("[data-pay]").forEach((b) => b.addEventListener("click", () => togglePay(Number(b.dataset.pay))));
  }

  function renderLeaves() {
    if (!$("leaves-body")) return;
    const stB = { pending: '<span class="badge b-warn">Chờ duyệt</span>', approved: '<span class="badge b-ok">Đã duyệt</span>', rejected: '<span class="badge b-gray">Từ chối</span>' };
    $("leaves-body").innerHTML = (state.leaves || []).map((l) => `<tr>
      <td><strong>${esc(l.full_name)}</strong><br/><small class="muted">${esc(l.emp_code)} • ${esc(l.dept_name)}</small></td>
      <td>${esc(l.leave_type)}</td>
      <td>${esc(l.from_date)} → ${esc(l.to_date)}<br/><small class="muted">${l.days_count} ngày</small></td>
      <td>${esc(l.reason)}</td>
      <td>${stB[l.status] || l.status}</td>
      <td style="white-space:nowrap;">
        ${l.status === "pending" ? `<button class="btn btn-primary btn-sm" data-lv-ok="${l.id}" type="button">Duyệt</button> <button class="btn btn-secondary btn-sm" data-lv-no="${l.id}" type="button">Từ chối</button>` : "—"}
      </td>
    </tr>`).join("");
    $("leaves-body").querySelectorAll("[data-lv-ok]").forEach((b) => b.addEventListener("click", async () => { await api(`/api/leaves/${b.dataset.lvOk}/status`, { method: "PATCH", body: JSON.stringify({ status: "approved" }) }); toast("Đã phê duyệt đơn nghỉ phép!"); loadAll(); }));
    $("leaves-body").querySelectorAll("[data-lv-no]").forEach((b) => b.addEventListener("click", async () => { await api(`/api/leaves/${b.dataset.lvNo}/status`, { method: "PATCH", body: JSON.stringify({ status: "rejected" }) }); toast("Đã từ chối đơn nghỉ phép."); loadAll(); }));
  }

  function renderEmployees() {
    const f = $("dept-filter").value;
    const list = f ? state.employees.filter((e) => String(e.department_id) === f) : state.employees;
    const stMap = { active: '<span class="badge b-ok">Đang làm</span>', leave: '<span class="badge b-warn">Nghỉ phép</span>', resigned: '<span class="badge b-gray">Đã nghỉ</span>' };
    $("emp-body").innerHTML = list
      .map(
        (e) => `
      <tr>
        <td><strong>${esc(e.emp_code)}</strong></td>
        <td><strong>${esc(e.full_name)}</strong><br/><small class="muted">${esc(e.position)}</small></td>
        <td><span class="badge b-blue">${esc(e.dept_name)}</span></td>
        <td class="num">${vnd(e.base_salary)}</td>
        <td class="num">${vnd(e.allowance)}</td>
        <td class="num">${e.dependents}</td>
        <td>${stMap[e.status] || esc(e.status)}</td>
      </tr>`
      )
      .join("");
  }

  function openSlip(id) {
    const r = state.payroll.find((x) => x.id === id);
    if (!r) return;
    activeSlipId = id;
    const addInfo = encodeURIComponent(`LUONG ${state.month} ${r.emp_code}`);
    const qrUrl = `https://img.vietqr.io/image/${encodeURIComponent(r.bank_code || "VCB")}-${encodeURIComponent(r.bank_account || "0011009988771")}-compact2.png?amount=${r.net_salary}&addInfo=${addInfo}&accountName=${encodeURIComponent(r.full_name)}`;
    $("slip-content").innerHTML = `
      <p class="muted" style="margin:6px 0 0;">Kỳ lương: <strong>${esc(state.month)}</strong> • Nhân viên: <strong>${esc(r.full_name)} (${esc(r.emp_code)})</strong> — ${esc(r.position)}</p>
      <div class="slip-grid">
        <div>
          <div class="slip-row"><span>Lương cơ bản (định mức)</span><span>${vnd(r.base_salary)}</span></div>
          <div class="slip-row"><span>Ngày công / OT</span><span>${r.worked_days}/${r.standard_days} công • ${r.ot_hours}h OT</span></div>
          <div class="slip-row"><span>Phụ cấp + Thưởng KPI</span><span>${vnd(Number(r.allowance) + Number(r.bonus))}</span></div>
          <div class="slip-row"><span>Tổng thu nhập (Gross)</span><strong>${vnd(r.gross_income)}</strong></div>
          <div class="slip-row"><span>Khấu trừ BHXH/YT/TN (10,5%)</span><span>- ${vnd(r.insurance_amt)}</span></div>
          <div class="slip-row"><span>Thuế TNCN 2026 (${r.dependents} NPT)</span><span>- ${vnd(r.pit_tax)}</span></div>
          <div class="slip-row"><span>THỰC LĨNH (NET)</span><span>${vnd(r.net_salary)}</span></div>
        </div>
        <div class="qr-box">
          <img src="${qrUrl}" alt="VietQR chi lương" />
          <div style="font-size:0.78rem; color:#475569; margin-top:6px;">
            <strong>${esc(r.bank_code)}</strong> — ${esc(r.bank_account || "Chưa có STK")}<br/>
            Quét VietQR chi lương nhanh
          </div>
        </div>
      </div>
    `;
    $("mark-paid-slip").textContent = r.paid_status === "paid" ? "Chuyển về Chờ chi" : "Đánh dấu Đã Chi Lương";
    $("slip-modal").classList.add("open");
  }

  async function togglePay(id) {
    await api(`/api/payroll/${id}/pay`, { method: "PATCH" });
    toast("Đã cập nhật trạng thái chi lương!");
    await loadAll();
  }

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ username: $("l-user").value, password: $("l-pass").value }) });
      token = r.token;
      localStorage.setItem(TOK_KEY, token);
      toast("Đăng nhập thành công!");
      loadAll();
    } catch (err) {
      toast(err.message);
    }
  });

  $("logout-btn").addEventListener("click", () => {
    token = "";
    localStorage.removeItem(TOK_KEY);
    showApp(false);
  });

  $("month-pick").addEventListener("change", loadAll);
  $("dept-filter").addEventListener("change", renderEmployees);

  $("payroll-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/payroll/upsert", {
      method: "POST",
      body: JSON.stringify({
        payroll_month: $("month-pick").value || state.month,
        employee_id: Number($("p-emp").value),
        standard_days: Number($("p-std").value),
        worked_days: Number($("p-wrk").value),
        ot_hours: Number($("p-ot").value),
        bonus: Number($("p-bonus").value)
      })
    });
    toast("Đã tính lương theo Luật Thuế TNCN 2026 & lưu bảng lương!");
    loadAll();
  });

  $("emp-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/employees", {
        method: "POST",
        body: JSON.stringify({
          emp_code: $("e-code").value,
          department_id: Number($("e-dept").value),
          full_name: $("e-name").value,
          position: $("e-pos").value,
          base_salary: Number($("e-base").value),
          allowance: Number($("e-allow").value),
          dependents: Number($("e-dep").value),
          bank_code: $("e-bank").value,
          bank_account: $("e-acc").value
        })
      });
      $("emp-form").reset();
      toast("Đã thêm hồ sơ nhân viên mới!");
      loadAll();
    } catch (err) {
      toast(err.message);
    }
  });

  $("close-slip").addEventListener("click", () => $("slip-modal").classList.remove("open"));
  $("print-slip").addEventListener("click", () => window.print());
  $("mark-paid-slip").addEventListener("click", async () => {
    if (!activeSlipId) return;
    await togglePay(activeSlipId);
    $("slip-modal").classList.remove("open");
  });

  document.querySelectorAll(".nav-btn[data-view]").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${b.dataset.view}`));
      document.querySelectorAll(".nav-btn[data-view]").forEach((x) => x.classList.toggle("active", x === b));
    });
  });

  $("hr-auth-tabs")?.querySelectorAll("[data-hrauth]").forEach((b) =>
    b.addEventListener("click", () => document.querySelectorAll(".hrapane").forEach((p) => (p.style.display = p.id === `hrauth-${b.dataset.hrauth}` ? "block" : "none")))
  );
  async function hrOAuth(provider) {
    const r = await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider, email: provider === "google" ? "hr.google@company.vn" : "hr.fb@company.vn", full_name: provider === "google" ? "Quản Trị HR (Google)" : "Kế Toán (Facebook)" }) });
    token = r.token; localStorage.setItem(TOK_KEY, token); toast(`Đăng nhập ${provider.toUpperCase()} thành công!`); loadAll();
  }
  $("hr-oa-g")?.addEventListener("click", () => hrOAuth("google"));
  $("hr-oa-fb")?.addEventListener("click", () => hrOAuth("facebook"));
  $("hr-reg-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try { const r = await api("/api/auth/register", { method: "POST", body: JSON.stringify({ full_name: $("hrr-name").value, email: $("hrr-email").value, password: $("hrr-pw").value }) }); token = r.token; localStorage.setItem(TOK_KEY, token); toast("Đăng ký HR thành công!"); loadAll(); } catch (err) { toast(err.message); }
  });
  $("hr-fg-req")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try { const r = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: $("hrf-email").value }) }); $("hrf-step2").style.display = "block"; $("hrf-otp-box").innerHTML = `Mã OTP Demo: <strong>${esc(r.demo_otp)}</strong>`; $("hrf-otp").value = r.demo_otp; } catch (err) { toast(err.message); }
  });
  $("hr-fg-rst")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try { await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ email: $("hrf-email").value, otp: $("hrf-otp").value, new_password: $("hrf-newpw").value }) }); toast("Đặt lại mật khẩu thành công!"); $("hrf-step2").style.display = "none"; $("hr-auth-tabs").querySelector('[data-hrauth="login"]').click(); } catch (err) { toast(err.message); }
  });
  $("leave-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/leaves", { method: "POST", body: JSON.stringify({ employee_id: Number($("lv-emp").value), leave_type: $("lv-type").value, from_date: $("lv-from").value, to_date: $("lv-to").value, days_count: Number($("lv-days").value), reason: $("lv-reason").value }) });
    $("leave-form").reset(); toast("Đã gửi đơn xin nghỉ phép!"); loadAll();
  });
  $("btn-export-hr-csv")?.addEventListener("click", () => {
    const rows = [["MaNV", "HoTen", "PhongBan", "NgayCong", "OT", "Gross", "BH_10.5%", "Thue_TNCN_2026", "ThucLinh_Net", "TrangThai"]];
    (state.payroll || []).forEach((r) => rows.push([r.emp_code, r.full_name, r.dept_name, r.worked_days, r.ot_hours, r.gross_income, r.insurance_amt, r.pit_tax, r.net_salary, r.paid_status]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" })); a.download = `BangLuong_2026_${state.month}.csv`; a.click();
    toast("Đã xuất file CSV Bảng Lương 2026 (Excel)!");
  });

  if (token) loadAll();
})();
