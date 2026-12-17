(function () {
  const $ = (id) => document.getElementById(id);
  const vnd = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(Number(n) || 0)) + "đ";
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const SLOTS = ["08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"];
  const TOK_KEY = "vietcare_tok_v2", USR_KEY = "vietcare_usr_v2";

  let token = localStorage.getItem(TOK_KEY) || "";
  let user = null; try { user = JSON.parse(localStorage.getItem(USR_KEY) || "null"); } catch {}
  let doctors = [], services = [], pickedDocId = 1, pickedSlot = "";
  let lastAdm = null;

  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(window._tt); window._tt = setTimeout(() => t.classList.remove("show"), 2600);
  }
  async function api(url, opts = {}) {
    if (typeof window.VIETCARE_DEMO_API === "function") return window.VIETCARE_DEMO_API(url, opts, token);
    const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }
  function updateAuthBtn() {
    $("btn-auth-open").textContent = user ? `👤 ${user.full_name} (Thoát)` : "🔑 Đăng nhập / OAuth";
  }
  function showView(v) {
    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    document.querySelectorAll(".nav-btn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    $(`view-${v}`)?.classList.add("active");
    if (v === "admin") loadAdmin();
    if (v === "lookup") doLookup();
  }

  async function loadBootstrap() {
    const data = await api("/api/bootstrap");
    doctors = data.doctors || [];
    services = data.services || [];
    if (!doctors.some((d) => d.id === pickedDocId) && doctors[0]) pickedDocId = doctors[0].id;
    renderDoctors();
    $("svc-table").innerHTML = services.map((s) => `<tr><td><code>${esc(s.service_code)}</code></td><td><strong>${esc(s.name)}</strong></td><td>${esc(s.category)}</td><td class="num"><strong>${vnd(s.price)}</strong></td></tr>`).join("");
    $("bk-svc").innerHTML = services.map((s) => `<option value="${s.id}">${esc(s.name)} — ${vnd(s.price)}</option>`).join("");
    await loadSlots();
  }

  function renderDoctors() {
    $("doc-grid").innerHTML = doctors.map((d) => `
      <div class="doc-card ${d.id === pickedDocId ? "selected" : ""}" data-doc="${d.id}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="color:#0c4a6e;">${esc(d.full_name)}</strong>
          <span class="badge b-conf">${esc(d.room_no)}</span>
        </div>
        <div class="muted" style="margin:4px 0;">${esc(d.specialty)}</div>
        <div style="font-size:0.8rem; color:#0f766e; font-weight:700;">Kinh nghiệm ${d.experience_years} năm • Khám ${vnd(d.consult_fee)}</div>
      </div>
    `).join("");
    const cur = doctors.find((d) => d.id === pickedDocId);
    if (cur) $("bk-doc-name").value = `${cur.full_name} (${cur.room_no})`;
    $("doc-grid").querySelectorAll("[data-doc]").forEach((el) => el.addEventListener("click", () => {
      pickedDocId = Number(el.dataset.doc); pickedSlot = ""; renderDoctors(); loadSlots();
    }));
  }

  async function loadSlots() {
    const dt = $("bk-date").value;
    const r = await api(`/api/slots?doctor_id=${pickedDocId}&date=${encodeURIComponent(dt)}`);
    const booked = new Set(r.booked || []);
    if (booked.has(pickedSlot)) pickedSlot = "";
    $("slot-grid").innerHTML = SLOTS.map((sl) => {
      const isB = booked.has(sl);
      return `<button class="slot-btn ${isB ? "booked" : (pickedSlot === sl ? "picked" : "")}" data-slot="${sl}" ${isB ? "disabled" : ""} type="button">${sl}</button>`;
    }).join("");
    $("slot-grid").querySelectorAll("[data-slot]:not([disabled])").forEach((b) => b.addEventListener("click", () => {
      pickedSlot = b.dataset.slot; loadSlots();
    }));
  }

  async function doLookup() {
    const q = $("lk-q").value.trim();
    if (!q) return;
    const r = await api(`/api/appointments/lookup?q=${encodeURIComponent(q)}`);
    const stMap = { pending: ["Chờ xác nhận", "b-pend"], confirmed: ["Đã xác nhận", "b-conf"], completed: ["Đã khám xong", "b-done"], cancelled: ["Đã hủy", "b-canc"] };
    if (!r.list.length) { $("lk-results").innerHTML = `<p class="muted">Không tìm thấy lịch hẹn hoặc hồ sơ bệnh án nào khớp với "${esc(q)}".</p>`; return; }
    $("lk-results").innerHTML = r.list.map((a) => {
      const [lb, cls] = stMap[a.status] || stMap.pending;
      return `
        <div class="card" style="margin-bottom:12px; background:#f8fafc;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong>${esc(a.appt_code)} — ${esc(a.patient_name)} (${esc(a.patient_phone)})</strong>
            <span class="badge ${cls}">${lb}</span>
          </div>
          <div class="muted" style="margin:6px 0;">👨‍⚕️ ${esc(a.doctor_name)} (${esc(a.room_no)}) • 💎 ${esc(a.service_name)} • 🕒 ${esc(a.appt_date)} lúc <strong>${esc(a.time_slot)}</strong></div>
          ${a.diagnosis ? `<div style="background:#fff; border:1px solid #bae6fd; border-radius:10px; padding:10px; margin:8px 0; font-size:0.86rem;">
            <div><strong>Chẩn đoán:</strong> ${esc(a.diagnosis)}</div>
            <div style="white-space:pre-line; margin-top:4px;"><strong>Đơn thuốc:</strong>\n${esc(a.prescription_text)}</div>
            <div style="margin-top:6px;"><button class="btn btn-primary btn-sm" data-viewrx='${JSON.stringify(a).replace(/'/g, "&#39;")}' type="button">🖨️ Xem &amp; In Đơn Thuốc PDF</button></div>
          </div>` : ""}
          ${a.status === "pending" ? `<button class="btn btn-danger btn-sm" data-cancel="${a.id}" type="button">Hủy lịch hẹn này</button>` : ""}
        </div>
      `;
    }).join("");
    $("lk-results").querySelectorAll("[data-cancel]").forEach((b) => b.addEventListener("click", async () => {
      await api(`/api/appointments/${b.dataset.cancel}/cancel`, { method: "PATCH" });
      toast("Đã hủy lịch hẹn!"); doLookup(); loadSlots();
    }));
    $("lk-results").querySelectorAll("[data-viewrx]").forEach((b) => b.addEventListener("click", () => openRxModal(JSON.parse(b.dataset.viewrx))));
  }

  function openRxModal(a) {
    $("rx-body").innerHTML = `
      <div class="rx-paper">
        <div style="text-align:center; border-bottom:1.5px solid #0c4a6e; padding-bottom:8px; margin-bottom:10px;">
          <strong style="font-size:1.05rem; color:#0c4a6e;">PHÒNG KHÁM NHA KHOA &amp; ĐA KHOA VIETCARE</strong><br/>
          <small class="muted">PHIẾU KHÁM BỆNH &amp; ĐƠN THUỐC ĐIỆN TỬ • Mã hồ sơ: ${esc(a.appt_code)}</small>
        </div>
        <p style="margin:4px 0;"><strong>Bệnh nhân:</strong> ${esc(a.patient_name)} (${a.birth_year || ""}) &nbsp;|&nbsp; <strong>SĐT:</strong> ${esc(a.patient_phone)}</p>
        <p style="margin:4px 0;"><strong>Bác sĩ điều trị:</strong> ${esc(a.doctor_name)} (${esc(a.room_no)}) &nbsp;|&nbsp; <strong>Ngày khám:</strong> ${esc(a.appt_date)}</p>
        <p style="margin:8px 0 4px;"><strong>Chẩn đoán:</strong> ${esc(a.diagnosis)}</p>
        ${a.treatment_note ? `<p style="margin:4px 0;"><strong>Xử lý lâm sàng:</strong> ${esc(a.treatment_note)}</p>` : ""}
        <div style="background:#f8fafc; border:1px dashed #64748b; border-radius:8px; padding:10px; margin:10px 0; white-space:pre-line;"><strong>CHỈ ĐỊNH ĐƠN THUỐC:</strong>\n${esc(a.prescription_text)}</div>
        <p style="margin:4px 0; font-style:italic;"><strong>Lời dặn tái khám:</strong> ${esc(a.follow_up_date || "Theo dõi tại nhà và tái khám khi có dấu hiệu bất thường.")}</p>
      </div>
    `;
    $("rx-modal").classList.add("open");
  }

  async function loadAdmin() {
    try {
      const d = await api("/api/admin/overview");
      lastAdm = d;
      $("adm-gate").style.display = "none";
      $("adm-panel").style.display = "block";
      $("k-tot").textContent = d.kpi.total_appts;
      $("k-wait").textContent = d.kpi.waiting_count;
      $("k-rev").textContent = vnd(d.kpi.total_revenue);
      $("k-unp").textContent = d.kpi.unpaid_count;

      const stMap = { pending: ["Chờ xác nhận", "b-pend"], confirmed: ["Đã xác nhận", "b-conf"], completed: ["Đã khám", "b-done"], cancelled: ["Đã hủy", "b-canc"] };
      $("adm-appts").innerHTML = d.appointments.map((a) => {
        const [lb, cls] = stMap[a.status] || stMap.pending;
        return `
          <tr>
            <td><strong>${esc(a.appt_code)}</strong></td>
            <td><strong>${esc(a.patient_name)}</strong><br/><small class="muted">${esc(a.patient_phone)}</small></td>
            <td>${esc(a.doctor_name)}<br/><small class="muted">${esc(a.service_name)}</small></td>
            <td>${esc(a.appt_date)}<br/><strong>${esc(a.time_slot)}</strong></td>
            <td><span class="badge ${cls}">${lb}</span></td>
            <td style="white-space:nowrap;">
              ${a.status === "pending" ? `<button class="btn btn-primary btn-sm" data-st="${a.id}" data-v="confirmed" type="button">Xác nhận</button> ` : ""}
              ${["pending", "confirmed"].includes(a.status) ? `<button class="btn btn-teal btn-sm" data-ex="${a.id}" data-pn="${esc(a.patient_name)}" data-sf="${a.service_price}" type="button">🩺 Khám &amp; Kê đơn</button>` : ""}
              ${a.diagnosis ? `<button class="btn btn-secondary btn-sm" data-arx='${JSON.stringify(a).replace(/'/g, "&#39;")}' type="button">In Đơn</button>` : ""}
            </td>
          </tr>
        `;
      }).join("");

      $("adm-appts").querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", async () => {
        await api(`/api/admin/appointments/${b.dataset.st}/status`, { method: "PATCH", body: JSON.stringify({ status: b.dataset.v }) });
        toast("Đã xác nhận lịch hẹn!"); loadAdmin();
      }));
      $("adm-appts").querySelectorAll("[data-ex]").forEach((b) => b.addEventListener("click", () => {
        $("ex-appt-id").value = b.dataset.ex;
        $("ex-title").textContent = `Khám & Kê Đơn — ${b.dataset.pn}`;
        $("ex-sfee").value = b.dataset.sf;
        $("exam-modal").classList.add("open");
      }));
      $("adm-appts").querySelectorAll("[data-arx]").forEach((b) => b.addEventListener("click", () => openRxModal(JSON.parse(b.dataset.arx))));

      $("adm-invs").innerHTML = d.invoices.map((i) => `
        <tr>
          <td><strong>${esc(i.invoice_code)}</strong></td>
          <td>${esc(i.patient_name)}</td>
          <td class="num"><strong>${vnd(i.total_amount)}</strong><br/><small class="muted">DV ${vnd(i.service_fee)} + Thuốc ${vnd(i.medicine_fee)}</small></td>
          <td><span class="badge ${i.status === "paid" ? "b-done" : "b-pend"}">${i.status === "paid" ? (i.payment_method === "vietqr" ? "Đã thu QR" : "Đã thu TM") : "Chờ thanh toán"}</span></td>
          <td>${i.status === "unpaid" ? `<button class="btn btn-primary btn-sm" data-payinv="${i.id}" data-ic="${i.invoice_code}" data-pn="${esc(i.patient_name)}" data-tot="${i.total_amount}" type="button">Thu VietQR</button>` : "—"}</td>
        </tr>
      `).join("");
      $("adm-invs").querySelectorAll("[data-payinv]").forEach((b) => b.addEventListener("click", () => openPayModal(Number(b.dataset.payinv), b.dataset.ic, b.dataset.pn, Number(b.dataset.tot))));

      drawChart(d.daily || []);
    } catch {
      $("adm-gate").style.display = "block";
      $("adm-panel").style.display = "none";
    }
  }

  function openPayModal(invId, code, pname, amount) {
    $("pm-title").textContent = `Thu Viện Phí ${code} — ${pname}`;
    const qr = `https://img.vietqr.io/image/VCB-1031183832-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(code)}&accountName=VIETCARE%20CLINIC`;
    $("pm-body").innerHTML = `
      <div style="text-align:center; margin-bottom:12px;">
        <div style="font-size:1.3rem; font-weight:800; color:#0284c7; margin-bottom:8px;">Tổng viện phí: ${vnd(amount)}</div>
        <img src="${qr}" alt="VietQR" style="width:175px; border-radius:10px; border:1px solid #cbd5e1;" />
        <div class="muted">Quét mã VietQR hoặc thu tiền mặt tại quầy lễ tân</div>
      </div>
      <div style="display:flex; gap:8px;">
        <button id="pm-qr" class="btn btn-primary" style="flex:1;" type="button">✓ Xác Nhận Thu VietQR</button>
        <button id="pm-cash" class="btn btn-secondary" style="flex:1;" type="button">💵 Thu Tiền Mặt</button>
      </div>
    `;
    const pay = async (m) => {
      await api(`/api/admin/invoices/${invId}/pay`, { method: "POST", body: JSON.stringify({ payment_method: m, discount: 0 }) });
      $("pay-modal").classList.remove("open"); toast("Đã thu viện phí thành công!"); loadAdmin();
    };
    $("pm-qr").addEventListener("click", () => pay("vietqr"));
    $("pm-cash").addEventListener("click", () => pay("cash"));
    $("pay-modal").classList.add("open");
  }

  function drawChart(daily) {
    const cvs = $("rev-chart"); if (!cvs || !daily.length) return;
    const ctx = cvs.getContext("2d"); const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);
    const maxV = Math.max(500000, ...daily.map((d) => Number(d.revenue) || 0));
    const step = (W - 60) / daily.length;
    daily.forEach((d, i) => {
      const h = ((Number(d.revenue) || 0) / maxV) * (H - 54);
      const x = 35 + i * step + step * 0.2, bw = Math.min(52, step * 0.6), y = H - 26 - h;
      ctx.fillStyle = "#0284c7"; ctx.beginPath(); ctx.roundRect(x, y, bw, Math.max(4, h), [6, 6, 0, 0]); ctx.fill();
      ctx.fillStyle = "#334155"; ctx.font = "11px Be Vietnam Pro, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(String(d.day).slice(5), x + bw / 2, H - 8);
      ctx.fillText(`${Math.round(d.revenue / 1000)}k`, x + bw / 2, y - 5);
    });
  }

  // Bindings
  $("bk-date").value = new Date().toISOString().slice(0, 10);
  $("bk-date").addEventListener("change", loadSlots);
  document.querySelectorAll(".nav-btn[data-view]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => $(b.dataset.close).classList.remove("open")));
  $("btn-gate-login").addEventListener("click", () => $("auth-modal").classList.add("open"));
  $("btn-auth-open").addEventListener("click", () => {
    if (user) { token = ""; user = null; localStorage.removeItem(TOK_KEY); localStorage.removeItem(USR_KEY); updateAuthBtn(); toast("Đã đăng xuất."); loadAdmin(); }
    else $("auth-modal").classList.add("open");
  });

  $("book-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!pickedSlot) return toast("Vui lòng chọn 1 khung giờ trống!");
    try {
      const r = await api("/api/appointments", { method: "POST", body: JSON.stringify({ patient_name: $("bk-name").value, patient_phone: $("bk-phone").value, birth_year: Number($("bk-year").value), doctor_id: pickedDocId, service_id: Number($("bk-svc").value), appt_date: $("bk-date").value, time_slot: pickedSlot, symptoms: $("bk-sym").value }) });
      toast(`Đặt lịch thành công! Mã hẹn: ${r.appt_code}`);
      $("lk-q").value = $("bk-phone").value;
      pickedSlot = ""; $("book-form").reset(); $("bk-date").value = new Date().toISOString().slice(0, 10);
      renderDoctors(); loadSlots();
    } catch (err) { toast(err.message); }
  });

  $("lk-form").addEventListener("submit", (e) => { e.preventDefault(); doLookup(); });

  $("exam-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/doctor/examine", { method: "POST", body: JSON.stringify({ appointment_id: Number($("ex-appt-id").value), diagnosis: $("ex-diag").value, treatment_note: $("ex-treat").value, prescription_text: $("ex-rx").value, service_fee: Number($("ex-sfee").value), medicine_fee: Number($("ex-mfee").value), follow_up_date: $("ex-follow").value }) });
    $("exam-modal").classList.remove("open"); $("exam-form").reset();
    toast("Đã lưu Bệnh án, Đơn thuốc & tạo Hóa đơn viện phí!"); loadAdmin();
  });

  $("add-svc-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/admin/services", { method: "POST", body: JSON.stringify({ service_code: $("ns-code").value, category: $("ns-cat").value, name: $("ns-name").value, price: Number($("ns-price").value), duration_min: Number($("ns-dur").value) }) });
    $("add-svc-form").reset(); toast("Đã thêm dịch vụ mới!"); loadBootstrap(); loadAdmin();
  });

  $("btn-exp-csv").addEventListener("click", () => {
    const rows = [["MaHen", "BenhNhan", "SDT", "BacSi", "DichVu", "Ngay", "Gio", "TrangThai"]];
    (lastAdm?.appointments || []).forEach((a) => rows.push([a.appt_code, a.patient_name, a.patient_phone, a.doctor_name, a.service_name, a.appt_date, a.time_slot, a.status]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
    a.download = "VietCare_LichKham.csv"; a.click(); toast("Đã xuất file CSV Lịch Khám!");
  });

  document.querySelectorAll("[data-atab]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-atab]").forEach((x) => { x.className = x === b ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm"; });
    document.querySelectorAll(".apane").forEach((p) => { p.style.display = p.id === `atab-${b.dataset.atab}` ? "block" : "none"; });
  }));
  function onAuth(r) {
    token = r.token; user = r.user; localStorage.setItem(TOK_KEY, token); localStorage.setItem(USR_KEY, JSON.stringify(user));
    $("auth-modal").classList.remove("open"); updateAuthBtn(); toast(`Xin chào ${user.full_name}!`); loadAdmin();
  }
  $("login-form").addEventListener("submit", async (e) => { e.preventDefault(); try { onAuth(await api("/api/auth/login", { method: "POST", body: JSON.stringify({ username: $("lg-u").value, password: $("lg-p").value }) })); } catch (err) { toast(err.message); } });
  $("reg-form").addEventListener("submit", async (e) => { e.preventDefault(); try { onAuth(await api("/api/auth/register", { method: "POST", body: JSON.stringify({ full_name: $("rg-name").value, email: $("rg-email").value, phone: $("rg-phone").value, password: $("rg-pw").value }) })); } catch (err) { toast(err.message); } });
  $("oa-g").addEventListener("click", async () => onAuth(await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "google", role: "admin" }) })));
  $("oa-fb").addEventListener("click", async () => onAuth(await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "facebook", role: "doctor" }) })));
  $("fg-req").addEventListener("submit", async (e) => { e.preventDefault(); try { const r = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: $("fg-email").value }) }); $("fg-otp-box").textContent = `Mã OTP Sandbox: ${r.demo_otp}`; $("fg-step2").style.display = "block"; toast(r.message); } catch (err) { toast(err.message); } });
  $("fg-rst").addEventListener("submit", async (e) => { e.preventDefault(); try { const r = await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ email: $("fg-email").value, otp: $("fg-otp").value, new_password: $("fg-npw").value }) }); toast(r.message); } catch (err) { toast(err.message); } });

  updateAuthBtn();
  loadBootstrap();
})();
