(function () {
  const TOK_KEY = "vk_sport_v2_tok";
  let token = localStorage.getItem(TOK_KEY) || "";
  let currentUser = null;
  let schedule = null;
  let selectedSlots = []; // [{ court_id, slot_hour, court_name, unit_price }]
  let addonQtys = {};
  let adminData = null;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const vnd = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";
  const ST_MAP = { pending: "Chờ cọc", deposited: "Đã cọc 50%", paid: "Đã thu đủ", cancelled: "Đã hủy" };

  function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); }
  async function api(url, options = {}) {
    if (window.VIETKIT_SPORT_V2_DEMO_API) return window.VIETKIT_SPORT_V2_DEMO_API(url, options, token);
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function showView(v) {
    document.querySelectorAll(".view").forEach((el) => el.classList.toggle("active", el.id === `view-${v}`));
    document.querySelectorAll(".nav-btn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    if (v === "admin") checkAdmin();
    if (v === "lookup" && currentUser) loadMyBookings();
  }

  function syncUserBtn() {
    if (currentUser) {
      $("btn-open-auth").textContent = `${currentUser.full_name} (Thoát)`;
      if (!$("bk-name").value || $("bk-name").value === "Nguyễn Văn An") $("bk-name").value = currentUser.full_name;
      if (currentUser.phone) $("bk-phone").value = currentUser.phone;
    } else {
      $("btn-open-auth").textContent = "Đăng nhập / OAuth";
    }
  }

  async function loadSchedule() {
    const dt = $("play-date").value || new Date().toISOString().slice(0, 10);
    $("play-date").value = dt;
    schedule = await api(`/api/schedule?date=${encodeURIComponent(dt)}`);
    selectedSlots = [];
    renderMatrix();
    renderAddons();
    renderSummary();
  }

  function renderMatrix() {
    const sp = $("sport-filter").value;
    const courts = sp ? schedule.courts.filter((c) => c.sport_type === sp) : schedule.courts;
    const hours = [];
    for (let h = 6; h <= 21; h++) hours.push(h);
    const bookedSet = new Set(schedule.booked.map((b) => `${b.court_id}-${b.slot_hour}`));

    let html = `<thead><tr><th>Sân / Giá thường–vàng</th>${hours.map((h) => `<th>${h}h${h >= schedule.peak_start && h < schedule.peak_end ? "⭐" : ""}</th>`).join("")}</tr></thead><tbody>`;
    courts.forEach((c) => {
      html += `<tr><td class="court-col">${esc(c.name)}<br/><small class="muted">${(c.normal_price/1000)}k / ${(c.peak_price/1000)}k</small></td>`;
      hours.forEach((h) => {
        const key = `${c.id}-${h}`;
        const isBk = bookedSet.has(key);
        const isPk = h >= schedule.peak_start && h < schedule.peak_end;
        const isSel = selectedSlots.some((s) => s.court_id === c.id && s.slot_hour === h);
        const pr = isPk ? c.peak_price : c.normal_price;
        html += `<td><button class="slot-btn ${isPk ? "peak" : ""} ${isBk ? "booked" : ""} ${isSel ? "selected" : ""}" data-cid="${c.id}" data-hr="${h}" data-pr="${pr}" data-cname="${esc(c.name)}" ${isBk ? "disabled" : ""} type="button">${isBk ? "Kín" : (pr/1000) + "k"}</button></td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody>`;
    $("matrix-tbl").innerHTML = html;

    $("matrix-tbl").querySelectorAll(".slot-btn:not(.booked)").forEach((b) =>
      b.addEventListener("click", () => {
        const cid = Number(b.dataset.cid), hr = Number(b.dataset.hr), pr = Number(b.dataset.pr), cname = b.dataset.cname;
        const idx = selectedSlots.findIndex((s) => s.court_id === cid && s.slot_hour === hr);
        if (idx >= 0) selectedSlots.splice(idx, 1); else selectedSlots.push({ court_id: cid, slot_hour: hr, unit_price: pr, court_name: cname });
        renderMatrix();
        renderSummary();
      })
    );
  }

  function renderAddons() {
    $("addons-list").innerHTML = schedule.addons
      .map((a) => `<div class="addon-row"><div><strong>${esc(a.name)}</strong><br/><small class="muted">${vnd(a.price)} / ${esc(a.unit)}</small></div><div style="display:flex; gap:5px; align-items:center;"><button class="btn btn-secondary btn-sm" data-adec="${a.id}" type="button">-</button><strong>${addonQtys[a.id] || 0}</strong><button class="btn btn-secondary btn-sm" data-ainc="${a.id}" type="button">+</button></div></div>`)
      .join("");
    $("addons-list").querySelectorAll("[data-adec]").forEach((b) => b.addEventListener("click", () => { const id = Number(b.dataset.adec); addonQtys[id] = Math.max(0, (addonQtys[id] || 0) - 1); renderAddons(); renderSummary(); }));
    $("addons-list").querySelectorAll("[data-ainc]").forEach((b) => b.addEventListener("click", () => { const id = Number(b.dataset.ainc); addonQtys[id] = (addonQtys[id] || 0) + 1; renderAddons(); renderSummary(); }));
  }

  function renderSummary() {
    if (!selectedSlots.length) $("sel-slots-box").innerHTML = "Chưa chọn khung giờ nào — bấm vào ô trống trên lịch.";
    else $("sel-slots-box").innerHTML = selectedSlots.map((s) => `<div>• <strong>${esc(s.court_name)}</strong> (${s.slot_hour}:00–${s.slot_hour + 1}:00) — ${vnd(s.unit_price)}</div>`).join("");

    const baseCourt = selectedSlots.reduce((s, x) => s + x.unit_price, 0);
    const isMonthly = $("bk-type").value === "monthly";
    const courtGross = baseCourt * (isMonthly ? 4 : 1);
    const disc = isMonthly ? Math.round(courtGross * 0.1) : 0;
    const addonSum = schedule.addons.reduce((s, a) => s + a.price * (addonQtys[a.id] || 0), 0);
    const total = Math.max(0, courtGross - disc + addonSum);
    const dep = Math.round(total * 0.5);
    $("bk-summary").innerHTML = `
      <div style="display:flex; justify-content:space-between;"><span>Tiền sân ${isMonthly ? "(4 buổi cố định)" : ""}:</span><strong>${vnd(courtGross)}</strong></div>
      ${disc > 0 ? `<div style="display:flex; justify-content:space-between; color:#047857;"><span>Ưu đãi gói tháng (-10%):</span><strong>- ${vnd(disc)}</strong></div>` : ""}
      <div style="display:flex; justify-content:space-between;"><span>Phụ kiện Pro Shop:</span><strong>${vnd(addonSum)}</strong></div>
      <div style="display:flex; justify-content:space-between; border-top:1px dashed #a7f3d0; margin-top:5px; padding-top:5px; font-size:0.95rem;"><span>Tổng cộng / <strong>Cọc VietQR 50%</strong>:</span><strong>${vnd(total)} / <span style="color:#047857;">${vnd(dep)}</span></strong></div>`;
  }

  $("booking-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!selectedSlots.length) return toast("Vui lòng chọn ít nhất 1 khung giờ sân!");
    try {
      const addons = Object.entries(addonQtys).filter(([, q]) => q > 0).map(([id, qty]) => ({ id: Number(id), qty }));
      const r = await api("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ play_date: $("play-date").value, booking_type: $("bk-type").value, slots: selectedSlots, addons, customer_name: $("bk-name").value, customer_phone: $("bk-phone").value, note: $("bk-note").value })
      });
      addonQtys = {};
      $("qr-modal-body").innerHTML = `
        <p style="margin-top:0;">Mã đặt sân: <strong style="color:#047857; font-size:1.1rem;">${esc(r.booking_code)}</strong><br/>Tổng tiền: <strong>${vnd(r.total_amount)}</strong> • Cần cọc giữ sân: <strong style="color:#dc2626;">${vnd(r.deposit_amount)}</strong></p>
        <img src="${r.qr_url}" alt="VietQR cọc sân" style="width:220px; border-radius:10px; border:1px solid #cbd5e1;" />
        <p class="muted">Quét mã VietQR trên bằng App Ngân hàng — Chủ sân duyệt cọc ngay lập tức!</p>`;
      $("qr-modal").classList.add("open");
      toast(`Đặt sân ${r.booking_code} thành công!`);
      await loadSchedule();
    } catch (err) { toast(err.message); }
  });

  // Lookup & My Bookings
  function renderBookingList(list) {
    if (!list.length) { $("lk-res").innerHTML = `<p class="muted">Không tìm thấy đơn đặt sân nào.</p>`; return; }
    $("lk-res").innerHTML = list
      .map((b) => `<div class="card" style="margin-bottom:10px; padding:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div><strong><code>${esc(b.booking_code)}</code></strong> • ${esc(b.customer_name)} (${esc(b.customer_phone)}) • Ngày: <strong>${esc(b.play_date)}</strong></div>
          <span class="badge b-${b.status}">${ST_MAP[b.status]}</span>
        </div>
        <div class="muted" style="margin:6px 0;">Khung giờ: ${(b.slots || []).map((s) => `${s.court_name} (${s.slot_hour}h)`).join(", ")} ${b.addons_text ? `• Phụ kiện: ${esc(b.addons_text)}` : ""}</div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>Tổng: <strong>${vnd(b.total_amount)}</strong> • Cọc 50%: <strong style="color:#047857;">${vnd(b.deposit_amount)}</strong></div>
          ${b.status === "pending" ? `<button class="btn btn-danger btn-sm" data-can-bk="${b.id}" type="button">Hủy &amp; Nhả lịch</button>` : ""}
        </div>
      </div>`)
      .join("");
    $("lk-res").querySelectorAll("[data-can-bk]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        if (!currentUser) return toast("Đăng nhập tài khoản để tự hủy sân (hoặc liên hệ chủ sân).");
        await api(`/api/bookings/${btn.dataset.canBk}/cancel`, { method: "PATCH" });
        toast("Đã hủy đơn và nhả khung giờ trống!");
        loadSchedule(); loadMyBookings();
      })
    );
  }
  async function loadMyBookings() {
    if (!currentUser) return;
    renderBookingList(await api("/api/my-bookings"));
  }
  $("lookup-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    renderBookingList(await api(`/api/bookings/lookup?q=${encodeURIComponent($("lk-q").value)}`));
  });

  // Auth + OAuth Google/FB + OTP
  $("btn-open-auth").addEventListener("click", () => {
    if (currentUser) { token = ""; currentUser = null; localStorage.removeItem(TOK_KEY); syncUserBtn(); toast("Đã đăng xuất."); return; }
    $("auth-modal").classList.add("open");
  });
  $("auth-tabs").querySelectorAll("[data-atab]").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".apane").forEach((p) => (p.style.display = p.id === `atab-${b.dataset.atab}` ? "block" : "none"));
    })
  );
  async function finishAuth(r) {
    token = r.token; currentUser = r.user; localStorage.setItem(TOK_KEY, token);
    syncUserBtn(); $("auth-modal").classList.remove("open");
    toast(`Chào mừng ${currentUser.full_name}!`);
    if (currentUser.role === "admin") showView("admin");
  }
  $("vs-login-form").addEventListener("submit", async (e) => { e.preventDefault(); try { finishAuth(await api("/api/auth/login", { method: "POST", body: JSON.stringify({ identifier: $("vl-id").value, password: $("vl-pw").value }) })); } catch (err) { toast(err.message); } });
  $("vs-reg-form").addEventListener("submit", async (e) => { e.preventDefault(); try { finishAuth(await api("/api/auth/register", { method: "POST", body: JSON.stringify({ full_name: $("vr-name").value, email: $("vr-email").value, phone: $("vr-phone").value, password: $("vr-pw").value }) })); } catch (err) { toast(err.message); } });
  $("vs-oa-g").addEventListener("click", async () => finishAuth(await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "google", email: "vy.pickleball@gmail.com", full_name: "Lê Thảo Vy (Google)" }) })));
  $("vs-oa-fb").addEventListener("click", async () => finishAuth(await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "facebook", email: "nam.sport@facebook.com", full_name: "Đỗ Nam (Facebook)" }) })));
  $("vs-fg-req").addEventListener("submit", async (e) => {
    e.preventDefault();
    try { const r = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: $("vf-email").value }) }); $("vf-step2").style.display = "block"; $("vf-otp-box").innerHTML = `Mã OTP Demo: <strong>${esc(r.demo_otp)}</strong>`; $("vf-otp").value = r.demo_otp; } catch (err) { toast(err.message); }
  });
  $("vs-fg-rst").addEventListener("submit", async (e) => {
    e.preventDefault();
    try { await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ email: $("vf-email").value, otp: $("vf-otp").value, new_password: $("vf-newpw").value }) }); toast("Đặt lại mật khẩu thành công!"); $("vf-step2").style.display = "none"; $("auth-tabs").querySelector('[data-atab="login"]').click(); } catch (err) { toast(err.message); }
  });

  // Admin + Occupancy Chart + CSV + Add Court
  async function checkAdmin() {
    if (currentUser && currentUser.role === "admin") {
      $("adm-login").style.display = "none"; $("adm-panel").style.display = "block";
      adminData = await api("/api/admin/overview");
      $("ak-rev").textContent = vnd(adminData.kpi.revenue);
      $("ak-pend").textContent = adminData.kpi.pending;
      $("ak-tot").textContent = adminData.kpi.total_bookings;
      $("ak-mon").textContent = adminData.kpi.monthly_packs;
      drawHourChart(adminData.hourlyChart);
      $("adm-bks").innerHTML = adminData.bookings
        .map((b) => `<tr>
          <td><strong><code>${esc(b.booking_code)}</code></strong></td>
          <td><strong>${esc(b.customer_name)}</strong><br/><small class="muted">${esc(b.customer_phone)}</small></td>
          <td>${esc(b.play_date)}<br/><small class="muted">${(b.slots || []).map((s) => `${s.court_code} (${s.slot_hour}h)`).join(", ")}</small></td>
          <td>${b.booking_type === "monthly" ? '<span class="badge b-deposited">Cố định tháng</span>' : "Vãng lai"}<br/><small class="muted">${esc(b.addons_text || "")}</small></td>
          <td class="num"><strong>${vnd(b.total_amount)}</strong><br/><small class="muted">Cọc: ${vnd(b.deposit_amount)}</small></td>
          <td><span class="badge b-${b.status}">${ST_MAP[b.status]}</span></td>
          <td><select data-bk-st="${b.id}" style="padding:4px 6px; font-size:0.76rem;">${Object.entries(ST_MAP).map(([k, l]) => `<option value="${k}" ${b.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></td>
        </tr>`).join("");
      $("adm-bks").querySelectorAll("[data-bk-st]").forEach((s) => s.addEventListener("change", async () => { await api(`/api/admin/bookings/${s.dataset.bkSt}/status`, { method: "PATCH", body: JSON.stringify({ status: s.value }) }); toast("Đã cập nhật trạng thái sân!"); checkAdmin(); loadSchedule(); }));
    } else { $("adm-login").style.display = "block"; $("adm-panel").style.display = "none"; }
  }

  function drawHourChart(pts) {
    const cvs = $("hour-chart"); if (!cvs) return;
    const ctx = cvs.getContext("2d"); const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);
    const maxV = Math.max(3, ...pts.map((p) => p.count));
    const bw = Math.floor((W - 40) / pts.length) - 6;
    pts.forEach((p, i) => {
      const x = 24 + i * (bw + 6);
      const h = (p.count / maxV) * (H - 54);
      const y = H - 28 - h;
      const isPk = Number(p.label.replace("h", "")) >= 17;
      ctx.fillStyle = isPk ? "#d97706" : "#047857";
      ctx.beginPath(); ctx.roundRect(x, y, bw, Math.max(4, h), [4, 4, 0, 0]); ctx.fill();
      ctx.fillStyle = "#334155"; ctx.font = "11px Be Vietnam Pro, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(p.label, x + bw / 2, H - 10);
      if (p.count > 0) ctx.fillText(String(p.count), x + bw / 2, y - 5);
    });
  }

  $("adm-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try { finishAuth(await api("/api/admin/login", { method: "POST", body: JSON.stringify({ username: $("al-user").value, password: $("al-pass").value }) })); } catch (err) { toast(err.message); }
  });
  $("adm-logout").addEventListener("click", () => { token = ""; currentUser = null; localStorage.removeItem(TOK_KEY); syncUserBtn(); checkAdmin(); });
  $("add-court-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/admin/courts", { method: "POST", body: JSON.stringify({ code: $("nc-code").value, name: $("nc-name").value, sport_type: $("nc-sport").value, normal_price: Number($("nc-norm").value), peak_price: Number($("nc-peak").value) }) });
    $("add-court-form").reset(); toast("Đã thêm sân mới!"); checkAdmin(); loadSchedule();
  });
  $("btn-exp-csv").addEventListener("click", () => {
    if (!adminData) return;
    const rows = [["MaDon", "Khach", "SDT", "NgayChoi", "Loai", "TongTien", "Coc50%", "TrangThai"]];
    adminData.bookings.forEach((b) => rows.push([b.booking_code, b.customer_name, b.customer_phone, b.play_date, b.booking_type, b.total_amount, b.deposit_amount, ST_MAP[b.status]]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" })); a.download = "VietSport_DoanhThu.csv"; a.click();
    toast("Đã xuất file CSV!");
  });

  document.querySelectorAll(".nav-btn[data-view]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => $(b.dataset.close).classList.remove("open")));
  $("play-date").addEventListener("change", loadSchedule);
  $("sport-filter").addEventListener("change", renderMatrix);
  $("bk-type").addEventListener("change", renderSummary);

  (async function boot() {
    if (token) { try { currentUser = (await api("/api/auth/me")).user; } catch { token = ""; localStorage.removeItem(TOK_KEY); } }
    syncUserBtn();
    await loadSchedule();
  })();
})();
