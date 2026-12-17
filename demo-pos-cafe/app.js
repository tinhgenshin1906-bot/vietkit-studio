(function () {
  const TOK_KEY = "vk_pos_v2_token";
  let token = localStorage.getItem(TOK_KEY) || (window.VIETKIT_POS_V2_DEMO_API ? "demo-pos-1" : "");
  let bs = null;
  let selectedTableId = 1;
  let activeArea = "";
  let activeCat = "";
  let currentOrder = null;
  let currentItems = [];
  let activeMember = null;
  let pickingProd = null;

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
    if (window.VIETKIT_POS_V2_DEMO_API) return window.VIETKIT_POS_V2_DEMO_API(url, options, token);
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function showShell(ok) {
    $("auth-screen").style.display = ok ? "none" : "block";
    $("pos-shell").style.display = ok ? "block" : "none";
    $("pos-nav").style.display = ok ? "flex" : "none";
  }

  function openModal(id) { $(id).classList.add("open"); }
  function closeModal(id) { $(id).classList.remove("open"); }

  // ==================== AUTH + OAUTH + OTP ====================
  $("auth-tabs").querySelectorAll("[data-atab]").forEach((b) =>
    b.addEventListener("click", () => {
      $("auth-tabs").querySelectorAll("[data-atab]").forEach((x) => x.classList.toggle("active", x === b));
      document.querySelectorAll(".apane").forEach((p) => (p.style.display = p.id === `atab-${b.dataset.atab}` ? "block" : "none"));
    })
  );

  $("pos-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ identifier: $("pl-user").value, password: $("pl-pass").value }) });
      token = r.token; localStorage.setItem(TOK_KEY, token);
      toast(`Xin chào ${r.user.full_name}!`);
      await bootstrap();
    } catch (err) { toast(err.message); }
  });

  $("pos-reg-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/register", { method: "POST", body: JSON.stringify({ full_name: $("pr-name").value, email: $("pr-email").value, role: $("pr-role").value, password: $("pr-pass").value }) });
      token = r.token; localStorage.setItem(TOK_KEY, token);
      toast("Đã tạo tài khoản & đăng nhập thành công!");
      await bootstrap();
    } catch (err) { toast(err.message); }
  });

  function openPosOAuth(provider) {
    $("poa-title").textContent = provider === "google" ? "Đăng nhập POS bằng Google" : "Đăng nhập POS bằng Facebook";
    const list = provider === "google"
      ? [{ name: "Trần Minh Barista", email: "minh.barista@gmail.com" }, { name: "Lê Thu Hương (Quản lý)", email: "huong.cafe@gmail.com" }]
      : [{ name: "Phạm Quốc Duy (Ca Chiều)", email: "duy.pos@facebook.com" }];
    $("poa-list").innerHTML = list
      .map((u) => `<button class="btn btn-outline btn-full" data-poa-e="${esc(u.email)}" data-poa-n="${esc(u.name)}" type="button" style="justify-content:flex-start; padding:11px;"><strong>${esc(u.name)}</strong> — <span class="muted">${esc(u.email)}</span></button>`)
      .join("");
    $("poa-list").querySelectorAll("[data-poa-e]").forEach((b) =>
      b.addEventListener("click", async () => {
        const r = await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider, email: b.dataset.poaE, full_name: b.dataset.poaN }) });
        token = r.token; localStorage.setItem(TOK_KEY, token);
        closeModal("pos-oauth-modal");
        toast(`Đăng nhập ${provider.toUpperCase()} thành công!`);
        await bootstrap();
      })
    );
    openModal("pos-oauth-modal");
  }
  $("pos-oauth-g").addEventListener("click", () => openPosOAuth("google"));
  $("pos-oauth-fb").addEventListener("click", () => openPosOAuth("facebook"));

  $("pos-fg-req").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: $("pf-email").value }) });
      $("pf-step2").style.display = "block";
      $("pf-otp-info").innerHTML = `Mã OTP Demo: <strong>${esc(r.demo_otp)}</strong>`;
      $("pf-otp").value = r.demo_otp;
    } catch (err) { toast(err.message); }
  });
  $("pos-fg-reset").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ email: $("pf-email").value, otp: $("pf-otp").value, new_password: $("pf-newpw").value }) });
      toast("Đặt lại mật khẩu thành công! Hãy đăng nhập.");
      $("pf-step2").style.display = "none";
      $("auth-tabs").querySelector('[data-atab="login"]').click();
    } catch (err) { toast(err.message); }
  });

  $("btn-switch-auth").addEventListener("click", () => { token = ""; localStorage.removeItem(TOK_KEY); showShell(false); });

  // ==================== BOOTSTRAP & POS RENDER ====================
  async function bootstrap() {
    try {
      bs = await api("/api/pos/bootstrap");
      showShell(true);
      $("staff-lbl").textContent = bs.user.full_name;
      const shBtn = $("btn-shift-modal");
      if (bs.activeShift) {
        shBtn.textContent = `● Ca #${bs.activeShift.id} đang mở`;
        shBtn.className = "shift-pill";
      } else {
        shBtn.textContent = "○ Chưa mở ca (Bấm mở)";
        shBtn.className = "shift-pill closed";
      }
      renderTables();
      renderMenu();
      renderReports();
      renderAdminMenu();
      await loadTableOrder(selectedTableId);
    } catch {
      token = ""; localStorage.removeItem(TOK_KEY); showShell(false);
    }
  }

  function renderTables() {
    const areas = [...new Set(bs.tables.map((t) => t.area))];
    $("open-tbl-cnt").textContent = bs.kpi.open_tables;
    $("area-chips").innerHTML =
      `<button class="chip ${activeArea === "" ? "active" : ""}" data-area="" type="button">Tất cả</button>` +
      areas.map((a) => `<button class="chip ${activeArea === a ? "active" : ""}" data-area="${esc(a)}" type="button">${esc(a)}</button>`).join("");
    $("area-chips").querySelectorAll("[data-area]").forEach((b) =>
      b.addEventListener("click", () => { activeArea = b.dataset.area; renderTables(); })
    );

    const list = activeArea ? bs.tables.filter((t) => t.area === activeArea) : bs.tables;
    $("tables-grid").innerHTML = list
      .map(
        (t) => `
      <button class="tbl-tile ${t.status === "occupied" ? "occupied" : ""} ${t.id === selectedTableId ? "selected" : ""}" data-tid="${t.id}" type="button">
        <strong>${esc(t.name)}</strong>
        <small>${t.status === "occupied" ? `${t.active_items || 0} món • ${vnd(t.active_total)}` : `${esc(t.area)} • Trống`}</small>
      </button>`
      )
      .join("");
    $("tables-grid").querySelectorAll("[data-tid]").forEach((b) =>
      b.addEventListener("click", () => { selectedTableId = Number(b.dataset.tid); renderTables(); loadTableOrder(selectedTableId); })
    );
  }

  function renderMenu() {
    $("cat-chips").innerHTML =
      `<button class="chip ${activeCat === "" ? "active" : ""}" data-cat="" type="button">Tất cả</button>` +
      bs.categories.map((c) => `<button class="chip ${activeCat === String(c.id) ? "active" : ""}" data-cat="${c.id}" type="button">${esc(c.name)}</button>`).join("");
    $("cat-chips").querySelectorAll("[data-cat]").forEach((b) =>
      b.addEventListener("click", () => { activeCat = b.dataset.cat; renderMenu(); })
    );

    const q = ($("menu-search").value || "").trim().toLowerCase();
    const list = bs.products.filter((p) => p.is_available && (!activeCat || String(p.category_id) === activeCat) && (!q || p.name.toLowerCase().includes(q)));
    $("menu-grid").innerHTML = list
      .map(
        (p) => `
      <button class="menu-item" data-pick-p="${p.id}" type="button">
        <img src="${window.getDrinkImage(p.image_key)}" alt="${esc(p.name)}" />
        <div class="menu-item-body"><strong>${esc(p.name)}</strong><span>${vnd(p.price)}</span></div>
      </button>`
      )
      .join("");
    $("menu-grid").querySelectorAll("[data-pick-p]").forEach((b) =>
      b.addEventListener("click", () => openOptionModal(Number(b.dataset.pickP)))
    );
  }
  $("menu-search").addEventListener("input", renderMenu);

  // ==================== OPTION / SIZE / TOPPING MODAL ====================
  function calcOptionExtra() {
    if (!pickingProd || !pickingProd.has_options) return 0;
    const szBtn = $("om-sizes").querySelector(".active");
    let ex = szBtn ? Number(szBtn.dataset.ex) : 0;
    $("om-tops").querySelectorAll(".active").forEach((b) => (ex += Number(b.dataset.ex)));
    return ex;
  }
  function updateOptPrice() {
    if (!pickingProd) return;
    $("om-price").textContent = vnd(pickingProd.price + calcOptionExtra());
  }

  function openOptionModal(pid) {
    pickingProd = bs.products.find((p) => p.id === pid);
    if (!pickingProd) return;
    $("om-title").textContent = pickingProd.name;
    $("om-drink-opts").style.display = pickingProd.has_options ? "block" : "none";
    $("om-tops").querySelectorAll(".opt-pill").forEach((b) => b.classList.remove("active"));
    $("om-note").value = "";
    updateOptPrice();
    openModal("opt-modal");
  }

  ["om-sizes", "om-sugars", "om-ices"].forEach((gid) => {
    $(gid).querySelectorAll(".opt-pill").forEach((b) =>
      b.addEventListener("click", () => {
        $(gid).querySelectorAll(".opt-pill").forEach((x) => x.classList.toggle("active", x === b));
        updateOptPrice();
      })
    );
  });
  $("om-tops").querySelectorAll(".opt-pill").forEach((b) =>
    b.addEventListener("click", () => { b.classList.toggle("active"); updateOptPrice(); })
  );

  $("om-confirm").addEventListener("click", async () => {
    if (!pickingProd) return;
    const hasOpt = Boolean(pickingProd.has_options);
    const sz = hasOpt ? $("om-sizes").querySelector(".active")?.dataset.sz || "M" : "Tiêu chuẩn";
    const sg = hasOpt ? $("om-sugars").querySelector(".active")?.dataset.sg || "" : "";
    const ic = hasOpt ? $("om-ices").querySelector(".active")?.dataset.ic || "" : "";
    const tops = hasOpt ? [...$("om-tops").querySelectorAll(".active")].map((b) => b.dataset.top).join(", ") : "";
    await api(`/api/pos/tables/${selectedTableId}/items`, {
      method: "POST",
      body: JSON.stringify({ product_id: pickingProd.id, qty: 1, extra_price: calcOptionExtra(), size_label: sz, sugar_label: sg, ice_label: ic, toppings_text: tops, note: $("om-note").value })
    });
    closeModal("opt-modal");
    toast(`Đã thêm ${pickingProd.name}!`);
    await bootstrap();
  });

  // ==================== ORDER TICKET, MOVE/MERGE, MEMBER, PAY ====================
  async function loadTableOrder(tid) {
    const tbl = bs.tables.find((t) => t.id === tid);
    $("cur-tbl-title").textContent = tbl ? `${tbl.name} (${tbl.area})` : "Chọn bàn";
    const res = await api(`/api/pos/tables/${tid}/order`);
    currentOrder = res.order;
    currentItems = res.items || [];
    $("cur-order-code").textContent = currentOrder ? `Mã phiếu: ${currentOrder.order_code}` : "Bàn trống — bấm chọn món để mở đơn";
    renderOrderPanel();
  }

  function renderOrderPanel() {
    if (!currentItems.length) {
      $("order-items-box").innerHTML = `<p class="muted" style="text-align:center; padding:34px 8px;">Chưa có món nào trên bàn này.</p>`;
    } else {
      $("order-items-box").innerHTML = currentItems
        .map(
          (it) => `
        <div class="order-line">
          <div class="order-line-top">
            <div>
              <strong>${esc(it.product_name)}</strong>
              <div class="order-opts">${[it.size_label, it.sugar_label, it.ice_label, it.toppings_text, it.note ? "Ghi chú: " + it.note : ""].filter(Boolean).map(esc).join(" • ")}</div>
            </div>
            <div style="display:flex; align-items:center; gap:5px; white-space:nowrap;">
              <button class="btn btn-secondary btn-sm" data-dec="${it.id}" type="button">-</button>
              <strong>${it.qty}</strong>
              <button class="btn btn-secondary btn-sm" data-inc="${it.id}" type="button">+</button>
            </div>
          </div>
          <div style="text-align:right; font-weight:700; color:var(--amber);">${vnd(it.line_total)}</div>
        </div>`
        )
        .join("");
      $("order-items-box").querySelectorAll("[data-dec]").forEach((b) => b.addEventListener("click", async () => { await api(`/api/pos/order-items/${b.dataset.dec}`, { method: "PATCH", body: JSON.stringify({ delta: -1 }) }); await bootstrap(); }));
      $("order-items-box").querySelectorAll("[data-inc]").forEach((b) => b.addEventListener("click", async () => { await api(`/api/pos/order-items/${b.dataset.inc}`, { method: "PATCH", body: JSON.stringify({ delta: 1 }) }); await bootstrap(); }));
    }
    updateGrandTotal();
  }

  function updateGrandTotal() {
    const sub = currentOrder ? Number(currentOrder.subtotal) : 0;
    const disc = Math.max(0, Number($("pay-disc").value) || 0);
    const grand = Math.max(0, sub - disc);
    $("order-grand").textContent = vnd(grand);
    const isCash = $("pay-method").value === "cash";
    $("cash-calc-box").style.display = isCash ? "block" : "none";
    if (isCash) {
      const given = Number($("cash-given").value) || 0;
      $("cash-change").textContent = vnd(Math.max(0, given - grand));
    }
  }
  $("pay-disc").addEventListener("input", updateGrandTotal);
  $("pay-method").addEventListener("change", updateGrandTotal);
  $("cash-given").addEventListener("input", updateGrandTotal);

  $("btn-find-mem").addEventListener("click", async () => {
    try {
      activeMember = await api(`/api/members/lookup?phone=${encodeURIComponent($("mem-phone").value)}`);
      $("mem-info").innerHTML = `<strong style="color:#0f766e;">✓ ${esc(activeMember.full_name)}</strong> • Đang có <strong>${activeMember.points} điểm</strong> ${activeMember.points >= 10 ? `<button class="btn btn-outline btn-sm" id="btn-redeem-pts" type="button" style="padding:2px 6px; margin-left:4px;">Đổi 10đ (-10k)</button>` : ""}`;
      $("btn-redeem-pts")?.addEventListener("click", () => { $("pay-disc").value = Number($("pay-disc").value || 0) + 10000; updateGrandTotal(); toast("Đã đổi 10 điểm giảm 10.000đ!"); });
    } catch (err) { activeMember = null; $("mem-info").textContent = err.message; }
  });

  $("btn-move-merge").addEventListener("click", () => {
    if (!currentOrder) return toast("Bàn hiện tại chưa có đơn hàng để chuyển/gộp.");
    $("top-target").innerHTML = bs.tables.filter((t) => t.id !== selectedTableId).map((t) => `<option value="${t.id}" data-st="${t.status}">${esc(t.name)} (${t.status === "occupied" ? "ĐANG CÓ KHÁCH → GỘP BÀN" : "Trống → Chuyển bàn"})</option>`).join("");
    openModal("table-op-modal");
  });
  $("top-confirm").addEventListener("click", async () => {
    const sel = $("top-target");
    const targetId = Number(sel.value);
    const isOcc = sel.options[sel.selectedIndex].dataset.st === "occupied";
    try {
      await api(`/api/pos/orders/${currentOrder.id}/${isOcc ? "merge" : "move"}`, { method: "POST", body: JSON.stringify({ target_table_id: targetId }) });
      closeModal("table-op-modal");
      selectedTableId = targetId;
      toast(isOcc ? "Đã gộp 2 bàn vào chung 1 hóa đơn!" : "Đã chuyển bàn thành công!");
      await bootstrap();
    } catch (err) { toast(err.message); }
  });

  $("btn-bar-ticket").addEventListener("click", () => {
    if (!currentOrder || !currentItems.length) return toast("Bàn chưa có món để in phiếu pha chế.");
    $("bill-title").textContent = "Phiếu Pha Chế (Quầy Bar / Bếp)";
    $("bill-paper").innerHTML = `
      <div style="text-align:center; border-bottom:1px dashed #000; padding-bottom:6px; margin-bottom:8px;">
        <strong>PHIẾU PHA CHẾ BAR / BẾP</strong><br/>${esc($("cur-tbl-title").textContent)} • ${esc(currentOrder.order_code)}
      </div>
      ${currentItems.map((i) => `<div style="margin-bottom:8px; border-bottom:1px dotted #ccc; padding-bottom:5px;"><strong>${i.qty} × ${esc(i.product_name)}</strong><br/>Size: ${esc(i.size_label)} ${i.sugar_label ? "| " + esc(i.sugar_label) : ""} ${i.ice_label ? "| " + esc(i.ice_label) : ""}${i.toppings_text ? `<br/>+ Topping: ${esc(i.toppings_text)}` : ""}${i.note ? `<br/>* Lưu ý: ${esc(i.note)}` : ""}</div>`).join("")}`;
    openModal("bill-modal");
  });

  $("btn-pay-order").addEventListener("click", async () => {
    if (!currentOrder || !currentItems.length) return toast("Bàn chưa có món để thanh toán!");
    const r = await api(`/api/pos/orders/${currentOrder.id}/pay`, {
      method: "POST",
      body: JSON.stringify({ discount: Number($("pay-disc").value) || 0, payment_method: $("pay-method").value, cash_received: Number($("cash-given").value) || 0, member_id: activeMember ? activeMember.id : null })
    });
    $("pay-disc").value = 0; activeMember = null; $("mem-phone").value = ""; $("mem-info").textContent = "Tích 1 điểm / 10.000đ • Đổi 10 điểm = giảm 10.000đ";
    $("bill-title").textContent = "Hóa Đơn Thanh Toán K80 + VietQR";
    $("bill-paper").innerHTML = `
      <div style="text-align:center; border-bottom:1px dashed #000; padding-bottom:6px; margin-bottom:8px;">
        <strong>${esc(bs.shop.name)}</strong><br/>HÓA ĐƠN BÁN LẺ (${esc(r.order.order_code)})<br/>${esc(r.order.table_name)} • ${esc(r.order.paid_at || "")}
      </div>
      ${r.items.map((i) => `<div style="margin-bottom:5px;"><div style="display:flex; justify-content:space-between;"><span>${i.qty}× ${esc(i.product_name)}</span><strong>${vnd(i.line_total)}</strong></div><div style="font-size:0.72rem; color:#555;">${[i.size_label, i.toppings_text].filter(Boolean).map(esc).join(" • ")}</div></div>`).join("")}
      <div style="border-top:1px dashed #000; margin-top:8px; padding-top:6px;">
        <div style="display:flex; justify-content:space-between;"><span>Tạm tính:</span><span>${vnd(r.order.subtotal)}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>Giảm giá:</span><span>- ${vnd(r.order.discount)}</span></div>
        <div style="display:flex; justify-content:space-between; font-size:0.95rem;"><strong>TỔNG CỘNG:</strong><strong>${vnd(r.order.total_amount)}</strong></div>
        ${r.order.payment_method === "cash" ? `<div style="display:flex; justify-content:space-between;"><span>Khách đưa / Thối lại:</span><span>${vnd(r.order.cash_received)} / ${vnd(r.order.change_amount)}</span></div>` : ""}
      </div>
      ${r.order.payment_method === "vietqr" ? `<div style="text-align:center; margin-top:10px;"><img src="${r.qr_url}" style="width:170px; border-radius:6px;" /><br/><small>Quét VietQR thanh toán nhanh</small></div>` : ""}
      <div style="text-align:center; margin-top:8px; font-size:0.74rem;">Cảm ơn Quý khách và hẹn gặp lại!</div>`;
    openModal("bill-modal");
    toast(`Đã thu ${vnd(r.order.total_amount)} thành công!`);
    await bootstrap();
  });

  // ==================== SHIFT OPEN / CLOSE RECONCILIATION ====================
  $("btn-shift-modal").addEventListener("click", () => {
    if (bs.activeShift) {
      $("shift-body").innerHTML = `
        <p class="muted" style="margin-top:0;">Ca #${bs.activeShift.id} • Nhân viên: <strong>${esc(bs.activeShift.staff_name)}</strong></p>
        <div style="background:#fafaf9; border:1px solid var(--border); border-radius:10px; padding:12px; margin-bottom:12px; font-size:0.86rem;">
          <div style="display:flex; justify-content:space-between;"><span>Quỹ tiền mặt đầu ca:</span><strong>${vnd(bs.activeShift.opening_cash)}</strong></div>
          <div style="display:flex; justify-content:space-between;"><span>Doanh thu Tiền mặt trong ca:</span><strong>${vnd(bs.kpi.cash_revenue)}</strong></div>
          <div style="display:flex; justify-content:space-between;"><span>Doanh thu VietQR trong ca:</span><strong>${vnd(bs.kpi.vietqr_revenue)}</strong></div>
          <div style="display:flex; justify-content:space-between; color:var(--amber); border-top:1px dashed #ccc; margin-top:6px; padding-top:6px;"><span>Tiền mặt DỰ KIẾN trong két:</span><strong>${vnd(bs.kpi.expected_cash_in_drawer)}</strong></div>
        </div>
        <form id="close-shift-form">
          <div class="field"><label>Tiền mặt THỰC KIỂM trong két (VNĐ) *</label><input id="sh-close-cash" type="number" value="${bs.kpi.expected_cash_in_drawer}" required /></div>
          <div class="field"><label>Ghi chú bàn giao ca</label><input id="sh-close-note" placeholder="VD: Khớp két, bàn giao ca chiều..." /></div>
          <button class="btn btn-danger btn-full" type="submit">Xác nhận Đóng &amp; Chốt Ca</button>
        </form>`;
      $("close-shift-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const r = await api("/api/shifts/close", { method: "POST", body: JSON.stringify({ closing_cash: Number($("sh-close-cash").value), note: $("sh-close-note").value }) });
        closeModal("shift-modal");
        toast(`Đã chốt ca! Chênh lệch két: ${vnd(r.diff_cash)}`);
        await bootstrap();
      });
    } else {
      $("shift-body").innerHTML = `
        <form id="open-shift-form">
          <p class="muted" style="margin-top:0;">Nhập số tiền quỹ lẻ đầu ca để bắt đầu bán hàng và theo dõi đối soát két.</p>
          <div class="field"><label>Tiền quỹ đầu ca (VNĐ) *</label><input id="sh-open-cash" type="number" step="50000" value="1000000" required /></div>
          <div class="field"><label>Ghi chú mở ca</label><input id="sh-open-note" value="Ca mới — Đủ tiền lẻ" /></div>
          <button class="btn btn-primary btn-full" type="submit">Mở Ca Bán Hàng Mới</button>
        </form>`;
      $("open-shift-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        await api("/api/shifts/open", { method: "POST", body: JSON.stringify({ opening_cash: Number($("sh-open-cash").value), note: $("sh-open-note").value }) });
        closeModal("shift-modal");
        toast("Đã mở ca làm việc mới!");
        await bootstrap();
      });
    }
    openModal("shift-modal");
  });

  // ==================== REPORTS, CHARTS, MENU CRUD ====================
  function renderReports() {
    $("rk-tot").textContent = vnd(bs.kpi.total_revenue);
    $("rk-qr").textContent = vnd(bs.kpi.vietqr_revenue);
    $("rk-cash").textContent = vnd(bs.kpi.cash_revenue);
    $("rk-drawer").textContent = vnd(bs.kpi.expected_cash_in_drawer);

    const cvs = $("pos-top-chart");
    if (cvs && bs.topItems.length) {
      const ctx = cvs.getContext("2d");
      const W = cvs.width, H = cvs.height;
      ctx.clearRect(0, 0, W, H);
      const maxR = Math.max(50000, ...bs.topItems.map((x) => Number(x.revenue || 0)));
      const rowH = Math.floor((H - 20) / bs.topItems.length);
      bs.topItems.forEach((it, i) => {
        const y = 12 + i * rowH;
        const barW = Math.max(12, ((W - 250) * Number(it.revenue)) / maxR);
        ctx.fillStyle = "#1c1917"; ctx.font = "600 12px Be Vietnam Pro, sans-serif";
        ctx.fillText(it.label.slice(0, 24), 6, y + 15);
        ctx.fillStyle = "#d97706";
        ctx.beginPath(); ctx.roundRect(175, y + 3, barW, 18, 5); ctx.fill();
        ctx.fillStyle = "#57534e"; ctx.fillText(`${vnd(it.revenue)} (${it.qty_sold} ly)`, 182 + barW, y + 16);
      });
    }

    $("shifts-body").innerHTML = bs.shifts.map((s) => `<tr><td><strong>${esc(s.staff_name)}</strong><br/><small class="muted">${esc(s.opened_at || "")}</small></td><td class="num">${vnd(s.opening_cash)}</td><td class="num">${s.diff_cash == null ? "—" : vnd(s.diff_cash)}</td><td>${s.status === "open" ? '<span class="badge b-ok">Đang mở</span>' : '<span class="badge b-warn">Đã chốt</span>'}</td></tr>`).join("");
    $("recent-orders-body").innerHTML = bs.recentOrders.map((o) => `<tr><td><code>${esc(o.order_code)}</code></td><td>${esc(o.table_name)}</td><td>${esc(o.member_name || "Khách lẻ")}</td><td>${o.payment_method === "vietqr" ? "VietQR" : "Tiền mặt"}</td><td class="num">${vnd(o.discount)}</td><td class="num"><strong>${vnd(o.total_amount)}</strong></td><td>${esc(o.paid_at || "")}</td></tr>`).join("");
  }

  $("btn-export-pos-csv").addEventListener("click", () => {
    const rows = [["MaBill", "Ban", "HoiVien", "HTTT", "TamTinh", "GiamGia", "TongThu", "ThoiGian"]];
    bs.recentOrders.forEach((o) => rows.push([o.order_code, o.table_name, o.member_name || "Khach le", o.payment_method, o.subtotal, o.discount, o.total_amount, o.paid_at]));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
    a.download = `VietBrew_HoaDon_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast("Đã xuất file CSV hóa đơn!");
  });

  function renderAdminMenu() {
    $("np-cat").innerHTML = bs.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
    $("adm-menu-body").innerHTML = bs.products
      .map((p) => `<tr><td><strong>${esc(p.name)}</strong></td><td>${esc(p.category_name)}</td><td class="num">${vnd(p.price)}</td><td>${p.is_available ? '<span class="badge b-ok">Đang bán</span>' : '<span class="badge b-red">Tạm hết</span>'}</td><td style="white-space:nowrap;"><button class="btn btn-outline btn-sm" data-tog-p="${p.id}" type="button">${p.is_available ? "Báo hết" : "Mở bán"}</button> <button class="btn btn-danger btn-sm" data-del-p="${p.id}" type="button">Xóa</button></td></tr>`)
      .join("");
    $("adm-menu-body").querySelectorAll("[data-tog-p]").forEach((b) => b.addEventListener("click", async () => { await api(`/api/products/${b.dataset.togP}/toggle`, { method: "PATCH" }); await bootstrap(); }));
    $("adm-menu-body").querySelectorAll("[data-del-p]").forEach((b) => b.addEventListener("click", async () => { if (!confirm("Xóa món này?")) return; await api(`/api/products/${b.dataset.delP}`, { method: "DELETE" }); await bootstrap(); }));
  }

  $("add-prod-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/products", { method: "POST", body: JSON.stringify({ name: $("np-name").value, category_id: Number($("np-cat").value), price: Number($("np-price").value), image_key: $("np-img").value, has_options: $("np-opt").value === "1" }) });
    $("add-prod-form").reset(); toast("Đã thêm món mới vào thực đơn!"); await bootstrap();
  });

  $("add-mem-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/members", { method: "POST", body: JSON.stringify({ phone: $("nm-phone").value, full_name: $("nm-name").value }) });
      $("add-mem-form").reset(); toast("Đã tạo thẻ hội viên mới!"); await bootstrap();
    } catch (err) { toast(err.message); }
  });

  document.querySelectorAll(".nav-btn[data-view]").forEach((b) =>
    b.addEventListener("click", () => {
      document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${b.dataset.view}`));
      document.querySelectorAll(".nav-btn[data-view]").forEach((x) => x.classList.toggle("active", x === b));
      if (b.dataset.view === "reports" && bs) renderReports();
    })
  );
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  $("btn-refresh").addEventListener("click", bootstrap);

  if (token) bootstrap(); else showShell(false);
})();
