(function () {
  const TOKEN_KEY = "vk_pos_cafe_token";
  let token = localStorage.getItem(TOKEN_KEY) || "";
  let state = null;
  let activeCat = "all";
  let selectedTableId = null;
  let currentOrder = null;

  const $ = (id) => document.getElementById(id);
  const fmt = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(Number(n) || 0)) + "đ";
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  async function api(url, options = {}) {
    if (window.VIETKIT_POS_DEMO_API) return window.VIETKIT_POS_DEMO_API(url, options);
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  async function refreshBootstrap() {
    state = await api("/api/pos/bootstrap");
    $("shop-name").textContent = state.settings.shop_name || "POS Cafe Pro";
    renderTables();
    renderCategories();
    renderProducts();
    renderReport();
    if (!selectedTableId && state.tables.length) {
      await selectTable(state.tables[0].id);
    } else if (selectedTableId) {
      await selectTable(selectedTableId);
    }
  }

  function renderTables() {
    const occ = state.tables.filter((t) => t.status === "occupied").length;
    $("occ-count").textContent = occ;
    $("tables-grid").innerHTML = state.tables
      .map((t) => {
        const sel = t.id === selectedTableId ? "selected" : "";
        const occCls = t.status === "occupied" ? "occupied" : "";
        return `
          <button class="table-tile ${occCls} ${sel}" data-tid="${t.id}" type="button">
            <strong>${esc(t.table_name)}</strong>
            <small>${esc(t.area_name)}</small>
            ${t.active_order ? `<div class="t-amt">${fmt(t.active_order.total_amount)}</div>` : `<small>Trống</small>`}
          </button>
        `;
      })
      .join("");
    $("tables-grid").querySelectorAll("[data-tid]").forEach((b) => {
      b.addEventListener("click", () => selectTable(Number(b.dataset.tid)));
    });
  }

  function renderCategories() {
    const pills = [{ id: "all", name: "Tất cả" }, ...state.categories];
    $("cat-pills").innerHTML = pills
      .map((c) => `<button class="cat-pill ${String(c.id) === String(activeCat) ? "active" : ""}" data-cid="${c.id}" type="button">${esc(c.name)}</button>`)
      .join("");
    $("cat-pills").querySelectorAll("[data-cid]").forEach((b) => {
      b.addEventListener("click", () => {
        activeCat = b.dataset.cid;
        renderCategories();
        renderProducts();
      });
    });

    $("new-prod-cat").innerHTML = state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  }

  function renderProducts() {
    const q = $("menu-search").value.trim().toLowerCase();
    const list = state.products.filter(
      (p) => (activeCat === "all" || String(p.category_id) === String(activeCat)) && (!q || p.name.toLowerCase().includes(q))
    );
    $("products-grid").innerHTML = list
      .map(
        (p) => `
        <button class="prod-card" data-pid="${p.id}" type="button">
          <strong>${esc(p.name)}</strong>
          <div class="prod-price">${fmt(p.price)}</div>
        </button>
      `
      )
      .join("");
    $("products-grid").querySelectorAll("[data-pid]").forEach((b) => {
      b.addEventListener("click", () => addItemToTable(Number(b.dataset.pid), 1));
    });
  }

  async function selectTable(tid) {
    selectedTableId = tid;
    renderTables();
    const tbl = state.tables.find((x) => x.id === tid);
    $("bill-table-title").textContent = tbl ? `Phiếu: ${tbl.table_name}` : "Chọn bàn";
    const res = await api(`/api/pos/tables/${tid}/order`);
    currentOrder = res.order;
    renderBill();
  }

  function renderBill() {
    const hasItems = currentOrder && currentOrder.items && currentOrder.items.length > 0;
    $("move-table-btn").style.display = currentOrder ? "inline-block" : "none";
    $("pay-btn").disabled = !hasItems;

    if (!hasItems) {
      $("bill-items").innerHTML = `<p class="muted">Bàn đang trống. Bấm chọn đồ uống ở giữa để thêm vào hóa đơn.</p>`;
      $("bill-sub").textContent = "0đ";
      $("bill-total").textContent = "0đ";
      return;
    }

    $("bill-items").innerHTML = currentOrder.items
      .map(
        (it) => `
        <div class="bill-item">
          <div>
            <strong>${esc(it.product_name)}</strong><br />
            <small class="muted">${fmt(it.unit_price)} × ${it.qty} = <b>${fmt(it.line_total)}</b></small>
          </div>
          <div class="qty-ctrl">
            <button class="qty-btn" data-qty="${it.product_id}:-1" type="button">−</button>
            <strong>${it.qty}</strong>
            <button class="qty-btn" data-qty="${it.product_id}:1" type="button">+</button>
          </div>
        </div>
      `
      )
      .join("");

    $("bill-items").querySelectorAll("[data-qty]").forEach((b) => {
      b.addEventListener("click", () => {
        const [pid, delta] = b.dataset.qty.split(":").map(Number);
        addItemToTable(pid, delta);
      });
    });

    const discount = Math.max(0, Number($("bill-discount").value) || 0);
    const total = Math.max(0, Number(currentOrder.subtotal) - discount);
    $("bill-sub").textContent = fmt(currentOrder.subtotal);
    $("bill-total").textContent = fmt(total);
  }

  async function addItemToTable(productId, qty) {
    if (!selectedTableId) return toast("Vui lòng chọn bàn trước.");
    const res = await api(`/api/pos/tables/${selectedTableId}/items`, {
      method: "POST",
      body: JSON.stringify({ product_id: productId, qty })
    });
    currentOrder = res.order;
    await refreshBootstrap();
  }

  function openModal(html) {
    $("modal-body").innerHTML = html;
    $("modal-bg").classList.add("open");
  }
  function closeModal() { $("modal-bg").classList.remove("open"); }

  $("move-table-btn").addEventListener("click", () => {
    if (!currentOrder) return;
    const emptyTables = state.tables.filter((t) => t.status === "empty" && t.id !== selectedTableId && t.table_code !== "MV0");
    if (!emptyTables.length) return toast("Hiện không có bàn trống để chuyển.");
    openModal(`
      <h3 style="margin-top:0;">Chuyển bàn cho đơn ${esc(currentOrder.order_code)}</h3>
      <div class="field">
        <label>Chọn bàn trống đích</label>
        <select id="move-target">${emptyTables.map((t) => `<option value="${t.id}">${esc(t.table_name)} (${esc(t.area_name)})</option>`).join("")}</select>
      </div>
      <button id="confirm-move-btn" class="btn btn-primary btn-full" type="button">Xác nhận chuyển bàn</button>
    `);
    $("confirm-move-btn").addEventListener("click", async () => {
      const targetId = Number($("move-target").value);
      await api(`/api/pos/orders/${currentOrder.id}/move`, { method: "POST", body: JSON.stringify({ target_table_id: targetId }) });
      selectedTableId = targetId;
      closeModal();
      toast("Đã chuyển bàn thành công!");
      await refreshBootstrap();
    });
  });

  $("pay-btn").addEventListener("click", async () => {
    if (!currentOrder) return;
    const discount = Math.max(0, Number($("bill-discount").value) || 0);
    const method = document.querySelector('input[name="pay_method"]:checked').value;
    const res = await api(`/api/pos/orders/${currentOrder.id}/pay`, {
      method: "POST",
      body: JSON.stringify({ discount_amount: discount, payment_method: method })
    });
    const paidOrd = res.order;
    $("bill-discount").value = 0;

    const cfg = state.settings;
    const qrUrl = `https://img.vietqr.io/image/${cfg.bank_id || "VCB"}-${encodeURIComponent(cfg.bank_acc || "1234567890")}-compact2.png?amount=${paidOrd.total_amount}&addInfo=${encodeURIComponent(paidOrd.order_code)}&accountName=${encodeURIComponent(cfg.bank_owner || "NGUYEN VAN A")}`;
    const itemsHtml = paidOrd.items.map((it) => `<div class="bill-row"><span>${esc(it.product_name)} × ${it.qty}</span><strong>${fmt(it.line_total)}</strong></div>`).join("");

    openModal(`
      <div style="text-align:center; margin-bottom:10px;">
        <strong style="font-size:1.1rem;">${esc(cfg.shop_name)}</strong><br/>
        <small class="muted">${esc(cfg.shop_address)}</small><br/>
        <span class="badge bg-green" style="margin-top:6px; display:inline-block;">HÓA ĐƠN THANH TOÁN • ${esc(paidOrd.order_code)}</span>
      </div>
      <div style="border-top:1px dashed #d6d3d1; border-bottom:1px dashed #d6d3d1; padding:10px 0; display:grid; gap:6px; margin-bottom:10px;">
        ${itemsHtml}
      </div>
      <div class="bill-row bill-total" style="margin-bottom:12px;"><span>TỔNG CỘNG:</span><strong>${fmt(paidOrd.total_amount)}</strong></div>
      ${method === "vietqr" ? `<div style="text-align:center;"><img src="${qrUrl}" alt="VietQR Bill" style="width:190px; margin:0 auto; border-radius:8px; border:1px solid #e7e5e4;" /><p class="muted">Quét VietQR • ${esc(cfg.bank_id)} ${esc(cfg.bank_acc)} • ND: ${esc(paidOrd.order_code)}</p></div>` : `<p class="muted" style="text-align:center;">Phương thức: Tiền mặt tại quầy</p>`}
      <button class="btn btn-primary btn-full" onclick="window.print()" type="button">In hóa đơn (Bill K80)</button>
    `);
    toast(`Đã thanh toán đơn ${paidOrd.order_code}!`);
    await refreshBootstrap();
  });

  function renderReport() {
    $("st-rev").textContent = fmt(state.stats.revenue_paid);
    $("st-qr").textContent = fmt(state.stats.revenue_qr);
    $("st-cash").textContent = fmt(state.stats.revenue_cash);
    $("st-cnt").textContent = `${state.stats.paid_orders} / ${state.stats.open_orders}`;
    $("orders-tbody").innerHTML = state.recentOrders
      .map((o) => `<tr><td><strong>${esc(o.order_code)}</strong></td><td>${esc(o.table_name || "Mang về")}</td><td>${o.payment_method === "vietqr" ? "VietQR" : "Tiền mặt"}</td><td><strong>${fmt(o.total_amount)}</strong></td><td>${o.status === "paid" ? '<span class="badge bg-green">Đã thu</span>' : '<span class="badge bg-amber">Đang phục vụ</span>'}</td></tr>`)
      .join("");
  }

  $("add-prod-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/pos/products", {
      method: "POST",
      body: JSON.stringify({
        category_id: Number($("new-prod-cat").value),
        name: $("new-prod-name").value,
        price: Number($("new-prod-price").value)
      })
    });
    $("add-prod-form").reset();
    toast("Đã thêm món mới vào menu!");
    await refreshBootstrap();
  });

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("l-err").style.display = "none";
    try {
      const res = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ username: $("l-user").value, password: $("l-pass").value }) });
      token = res.token;
      localStorage.setItem(TOKEN_KEY, token);
      $("cashier-label").textContent = `${res.user.full_name} (${res.user.role})`;
      $("login-view").style.display = "none";
      $("pos-app").style.display = "block";
      await refreshBootstrap();
    } catch (err) {
      $("l-err").textContent = err.message;
      $("l-err").style.display = "block";
    }
  });

  $("logout-btn").addEventListener("click", () => {
    token = "";
    localStorage.removeItem(TOKEN_KEY);
    $("pos-app").style.display = "none";
    $("login-view").style.display = "grid";
  });

  document.querySelectorAll(".htab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".htab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      $("view-sell").style.display = btn.dataset.view === "sell" ? "grid" : "none";
      $("view-report").style.display = btn.dataset.view === "report" ? "block" : "none";
    });
  });

  $("menu-search").addEventListener("input", renderProducts);
  $("bill-discount").addEventListener("input", renderBill);
  $("modal-x").addEventListener("click", closeModal);
  $("modal-bg").addEventListener("click", (e) => { if (e.target === $("modal-bg")) closeModal(); });

  if (token) {
    $("login-view").style.display = "none";
    $("pos-app").style.display = "block";
    refreshBootstrap().catch(() => $("logout-btn").click());
  }
})();
