(function () {
  const ADMIN_TOKEN_KEY = "vk_sport_admin_token";
  let adminToken = localStorage.getItem(ADMIN_TOKEN_KEY) || "";
  let scheduleData = null;
  let selectedSlots = []; // [{ court_id, court_name, court_code, slot_hour, unit_price, isPeak }]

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
    if (window.VIETKIT_SPORT_DEMO_API) {
      return window.VIETKIT_SPORT_DEMO_API(url, options);
    }
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function statusBadge(st) {
    const labels = {
      pending: ["Chờ cọc", "st-pending"],
      confirmed: ["Đã cọc / Giữ sân", "st-confirmed"],
      completed: ["Hoàn thành", "st-completed"],
      cancelled: ["Đã hủy", "st-cancelled"]
    };
    const [text, cls] = labels[st] || [st, "st-pending"];
    return `<span class="badge ${cls}">${text}</span>`;
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  async function loadSchedule() {
    const date = $("play-date").value || todayStr();
    const sport = $("sport-filter").value;
    scheduleData = await api(`/api/schedule?date=${encodeURIComponent(date)}&sport=${encodeURIComponent(sport)}`);
    selectedSlots = [];

    const cfg = scheduleData.settings;
    $("club-name").textContent = cfg.club_name || "VietSport Arena";
    $("club-address").textContent = `${cfg.club_address || ""} • Hotline: ${cfg.club_phone || ""}`;
    $("peak-badge").textContent = `Giờ vàng: ${cfg.peak_start}:00 – ${cfg.peak_end}:00`;
    $("deposit-pct").textContent = cfg.deposit_percent || "50";

    renderMatrix();
    renderCart();
  }

  function renderMatrix() {
    const cfg = scheduleData.settings;
    const openH = Number(cfg.open_hour || 5);
    const closeH = Number(cfg.close_hour || 22);
    const peakS = Number(cfg.peak_start || 17);
    const peakE = Number(cfg.peak_end || 21);
    const hours = [];
    for (let h = openH; h < closeH; h++) hours.push(h);

    const bookedSet = new Set(scheduleData.bookedSlots.map((b) => `${b.court_id}-${b.slot_hour}`));
    const selSet = new Set(selectedSlots.map((s) => `${s.court_id}-${s.slot_hour}`));

    const thead = `<thead><tr><th>Sân / Khung giờ</th>${hours.map((h) => `<th>${String(h).padStart(2, "0")}:00</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${scheduleData.courts
      .map((c) => {
        const typeBadge = c.sport_type === "pickleball"
          ? `<span class="court-type ct-pb">Pickleball</span>`
          : `<span class="court-type ct-cl">Cầu lông</span>`;
        const cells = hours
          .map((h) => {
            const key = `${c.id}-${h}`;
            const isBooked = bookedSet.has(key);
            const isPeak = h >= peakS && h < peakE;
            const price = isPeak ? c.price_peak : c.price_normal;
            const isSel = selSet.has(key);
            if (isBooked) {
              return `<td><button class="slot-btn" disabled title="Đã có người đặt">Đã đặt</button></td>`;
            }
            return `<td><button class="slot-btn ${isPeak ? "peak" : ""} ${isSel ? "selected" : ""}" data-court="${c.id}" data-hour="${h}" type="button">${Math.round(price / 1000)}k</button></td>`;
          })
          .join("");
        return `<tr><td class="court-col">${typeBadge}<br /><strong>${esc(c.court_name)}</strong><br /><small class="muted">${Math.round(c.price_normal / 1000)}k / ${Math.round(c.price_peak / 1000)}k</small></td>${cells}</tr>`;
      })
      .join("")}</tbody>`;

    $("slot-matrix").innerHTML = thead + tbody;

    $("slot-matrix").querySelectorAll(".slot-btn:not(:disabled)").forEach((btn) => {
      btn.addEventListener("click", () => {
        const courtId = Number(btn.dataset.court);
        const hour = Number(btn.dataset.hour);
        const idx = selectedSlots.findIndex((s) => s.court_id === courtId && s.slot_hour === hour);
        if (idx >= 0) {
          selectedSlots.splice(idx, 1);
        } else {
          const c = scheduleData.courts.find((x) => x.id === courtId);
          const isPeak = hour >= peakS && hour < peakE;
          selectedSlots.push({
            court_id: courtId,
            court_name: c.court_name,
            court_code: c.court_code,
            slot_hour: hour,
            unit_price: isPeak ? c.price_peak : c.price_normal,
            isPeak
          });
        }
        renderMatrix();
        renderCart();
      });
    });
  }

  function renderCart() {
    const total = selectedSlots.reduce((s, x) => s + x.unit_price, 0);
    const pct = Number(scheduleData?.settings?.deposit_percent || 50) / 100;
    const deposit = Math.round(total * pct);

    $("cart-total").textContent = fmt(total);
    $("cart-deposit").textContent = fmt(deposit);
    $("submit-booking-btn").disabled = selectedSlots.length === 0;

    if (!selectedSlots.length) {
      $("cart-items").innerHTML = `<p class="muted">Chưa chọn khung giờ nào. Hãy bấm vào các ô trống trên bảng lịch bên trái.</p>`;
      return;
    }

    $("cart-items").innerHTML = selectedSlots
      .map(
        (s, i) => `
        <div class="cart-item">
          <div>
            <strong>${esc(s.court_name)}</strong><br />
            <small class="muted">${String(s.slot_hour).padStart(2, "0")}:00 – ${String(s.slot_hour + 1).padStart(2, "0")}:00 ${s.isPeak ? "(Giờ vàng)" : ""}</small>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <strong>${fmt(s.unit_price)}</strong>
            <button class="cart-rm" data-rm="${i}" type="button" aria-label="Bỏ chọn">×</button>
          </div>
        </div>
      `
      )
      .join("");

    $("cart-items").querySelectorAll("[data-rm]").forEach((b) => {
      b.addEventListener("click", () => {
        selectedSlots.splice(Number(b.dataset.rm), 1);
        renderMatrix();
        renderCart();
      });
    });
  }

  function showBookingQrModal(bk) {
    const cfg = scheduleData?.settings || {};
    const bankId = cfg.bank_id || "VCB";
    const bankAcc = cfg.bank_acc || "1234567890";
    const bankOwner = cfg.bank_owner || "NGUYEN VAN A";
    const payAmt = bk.deposit_amount > 0 ? bk.deposit_amount : bk.total_amount;
    const qrUrl = `https://img.vietqr.io/image/${bankId}-${encodeURIComponent(bankAcc)}-compact2.png?amount=${payAmt}&addInfo=${encodeURIComponent(bk.booking_code)}&accountName=${encodeURIComponent(bankOwner)}`;
    const slotList = (bk.slots || [])
      .map((s) => `<li><strong>${esc(s.court_name)}</strong>: ${String(s.slot_hour).padStart(2, "0")}:00 – ${String(s.slot_hour + 1).padStart(2, "0")}:00 (${fmt(s.unit_price)})</li>`)
      .join("");

    $("qr-modal-content").innerHTML = `
      <span class="badge st-confirmed">Đặt lịch thành công</span>
      <h2 style="margin:8px 0 4px;">Vé đặt sân: ${esc(bk.booking_code)}</h2>
      <p class="muted">Khách: <strong>${esc(bk.customer_name)}</strong> (${esc(bk.customer_phone)}) • Ngày: <strong>${esc(bk.play_date)}</strong></p>
      <ul style="padding-left:18px; font-size:0.88rem; margin:10px 0;">${slotList}</ul>
      <div style="display:flex; justify-content:space-between; background:#f0fdfa; border:1px solid #99f6e4; border-radius:10px; padding:10px 12px; font-weight:700; color:#0f766e;">
        <span>Cọc giữ sân ngay (${fmt(payAmt)} / Tổng ${fmt(bk.total_amount)})</span>
      </div>
      <div class="qr-ticket">
        <img src="${qrUrl}" alt="Mã VietQR đặt cọc sân" />
        <div style="font-size:0.84rem;">
          <div><strong>Quét VietQR để giữ sân ngay</strong></div>
          <div style="margin-top:4px;">Ngân hàng: <b>${esc(bankId)}</b></div>
          <div>STK: <b>${esc(bankAcc)}</b></div>
          <div>Chủ TK: <b>${esc(bankOwner)}</b></div>
          <div>Nội dung CK: <b>${esc(bk.booking_code)}</b></div>
        </div>
      </div>
      <p class="muted">Lưu lại mã đơn <strong>${esc(bk.booking_code)}</strong> để tra cứu hoặc xuất trình khi tới sân.</p>
    `;
    $("qr-modal").classList.add("open");
  }

  $("booking-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!selectedSlots.length) return;
    try {
      const created = await api("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          customer_name: $("cust-name").value,
          customer_phone: $("cust-phone").value,
          play_date: $("play-date").value,
          note: $("cust-note").value,
          slots: selectedSlots.map((s) => ({ court_id: s.court_id, slot_hour: s.slot_hour }))
        })
      });
      toast("Đã tạo đơn đặt sân " + created.booking_code);
      $("booking-form").reset();
      await loadSchedule();
      showBookingQrModal(created);
    } catch (err) {
      toast(err.message);
    }
  });

  $("lookup-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = $("lookup-q").value.trim();
    const list = await api(`/api/bookings/lookup?q=${encodeURIComponent(q)}`);
    if (!list.length) {
      $("lookup-results").innerHTML = `<p class="muted">Không tìm thấy đơn đặt sân nào khớp với "${esc(q)}".</p>`;
      return;
    }
    $("lookup-results").innerHTML = list
      .map((bk) => {
        const slotsTxt = (bk.slots || []).map((s) => `${s.court_code} (${s.slot_hour}:00-${s.slot_hour + 1}:00)`).join(", ");
        return `
          <div class="cart-item" style="margin-bottom:10px; align-items:flex-start;">
            <div>
              <strong>${esc(bk.booking_code)}</strong> ${statusBadge(bk.status)}<br />
              <small class="muted">Ngày ${esc(bk.play_date)} • ${esc(slotsTxt)}</small><br />
              <small>Tổng: <b>${fmt(bk.total_amount)}</b> | Đã thanh toán: <b>${fmt(bk.paid_amount)}</b></small>
            </div>
            <button class="btn btn-secondary btn-sm" data-view-qr="${bk.id}" type="button">Xem VietQR</button>
          </div>
        `;
      })
      .join("");
    $("lookup-results").querySelectorAll("[data-view-qr]").forEach((b) => {
      b.addEventListener("click", () => {
        const bk = list.find((x) => x.id === Number(b.dataset.viewQr));
        if (bk) showBookingQrModal(bk);
      });
    });
  });

  // Admin logic
  async function loadAdmin() {
    try {
      const data = await api("/api/admin/overview");
      $("admin-login-box").style.display = "none";
      $("admin-panel").style.display = "block";
      $("adm-kpi-total").textContent = data.stats.total_bookings || 0;
      $("adm-kpi-pending").textContent = data.stats.pending_count || 0;
      $("adm-kpi-rev").textContent = fmt(data.stats.total_revenue || 0);
      $("adm-kpi-paid").textContent = fmt(data.stats.collected_revenue || 0);

      $("adm-bookings-tbody").innerHTML = data.bookings
        .map((bk) => {
          const slotsTxt = (bk.slots || []).map((s) => `${s.court_code}: ${s.slot_hour}h-${s.slot_hour + 1}h`).join("<br/>");
          return `
            <tr>
              <td><strong>${esc(bk.booking_code)}</strong><br /><small class="muted">${esc(bk.play_date)}</small></td>
              <td><strong>${esc(bk.customer_name)}</strong><br /><small class="muted">${esc(bk.customer_phone)}</small></td>
              <td>${slotsTxt}</td>
              <td><strong>${fmt(bk.total_amount)}</strong><br /><small class="muted">Đã thu: ${fmt(bk.paid_amount)}</small></td>
              <td>${statusBadge(bk.status)}</td>
              <td style="white-space:nowrap;">
                ${bk.status === "pending" ? `<button class="btn btn-primary btn-sm" data-st="${bk.id}:confirmed" type="button">Duyệt cọc</button> ` : ""}
                ${bk.status !== "completed" && bk.status !== "cancelled" ? `<button class="btn btn-secondary btn-sm" data-st="${bk.id}:completed" type="button">Thu đủ</button> ` : ""}
                ${bk.status !== "cancelled" ? `<button class="btn btn-danger btn-sm" data-st="${bk.id}:cancelled" type="button">Hủy sân</button>` : ""}
              </td>
            </tr>
          `;
        })
        .join("");

      $("adm-bookings-tbody").querySelectorAll("[data-st]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const [id, st] = btn.dataset.st.split(":");
          await api(`/api/admin/bookings/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: st }) });
          toast("Đã cập nhật trạng thái đơn.");
          await loadAdmin();
          await loadSchedule();
        });
      });
    } catch {
      adminToken = "";
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      $("admin-login-box").style.display = "block";
      $("admin-panel").style.display = "none";
    }
  }

  $("admin-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ username: $("adm-user").value, password: $("adm-pass").value })
      });
      adminToken = res.token;
      localStorage.setItem(ADMIN_TOKEN_KEY, adminToken);
      toast("Đăng nhập quản trị thành công.");
      await loadAdmin();
    } catch (err) {
      toast(err.message);
    }
  });

  $("adm-logout-btn").addEventListener("click", () => {
    adminToken = "";
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    $("admin-panel").style.display = "none";
    $("admin-login-box").style.display = "block";
  });
  $("adm-refresh-btn").addEventListener("click", loadAdmin);

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".view-panel").forEach((p) => p.classList.toggle("active", p.id === `view-${btn.dataset.view}`));
      if (btn.dataset.view === "admin" && adminToken) loadAdmin();
    });
  });

  $("qr-modal-close").addEventListener("click", () => $("qr-modal").classList.remove("open"));
  $("qr-modal").addEventListener("click", (e) => {
    if (e.target === $("qr-modal")) $("qr-modal").classList.remove("open");
  });

  $("play-date").value = todayStr();
  $("play-date").addEventListener("change", loadSchedule);
  $("sport-filter").addEventListener("change", loadSchedule);

  loadSchedule();
})();
