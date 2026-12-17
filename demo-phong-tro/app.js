(function () {
  const TOKEN_KEY = "vk_nhatro_token";
  let token = localStorage.getItem(TOKEN_KEY) || "";
  let currentUser = null;
  let settingsCache = {};
  let roomsCache = [];
  let tenantsCache = [];
  let invoicesCache = [];

  const $ = (id) => document.getElementById(id);

  function fmt(n) {
    return new Intl.NumberFormat("vi-VN").format(Math.round(Number(n) || 0)) + "đ";
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function api(url, options = {}) {
    if (window.VIETKIT_DEMO_API) {
      return window.VIETKIT_DEMO_API(url, options);
    }
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && url !== "/api/auth/login") {
      logout();
      throw new Error("Phiên đăng nhập đã hết hạn.");
    }
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function logout() {
    token = "";
    currentUser = null;
    localStorage.removeItem(TOKEN_KEY);
    $("app-view").style.display = "none";
    $("login-view").style.display = "grid";
  }

  function openModal(title, html) {
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = html;
    $("modal-backdrop").classList.add("open");
  }

  function closeModal() {
    $("modal-backdrop").classList.remove("open");
  }

  // ==================== DASHBOARD ====================
  function drawRevenueChart(series) {
    const canvas = $("revenue-chart");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const items = series && series.length ? series.slice(-6) : [];
    if (!items.length) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "14px sans-serif";
      ctx.fillText("Chưa có dữ liệu hóa đơn", 24, 40);
      return;
    }

    const padL = 62, padR = 20, padT = 20, padB = 34;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxVal = Math.max(...items.map((x) => Math.max(x.billed, x.paid)), 1000000);
    const niceMax = Math.ceil(maxVal / 5000000) * 5000000;

    // Grid lines
    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    for (let i = 0; i <= 4; i++) {
      const val = (niceMax / 4) * i;
      const y = padT + chartH - (chartH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(`${Math.round(val / 1000000)}tr`, padL - 8, y + 4);
    }

    const groupW = chartW / items.length;
    const barW = Math.min(26, groupW * 0.3);

    items.forEach((item, idx) => {
      const cx = padL + groupW * idx + groupW / 2;
      const hBilled = (item.billed / niceMax) * chartH;
      const hPaid = (item.paid / niceMax) * chartH;

      ctx.fillStyle = "#0f766e";
      ctx.fillRect(cx - barW - 2, padT + chartH - hBilled, barW, hBilled);

      ctx.fillStyle = "#10b981";
      ctx.fillRect(cx + 2, padT + chartH - hPaid, barW, hPaid);

      ctx.fillStyle = "#475569";
      ctx.textAlign = "center";
      ctx.fillText(item.billing_month.slice(5) + "/" + item.billing_month.slice(2, 4), cx, H - 12);
    });
  }

  async function loadDashboard() {
    const month = $("global-month").value;
    const data = await api(`/api/dashboard?month=${encodeURIComponent(month)}`);
    const occ = Number(data.rooms.occupied_rooms || 0);
    const tot = Number(data.rooms.total_rooms || 0);
    const pct = tot ? Math.round((occ / tot) * 100) : 0;

    $("kpi-occupancy").textContent = `${occ} / ${tot} phòng`;
    $("kpi-occupancy-sub").textContent = `Tỷ lệ lấp đầy ${pct}% • Trống ${data.rooms.vacant_rooms || 0} phòng`;

    const billed = Number(data.billing.total_billed || 0);
    const paid = Number(data.billing.total_paid || 0);
    const debt = Number(data.billing.total_debt || 0);
    const paidPct = billed ? Math.round((paid / billed) * 100) : 0;

    $("kpi-billed").textContent = fmt(billed);
    $("kpi-billed-sub").textContent = `${data.billing.invoice_count || 0} hóa đơn kỳ ${month}`;
    $("kpi-paid").textContent = fmt(paid);
    $("kpi-paid-sub").textContent = `Đạt ${paidPct}% kế hoạch thu`;
    $("kpi-debt").textContent = fmt(debt);
    $("kpi-debt-sub").textContent = `${data.billing.unpaid_count || 0} hóa đơn chưa đóng đủ`;

    drawRevenueChart(data.revenueSeries);

    const list = $("dash-unpaid-list");
    if (!data.unpaidInvoices.length) {
      list.innerHTML = `<p class="muted">Tất cả hóa đơn đã được thanh toán đầy đủ.</p>`;
    } else {
      list.innerHTML = data.unpaidInvoices
        .map((inv) => {
          const remain = inv.total_amount - inv.paid_amount;
          return `
            <div class="unpaid-item">
              <div>
                <strong>${esc(inv.room_code)} — ${esc(inv.tenant_name || "Khách thuê")}</strong>
                <small>Kỳ ${esc(inv.billing_month)} • Còn nợ: <b style="color:#dc2626">${fmt(remain)}</b></small>
              </div>
              <button class="btn btn-soft btn-sm" data-open-qr="${inv.id}" type="button">VietQR</button>
            </div>
          `;
        })
        .join("");
      list.querySelectorAll("[data-open-qr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = invoicesCache.find((x) => x.id === Number(btn.dataset.openQr)) || data.unpaidInvoices.find((x) => x.id === Number(btn.dataset.openQr));
          if (found) showInvoiceQrModal(found);
        });
      });
    }
  }

  // ==================== ROOMS ====================
  function statusBadge(st) {
    if (st === "occupied") return `<span class="badge b-green">Đang thuê</span>`;
    if (st === "maintenance") return `<span class="badge b-amber">Bảo trì</span>`;
    return `<span class="badge b-slate">Trống</span>`;
  }

  async function loadRooms() {
    const q = $("room-search").value.trim();
    const status = $("room-filter-status").value;
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    roomsCache = await api(`/api/rooms?${params.toString()}`);

    $("rooms-tbody").innerHTML = roomsCache
      .map(
        (r) => `
        <tr>
          <td><strong>${esc(r.room_code)}</strong></td>
          <td>${esc(r.floor_name)}<br /><small class="muted">${r.area_m2} m²</small></td>
          <td><strong>${fmt(r.base_rent)}</strong></td>
          <td>${r.tenant_name ? `<strong>${esc(r.tenant_name)}</strong><br /><small class="muted">${esc(r.tenant_phone || "")}</small>` : `<span class="muted">—</span>`}</td>
          <td>Điện: ${r.last_elec_index}<br />Nước: ${r.last_water_index}</td>
          <td>${statusBadge(r.status)}</td>
          <td>
            <div class="actions-cell">
              <button class="btn btn-secondary btn-sm" data-edit-room="${r.id}" type="button">Sửa</button>
              <button class="btn btn-danger btn-sm" data-del-room="${r.id}" type="button">Xóa</button>
            </div>
          </td>
        </tr>
      `
      )
      .join("");

    $("rooms-tbody").querySelectorAll("[data-edit-room]").forEach((b) => {
      b.addEventListener("click", () => openRoomModal(roomsCache.find((x) => x.id === Number(b.dataset.editRoom))));
    });
    $("rooms-tbody").querySelectorAll("[data-del-room]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!confirm("Xóa phòng này?")) return;
        await api(`/api/rooms/${b.dataset.delRoom}`, { method: "DELETE" });
        toast("Đã xóa phòng.");
        await refreshAll();
      });
    });
  }

  function openRoomModal(room = null) {
    openModal(
      room ? `Chỉnh sửa phòng ${room.room_code}` : "Thêm phòng trọ mới",
      `
      <form id="room-form">
        <div class="form-grid">
          <div class="field"><label>Mã phòng *</label><input name="room_code" value="${esc(room?.room_code || "")}" required placeholder="VD: P301" /></div>
          <div class="field"><label>Tầng / Khu *</label><input name="floor_name" value="${esc(room?.floor_name || "Tầng 1")}" required /></div>
          <div class="field"><label>Diện tích (m²)</label><input name="area_m2" type="number" step="0.5" value="${room?.area_m2 ?? 22}" /></div>
          <div class="field"><label>Giá thuê / tháng (đ) *</label><input name="base_rent" type="number" step="50000" value="${room?.base_rent ?? 3200000}" required /></div>
          <div class="field"><label>Chỉ số điện hiện tại</label><input name="last_elec_index" type="number" value="${room?.last_elec_index ?? 0}" /></div>
          <div class="field"><label>Chỉ số nước hiện tại</label><input name="last_water_index" type="number" value="${room?.last_water_index ?? 0}" /></div>
          <div class="field">
            <label>Trạng thái</label>
            <select name="status">
              <option value="vacant" ${room?.status === "vacant" ? "selected" : ""}>Phòng trống</option>
              <option value="occupied" ${room?.status === "occupied" ? "selected" : ""}>Đang thuê</option>
              <option value="maintenance" ${room?.status === "maintenance" ? "selected" : ""}>Đang bảo trì</option>
            </select>
          </div>
          <div class="field"><label>Tiện ích</label><input name="amenities" value="${esc(room?.amenities || "Máy lạnh, Gác lửng, Wifi")}" /></div>
        </div>
        <button class="btn btn-primary btn-full" type="submit">${room ? "Cập nhật phòng" : "Tạo phòng mới"}</button>
      </form>
      `
    );
    $("room-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target).entries());
      try {
        if (room) await api(`/api/rooms/${room.id}`, { method: "PUT", body: JSON.stringify(body) });
        else await api("/api/rooms", { method: "POST", body: JSON.stringify(body) });
        closeModal();
        toast(room ? "Đã cập nhật phòng." : "Đã thêm phòng mới.");
        await refreshAll();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  // ==================== TENANTS ====================
  async function loadTenants() {
    tenantsCache = await api("/api/tenants");
    $("tenants-tbody").innerHTML = tenantsCache
      .map(
        (t) => `
        <tr>
          <td><strong>${esc(t.room_code || "Chưa gán")}</strong></td>
          <td><strong>${esc(t.full_name)}</strong><br /><small class="muted">${esc(t.phone)}</small></td>
          <td>${esc(t.cccd || "—")}</td>
          <td>${t.num_people} người / ${t.num_bikes} xe</td>
          <td>${fmt(t.deposit_amount)}</td>
          <td><small>${esc(t.start_date)} → ${esc(t.end_date || "KTH")}</small></td>
          <td>${t.is_active ? `<span class="badge b-green">Đang ở</span>` : `<span class="badge b-slate">Đã trả phòng</span>`}</td>
          <td>
            <div class="actions-cell">
              <button class="btn btn-soft btn-sm" data-contract-tenant="${t.id}" type="button">In HĐ</button>
              <button class="btn btn-secondary btn-sm" data-edit-tenant="${t.id}" type="button">Sửa</button>
              <button class="btn btn-danger btn-sm" data-del-tenant="${t.id}" type="button">Xóa</button>
            </div>
          </td>
        </tr>
      `
      )
      .join("");

    $("tenants-tbody").querySelectorAll("[data-contract-tenant]").forEach((b) => {
      b.addEventListener("click", () => openContractModal(tenantsCache.find((x) => x.id === Number(b.dataset.contractTenant))));
    });
    $("tenants-tbody").querySelectorAll("[data-edit-tenant]").forEach((b) => {
      b.addEventListener("click", () => openTenantModal(tenantsCache.find((x) => x.id === Number(b.dataset.editTenant))));
    });
    $("tenants-tbody").querySelectorAll("[data-del-tenant]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!confirm("Xóa hồ sơ khách thuê này?")) return;
        await api(`/api/tenants/${b.dataset.delTenant}`, { method: "DELETE" });
        toast("Đã xóa khách thuê.");
        await refreshAll();
      });
    });
  }

  function openTenantModal(t = null) {
    const roomOpts = roomsCache
      .map((r) => `<option value="${r.id}" ${t?.room_id === r.id ? "selected" : ""}>${esc(r.room_code)} (${fmt(r.base_rent)})</option>`)
      .join("");
    openModal(
      t ? `Cập nhật khách thuê: ${t.full_name}` : "Thêm khách thuê & lập hợp đồng",
      `
      <form id="tenant-form">
        <div class="form-grid">
          <div class="field"><label>Họ tên khách *</label><input name="full_name" value="${esc(t?.full_name || "")}" required /></div>
          <div class="field"><label>Số điện thoại *</label><input name="phone" value="${esc(t?.phone || "")}" required /></div>
          <div class="field"><label>Chọn phòng thuê</label><select name="room_id"><option value="">-- Chưa chọn --</option>${roomOpts}</select></div>
          <div class="field"><label>Số CCCD</label><input name="cccd" value="${esc(t?.cccd || "")}" /></div>
          <div class="field"><label>Số người ở</label><input name="num_people" type="number" min="1" value="${t?.num_people ?? 1}" /></div>
          <div class="field"><label>Số xe máy</label><input name="num_bikes" type="number" min="0" value="${t?.num_bikes ?? 1}" /></div>
          <div class="field"><label>Tiền cọc (đ)</label><input name="deposit_amount" type="number" step="100000" value="${t?.deposit_amount ?? 3000000}" /></div>
          <div class="field"><label>Ngày bắt đầu</label><input name="start_date" type="date" value="${t?.start_date || new Date().toISOString().slice(0, 10)}" /></div>
          <div class="field"><label>Ngày hết hạn</label><input name="end_date" type="date" value="${t?.end_date || ""}" /></div>
          <div class="field">
            <label>Trạng thái</label>
            <select name="is_active">
              <option value="1" ${t?.is_active !== 0 ? "selected" : ""}>Đang thuê</option>
              <option value="0" ${t?.is_active === 0 ? "selected" : ""}>Đã trả phòng</option>
            </select>
          </div>
          <div class="field span-2"><label>Ghi chú</label><input name="note" value="${esc(t?.note || "")}" /></div>
        </div>
        <button class="btn btn-primary btn-full" type="submit">${t ? "Lưu cập nhật" : "Tạo hợp đồng thuê"}</button>
      </form>
      `
    );
    $("tenant-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target).entries());
      body.is_active = Number(body.is_active);
      try {
        if (t) await api(`/api/tenants/${t.id}`, { method: "PUT", body: JSON.stringify(body) });
        else await api("/api/tenants", { method: "POST", body: JSON.stringify(body) });
        closeModal();
        toast("Đã lưu thông tin khách thuê.");
        await refreshAll();
      } catch (err) {
        toast(err.message);
      }
    });
  }

  function openContractModal(t) {
    if (!t) return;
    const s = settingsCache || {};
    const r = roomsCache.find((x) => x.id === t.room_id) || {};
    openModal(
      `Hợp đồng thuê phòng ${t.room_code || ""} — ${t.full_name}`,
      `
      <div style="border:1px solid #cbd5e1; border-radius:10px; padding:18px; background:#fff; font-size:0.86rem; line-height:1.55;">
        <div style="text-align:center; margin-bottom:12px;">
          <strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong><br/>
          <small>Độc lập - Tự do - Hạnh phúc</small><br/><br/>
          <strong style="font-size:1.05rem;">HỢP ĐỒNG THUÊ PHÒNG TRỌ</strong>
        </div>
        <p><strong>BÊN A (Bên cho thuê):</strong> ${esc(s.house_name || "Nhà Trọ Pro")} — Địa chỉ: ${esc(s.house_address || "")} — SĐT: ${esc(s.house_phone || "")}</p>
        <p><strong>BÊN B (Bên thuê):</strong> ${esc(t.full_name)} — CCCD: <strong>${esc(t.cccd || "................")}</strong> — SĐT: ${esc(t.phone)}</p>
        <p><strong>Điều 1 (Phòng &amp; Thời hạn):</strong> Thuê phòng <strong>${esc(t.room_code || "")}</strong> (${r.area_m2 || 22} m²), số người ở: ${t.num_people}, số xe: ${t.num_bikes}. Thời hạn từ <strong>${esc(t.start_date)}</strong> đến <strong>${esc(t.end_date || "không thời hạn")}</strong>.</p>
        <p><strong>Điều 2 (Giá thuê &amp; Tiền cọc):</strong> Giá thuê: <strong>${fmt(r.base_rent || t.base_rent || 0)}/tháng</strong>. Tiền đặt cọc đảm bảo hợp đồng: <strong>${fmt(t.deposit_amount)}</strong>. Điện: ${fmt(s.elec_rate || 3800)}/kWh; Nước: ${fmt(s.water_rate || 18000)}/m³; Wifi: ${fmt(s.wifi_fee || 100000)}/tháng; Rác: ${fmt(s.trash_fee || 30000)}/tháng.</p>
        <p><strong>Điều 3 (Thanh toán):</strong> Thanh toán từ ngày 01–05 hàng tháng qua VietQR (${esc(s.bank_id || "VCB")} - ${esc(s.bank_acc || "")} - ${esc(s.bank_owner || "")}). Hai bên cam kết giữ gìn an ninh trật tự và báo trước 30 ngày khi trả phòng.</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; text-align:center; margin-top:20px; padding-bottom:26px;">
          <div><strong>ĐẠI DIỆN BÊN A</strong><br/><small>(Ký, ghi rõ họ tên)</small></div>
          <div><strong>ĐẠI DIỆN BÊN B</strong><br/><small>(Ký, ghi rõ họ tên)</small></div>
        </div>
      </div>
      <div style="margin-top:12px; display:flex; gap:10px;">
        <button class="btn btn-primary" style="flex:1;" onclick="window.print()" type="button">In Hợp Đồng / Lưu PDF</button>
      </div>`
    );
  }

  // ==================== INVOICES & VIETQR ====================
  function invStatusBadge(st) {
    if (st === "paid") return `<span class="badge b-green">Đã thu đủ</span>`;
    if (st === "partial") return `<span class="badge b-amber">Thu 1 phần</span>`;
    return `<span class="badge b-red">Chưa thu</span>`;
  }

  async function loadInvoices() {
    const month = $("global-month").value;
    const status = $("inv-filter-status").value;
    const params = new URLSearchParams({ month });
    if (status) params.set("status", status);
    invoicesCache = await api(`/api/invoices?${params.toString()}`);

    $("invoices-tbody").innerHTML = invoicesCache
      .map(
        (inv) => `
        <tr>
          <td><strong>${esc(inv.invoice_code)}</strong><br /><small class="muted">Kỳ ${esc(inv.billing_month)}</small></td>
          <td><strong>${esc(inv.room_code)}</strong><br /><small class="muted">${esc(inv.tenant_name || "Khách thuê")}</small></td>
          <td>${fmt(inv.room_rent)}</td>
          <td>
            Điện: ${inv.elec_new - inv.elec_old} kWh (${fmt(inv.elec_amount)})<br />
            <small class="muted">Nước: ${inv.water_new - inv.water_old} m³ (${fmt(inv.water_amount)})</small>
          </td>
          <td>${fmt(inv.service_amount + inv.extra_amount)}</td>
          <td><strong>${fmt(inv.total_amount)}</strong><br /><small class="muted">Đã trả: ${fmt(inv.paid_amount)}</small></td>
          <td>${invStatusBadge(inv.status)}</td>
          <td>
            <div class="actions-cell">
              <button class="btn btn-soft btn-sm" data-qr-inv="${inv.id}" type="button">Phiếu VietQR</button>
              ${inv.status !== "paid" ? `<button class="btn btn-primary btn-sm" data-pay-inv="${inv.id}" type="button">Xác nhận thu</button>` : ""}
              <button class="btn btn-danger btn-sm" data-del-inv="${inv.id}" type="button">Xóa</button>
            </div>
          </td>
        </tr>
      `
      )
      .join("");

    $("invoices-tbody").querySelectorAll("[data-qr-inv]").forEach((b) => {
      b.addEventListener("click", () => {
        const inv = invoicesCache.find((x) => x.id === Number(b.dataset.qrInv));
        if (inv) showInvoiceQrModal(inv);
      });
    });
    $("invoices-tbody").querySelectorAll("[data-pay-inv]").forEach((b) => {
      b.addEventListener("click", async () => {
        const inv = invoicesCache.find((x) => x.id === Number(b.dataset.payInv));
        if (!inv) return;
        await api(`/api/invoices/${inv.id}/pay`, { method: "PATCH", body: JSON.stringify({ paid_amount: inv.total_amount }) });
        toast(`Đã xác nhận thanh toán đủ phòng ${inv.room_code}.`);
        await refreshAll();
      });
    });
    $("invoices-tbody").querySelectorAll("[data-del-inv]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!confirm("Xóa hóa đơn này?")) return;
        await api(`/api/invoices/${b.dataset.delInv}`, { method: "DELETE" });
        toast("Đã xóa hóa đơn.");
        await refreshAll();
      });
    });
  }

  function openCreateInvoiceModal() {
    const occupied = roomsCache.filter((r) => r.status === "occupied");
    const opts = (occupied.length ? occupied : roomsCache)
      .map((r) => `<option value="${r.id}">${esc(r.room_code)} — ${esc(r.tenant_name || "Trống")} (Điện cũ: ${r.last_elec_index}, Nước cũ: ${r.last_water_index})</option>`)
      .join("");
    openModal(
      "Chốt điện nước & Tạo hóa đơn tháng",
      `
      <form id="inv-form">
        <div class="form-grid">
          <div class="field span-2"><label>Chọn phòng *</label><select id="inv-room-select" name="room_id" required>${opts}</select></div>
          <div class="field"><label>Kỳ thanh toán (YYYY-MM)</label><input name="billing_month" value="${esc($("global-month").value)}" required /></div>
          <div class="field"><label>Phụ thu / Giảm trừ (đ)</label><input name="extra_amount" type="number" step="10000" value="0" /></div>
          <div class="field"><label>Số điện cũ</label><input id="inv-e-old" name="elec_old" type="number" min="0" required /></div>
          <div class="field"><label>Số điện mới *</label><input id="inv-e-new" name="elec_new" type="number" min="0" required /></div>
          <div class="field"><label>Số nước cũ</label><input id="inv-w-old" name="water_old" type="number" min="0" required /></div>
          <div class="field"><label>Số nước mới *</label><input id="inv-w-new" name="water_new" type="number" min="0" required /></div>
          <div class="field span-2"><label>Ghi chú hóa đơn</label><input name="note" placeholder="VD: Đã trừ 100k sửa vòi sen..." /></div>
        </div>
        <button class="btn btn-primary btn-full" type="submit">Tạo hóa đơn &amp; sinh mã VietQR</button>
      </form>
      `
    );

    function syncRoomIndexes() {
      const r = roomsCache.find((x) => x.id === Number($("inv-room-select").value));
      if (!r) return;
      $("inv-e-old").value = r.last_elec_index;
      $("inv-e-new").value = r.last_elec_index + 80;
      $("inv-w-old").value = r.last_water_index;
      $("inv-w-new").value = r.last_water_index + 6;
    }
    $("inv-room-select").addEventListener("change", syncRoomIndexes);
    syncRoomIndexes();

    $("inv-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(e.target).entries());
      try {
        const created = await api("/api/invoices", { method: "POST", body: JSON.stringify(body) });
        closeModal();
        toast(`Đã lập hóa đơn ${created.invoice_code}.`);
        await refreshAll();
        showInvoiceQrModal(created);
      } catch (err) {
        toast(err.message);
      }
    });
  }

  function showInvoiceQrModal(inv) {
    const remain = Math.max(0, inv.total_amount - inv.paid_amount);
    const amountForQr = remain > 0 ? remain : inv.total_amount;
    const memo = `${inv.room_code} ${inv.billing_month}`;
    const bankId = settingsCache.bank_id || "VCB";
    const bankAcc = settingsCache.bank_acc || "1234567890";
    const bankOwner = settingsCache.bank_owner || "NGUYEN VAN A";
    const qrUrl = `https://img.vietqr.io/image/${bankId}-${encodeURIComponent(bankAcc)}-compact.png?amount=${amountForQr}&addInfo=${encodeURIComponent(memo)}&accountName=${encodeURIComponent(bankOwner)}`;

    openModal(
      `Phiếu thu phòng ${inv.room_code} — Kỳ ${inv.billing_month}`,
      `
      <div class="qr-slip">
        <div class="qr-slip-head">
          <strong>${esc(settingsCache.house_name || "Nhà Trọ Pro")}</strong>
          <div style="font-size:0.82rem; opacity:0.9;">Mã HĐ: ${esc(inv.invoice_code)} • Khách: ${esc(inv.tenant_name || "-")}</div>
        </div>
        <div class="qr-slip-body">
          <div class="qr-row"><span>Tiền thuê phòng</span><strong>${fmt(inv.room_rent)}</strong></div>
          <div class="qr-row"><span>Tiền điện (${inv.elec_new - inv.elec_old} kWh × ${fmt(inv.elec_rate)})</span><strong>${fmt(inv.elec_amount)}</strong></div>
          <div class="qr-row"><span>Tiền nước (${inv.water_new - inv.water_old} m³ × ${fmt(inv.water_rate)})</span><strong>${fmt(inv.water_amount)}</strong></div>
          <div class="qr-row"><span>Dịch vụ (Wifi, Rác, Xe)</span><strong>${fmt(inv.service_amount)}</strong></div>
          ${inv.extra_amount ? `<div class="qr-row"><span>Phụ thu / Giảm trừ</span><strong>${fmt(inv.extra_amount)}</strong></div>` : ""}
          <div class="qr-total"><span>TỔNG CẦN THANH TOÁN</span><span>${fmt(amountForQr)}</span></div>
          <div class="qr-panel">
            <img src="${qrUrl}" alt="Mã VietQR thanh toán phòng ${esc(inv.room_code)}" />
            <div style="font-size:0.83rem; color:#334155;">
              <div><strong>Quét mã VietQR để chuyển khoản</strong></div>
              <div style="margin-top:4px;">Ngân hàng: <b>${esc(bankId)}</b></div>
              <div>STK: <b>${esc(bankAcc)}</b></div>
              <div>Chủ TK: <b>${esc(bankOwner)}</b></div>
              <div>Nội dung: <b>${esc(memo)}</b></div>
            </div>
          </div>
        </div>
      </div>
      <div style="display:flex; gap:10px;">
        <button id="print-slip-btn" class="btn btn-primary" style="flex:1;" type="button">In phiếu / Lưu PDF</button>
        <button id="copy-slip-btn" class="btn btn-secondary" style="flex:1;" type="button">Copy tin nhắn gửi Zalo</button>
      </div>
      `
    );

    $("print-slip-btn").addEventListener("click", () => window.print());
    $("copy-slip-btn").addEventListener("click", async () => {
      const txt = [
        `${settingsCache.house_name || "NHÀ TRỌ"} — PHIẾU TIỀN PHÒNG ${inv.room_code} (${inv.billing_month})`,
        `Khách thuê: ${inv.tenant_name || "-"}`,
        `• Tiền phòng: ${fmt(inv.room_rent)}`,
        `• Tiền điện (${inv.elec_old}->${inv.elec_new} = ${inv.elec_new - inv.elec_old} kWh): ${fmt(inv.elec_amount)}`,
        `• Tiền nước (${inv.water_old}->${inv.water_new} = ${inv.water_new - inv.water_old} m³): ${fmt(inv.water_amount)}`,
        `• Dịch vụ: ${fmt(inv.service_amount)}`,
        `=> TỔNG CỘNG: ${fmt(amountForQr)}`,
        `CK: ${bankId} - ${bankAcc} - ${bankOwner} | ND: ${memo}`
      ].join("\n");
      try {
        await navigator.clipboard.writeText(txt);
        toast("Đã copy nội dung phiếu thu — sẵn sàng dán vào Zalo!");
      } catch {
        toast("Không thể copy tự động.");
      }
    });
  }

  // ==================== EXPENSES, PORTAL & CSV (v2.0) ====================
  async function loadExpenses() {
    const month = $("global-month").value;
    const rows = await api(`/api/expenses?month=${encodeURIComponent(month)}`);
    const expTot = rows.reduce((s, x) => s + Number(x.amount || 0), 0);
    const revPaid = invoicesCache.filter((i) => i.billing_month === month).reduce((s, x) => s + Number(x.paid_amount || 0), 0);
    if ($("exp-rev")) $("exp-rev").textContent = fmt(revPaid);
    if ($("exp-tot")) $("exp-tot").textContent = fmt(expTot);
    if ($("exp-net")) $("exp-net").textContent = fmt(revPaid - expTot);
    if ($("expenses-tbody")) {
      $("expenses-tbody").innerHTML = rows.length
        ? rows.map((x) => `<tr><td>${esc(x.expense_month)}</td><td><span class="badge b-amber">${esc(x.category)}</span></td><td><strong>${esc(x.title)}</strong></td><td><strong>${fmt(x.amount)}</strong></td><td><small class="muted">${esc(x.note)}</small></td><td><button class="btn btn-danger btn-sm" data-del-exp="${x.id}" type="button">Xóa</button></td></tr>`).join("")
        : `<tr><td colspan="6" class="muted" style="text-align:center;">Chưa có khoản chi nào trong kỳ ${esc(month)}.</td></tr>`;
      $("expenses-tbody").querySelectorAll("[data-del-exp]").forEach((b) =>
        b.addEventListener("click", async () => {
          await api(`/api/expenses/${b.dataset.delExp}`, { method: "DELETE" });
          toast("Đã xóa khoản chi.");
          loadExpenses();
        })
      );
    }
  }

  async function runPortalSearch(query, targetId) {
    const res = await api(`/api/portal/lookup?q=${encodeURIComponent(query)}`);
    const el = $(targetId);
    if (!el) return;
    if (!res.invoices || !res.invoices.length) {
      el.innerHTML = `<p class="muted">Không tìm thấy hóa đơn nào cho "${esc(query)}" (thử nhập P103 hoặc P203).</p>`;
      return;
    }
    const s = res.settings || settingsCache || {};
    el.innerHTML = res.invoices.slice(0, 4).map((inv) => {
      const remain = Math.max(0, inv.total_amount - inv.paid_amount);
      const amt = remain > 0 ? remain : inv.total_amount;
      const qr = `https://img.vietqr.io/image/${s.bank_id || "VCB"}-${encodeURIComponent(s.bank_acc || "1234567890")}-compact.png?amount=${amt}&addInfo=${encodeURIComponent(inv.room_code + " " + inv.billing_month)}&accountName=${encodeURIComponent(s.bank_owner || "NGUYEN VAN A")}`;
      return `<div style="border:1px solid #e2e8f0; border-radius:10px; padding:12px; margin-bottom:10px; display:flex; justify-content:space-between; gap:12px; align-items:center; flex-wrap:wrap; background:#f8fafc;">
        <div><strong>Phòng ${esc(inv.room_code)} — Kỳ ${esc(inv.billing_month)}</strong> (${invStatusBadge(inv.status)})<br/><small class="muted">Khách: ${esc(inv.tenant_name || "-")} • Điện ${inv.elec_new - inv.elec_old} kWh • Nước ${inv.water_new - inv.water_old} m³</small><br/><strong>Tổng: ${fmt(inv.total_amount)}</strong> (Còn nợ: <b style="color:#dc2626;">${fmt(remain)}</b>)</div>
        <img src="${qr}" alt="VietQR" style="width:110px; border-radius:8px; border:1px solid #cbd5e1;" />
      </div>`;
    }).join("");
  }

  // ==================== SETTINGS ====================
  async function loadSettings() {
    settingsCache = await api("/api/settings");
    $("sidebar-house").textContent = settingsCache.house_name || "Nhà Trọ Pro";
    const form = $("settings-form");
    Object.entries(settingsCache).forEach(([k, v]) => {
      if (form.elements[k]) form.elements[k].value = v;
    });
  }

  async function refreshAll() {
    await loadSettings();
    await loadRooms();
    await loadTenants();
    await loadInvoices();
    await loadExpenses();
    await loadDashboard();
  }

  function switchTab(tab) {
    const titles = {
      dashboard: ["Tổng quan hệ thống", "Theo dõi tình trạng phòng, công nợ và doanh thu hàng tháng"],
      rooms: ["Quản lý Phòng trọ", "Danh sách phòng, giá thuê và chỉ số điện nước gần nhất"],
      tenants: ["Khách thuê & Hợp đồng", "Quản lý hợp đồng thuê, in hợp đồng PDF và tiền cọc"],
      invoices: ["Hóa đơn & Mã VietQR", "Chốt điện nước, xuất phiếu thu Zalo, CSV & xác nhận thanh toán"],
      expenses: ["Chi phí & Lợi nhuận ròng", "Ghi nhận chi phí vận hành và theo dõi lợi nhuận ròng thực tế"],
      portal: ["Cổng Khách Thuê Tra Cứu", "Khách nhập Mã phòng hoặc SĐT để xem hóa đơn & quét VietQR"],
      settings: ["Cài đặt & Bảng giá", "Cấu hình đơn giá dịch vụ và tài khoản nhận tiền VietQR"],
      guide: ["Hướng dẫn sử dụng v2.0", "Quy trình vận hành, OAuth Google/FB & cấu hình SQL Server"]
    };
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.toggle("active", n.dataset.tab === tab));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tab}`));
    $("page-title").textContent = titles[tab][0];
    $("page-subtitle").textContent = titles[tab][1];
    if (tab === "expenses") loadExpenses();
  }

  // Event bindings
  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("login-error").style.display = "none";
    try {
      const res = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: $("login-user").value, password: $("login-pass").value })
      });
      token = res.token;
      currentUser = res.user;
      localStorage.setItem(TOKEN_KEY, token);
      $("sidebar-user").textContent = `${currentUser.full_name} (${currentUser.role})`;
      $("login-view").style.display = "none";
      $("app-view").style.display = "grid";
      await refreshAll();
    } catch (err) {
      $("login-error").textContent = err.message;
      $("login-error").style.display = "block";
    }
  });

  $("logout-btn").addEventListener("click", logout);
  $("modal-close").addEventListener("click", closeModal);
  $("modal-backdrop").addEventListener("click", (e) => {
    if (e.target === $("modal-backdrop")) closeModal();
  });

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  $("global-month").addEventListener("change", () => {
    loadInvoices().then(loadExpenses);
    loadDashboard();
  });
  $("room-search").addEventListener("input", loadRooms);
  $("room-filter-status").addEventListener("change", loadRooms);
  $("inv-filter-status").addEventListener("change", loadInvoices);
  $("add-room-btn").addEventListener("click", () => openRoomModal(null));
  $("add-tenant-btn").addEventListener("click", () => openTenantModal(null));
  $("new-invoice-btn").addEventListener("click", openCreateInvoiceModal);
  $("quick-invoice-btn").addEventListener("click", openCreateInvoiceModal);
  $("goto-invoices-btn").addEventListener("click", () => switchTab("invoices"));

  // v2.0 Auth Tabs, OAuth Google/FB, Forgot OTP, Expenses, Portal & CSV
  $("nt-auth-tabs")?.querySelectorAll("[data-ntauth]").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".ntauth-pane").forEach((p) => (p.style.display = p.id === `ntauth-${b.dataset.ntauth}` ? "block" : "none"));
    })
  );
  async function doNtOAuth(provider) {
    const email = provider === "google" ? "chutro.google@gmail.com" : "chutro.fb@facebook.com";
    const fullName = provider === "google" ? "Nguyễn Chủ Trọ (Google)" : "Trần Chủ Trọ (Facebook)";
    const res = await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider, email, full_name: fullName }) });
    token = res.token; currentUser = res.user; localStorage.setItem(TOKEN_KEY, token);
    $("sidebar-user").textContent = `${currentUser.full_name} (${provider.toUpperCase()})`;
    $("login-view").style.display = "none"; $("app-view").style.display = "grid";
    toast(`Đăng nhập ${provider.toUpperCase()} thành công!`);
    await refreshAll();
  }
  $("nt-oauth-g")?.addEventListener("click", () => doNtOAuth("google"));
  $("nt-oauth-fb")?.addEventListener("click", () => doNtOAuth("facebook"));
  $("nt-reg-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await api("/api/auth/register", { method: "POST", body: JSON.stringify({ full_name: $("ntr-name").value, email: $("ntr-email").value, password: $("ntr-pass").value }) });
      token = res.token; currentUser = res.user; localStorage.setItem(TOKEN_KEY, token);
      $("sidebar-user").textContent = currentUser.full_name;
      $("login-view").style.display = "none"; $("app-view").style.display = "grid";
      toast("Đăng ký tài khoản chủ trọ thành công!");
      await refreshAll();
    } catch (err) { toast(err.message); }
  });
  $("nt-fg-req")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: $("ntf-email").value }) });
      $("ntf-step2").style.display = "block";
      $("ntf-otp-box").innerHTML = `Mã OTP Demo: <strong>${esc(r.demo_otp)}</strong>`;
      $("ntf-otp").value = r.demo_otp;
    } catch (err) { toast(err.message); }
  });
  $("nt-fg-reset")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ email: $("ntf-email").value, otp: $("ntf-otp").value, new_password: $("ntf-newpw").value }) });
      toast("Đặt lại mật khẩu thành công!");
      $("ntf-step2").style.display = "none";
      $("nt-auth-tabs").querySelector('[data-ntauth="login"]').click();
    } catch (err) { toast(err.message); }
  });
  $("login-portal-form")?.addEventListener("submit", (e) => { e.preventDefault(); runPortalSearch($("lp-q").value, "lp-res"); });
  $("portal-form")?.addEventListener("submit", (e) => { e.preventDefault(); runPortalSearch($("portal-q").value, "portal-res"); });
  $("expense-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/expenses", { method: "POST", body: JSON.stringify({ expense_month: $("global-month").value, category: $("ex-cat").value, title: $("ex-title").value, amount: Number($("ex-amt").value), note: $("ex-note").value }) });
    $("expense-form").reset(); toast("Đã lưu khoản chi vận hành!"); loadExpenses();
  });
  $("export-inv-csv")?.addEventListener("click", () => {
    const rows = [["MaHD", "Ky", "Phong", "KhachThue", "TienPhong", "TienDien", "TienNuoc", "DichVu", "TongCong", "DaThu", "TrangThai"]];
    invoicesCache.forEach((i) => rows.push([i.invoice_code, i.billing_month, i.room_code, i.tenant_name, i.room_rent, i.elec_amount, i.water_amount, i.service_amount, i.total_amount, i.paid_amount, i.status]));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
    a.download = `CongNo_NhaTro_${$("global-month").value}.csv`;
    a.click();
    toast("Đã xuất file CSV Công nợ (mở trực tiếp bằng Excel)!");
  });

  $("settings-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target).entries());
    await api("/api/settings", { method: "PUT", body: JSON.stringify(body) });
    toast("Đã lưu cài đặt hệ thống.");
    await refreshAll();
  });

  // Auto-restore session if token exists
  (async function boot() {
    if (!token) return;
    try {
      const me = await api("/api/auth/me");
      currentUser = me.user;
      $("sidebar-user").textContent = `${currentUser.full_name} (${currentUser.role})`;
      $("login-view").style.display = "none";
      $("app-view").style.display = "grid";
      await refreshAll();
    } catch {
      logout();
    }
  })();
})();
