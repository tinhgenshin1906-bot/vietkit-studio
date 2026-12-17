(function () {
  const $ = (id) => document.getElementById(id);
  const vnd = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(Number(n) || 0)) + "đ";
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const TOK_KEY = "viettable_token_v2";
  const USR_KEY = "viettable_user_v2";

  let token = localStorage.getItem(TOK_KEY) || "";
  let currentUser = null;
  try { currentUser = JSON.parse(localStorage.getItem(USR_KEY) || "null"); } catch {}

  let tables = [], categories = [], menu = [];
  let activeCat = 0;
  let currentTable = (new URLSearchParams(location.search).get("table") || "B01").toUpperCase();
  let cart = [];
  let activeDish = null;
  let lastAdminData = null;

  const ART_MAP = {
    hotpot: ["#fff7ed", "#ea580c", "🍲"], grill: ["#fef2f2", "#dc2626", "🥩"],
    rice: ["#fefce8", "#ca8a04", "🍛"], pasta: ["#fffbeb", "#d97706", "🍝"],
    steak: ["#fdf2f8", "#be123c", "🍖"], salad: ["#f0fdf4", "#16a34a", "🥗"],
    fries: ["#fefce8", "#eab308", "🍟"], roll: ["#fff7ed", "#c2410c", "🥟"],
    drink: ["#ecfeff", "#0891b2", "🧋"], beer: ["#fffbeb", "#b45309", "🍺"],
    dessert: ["#f5f3ff", "#7c3aed", "🍨"]
  };

  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(window._tt); window._tt = setTimeout(() => t.classList.remove("show"), 2600);
  }

  async function api(url, opts = {}) {
    if (typeof window.VIETTABLE_DEMO_API === "function") {
      return window.VIETTABLE_DEMO_API(url, opts, token);
    }
    const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function updateAuthBtn() {
    const b = $("btn-auth-open");
    if (currentUser) {
      b.textContent = `👤 ${currentUser.full_name} (Thoát)`;
    } else {
      b.textContent = "🔑 Đăng nhập / OAuth";
    }
  }

  function showView(name) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
    const el = $(`view-${name}`);
    if (el) el.classList.add("active");
    if (name === "kds") loadKds();
    if (name === "admin") loadAdmin();
  }

  async function loadBootstrap() {
    const data = await api("/api/bootstrap");
    tables = data.tables || [];
    categories = data.categories || [];
    menu = data.menu || [];
    if (!tables.some((t) => t.table_code === currentTable) && tables[0]) currentTable = tables[0].table_code;

    $("table-picker").innerHTML = tables.map((t) => `<option value="${t.table_code}" ${t.table_code === currentTable ? "selected" : ""}>${t.table_code} — ${esc(t.table_name)} (${t.status === "occupied" ? "Đang có khách" : "Trống"})</option>`).join("");
    renderCategories();
    renderMenu();
    await loadTableSession();
    await loadKds(true);
  }

  function renderCategories() {
    const all = [{ id: 0, name: "Tất cả món" }, ...categories];
    $("cat-bar").innerHTML = all.map((c) => `<button class="cat-btn ${activeCat === c.id ? "active" : ""}" data-cat="${c.id}" type="button">${esc(c.name)}</button>`).join("");
    $("cat-bar").querySelectorAll("[data-cat]").forEach((b) => {
      b.addEventListener("click", () => { activeCat = Number(b.dataset.cat); renderCategories(); renderMenu(); });
    });
  }

  function renderMenu() {
    const list = activeCat === 0 ? menu : menu.filter((m) => m.category_id === activeCat);
    $("menu-grid").innerHTML = list.map((m) => {
      const [bg, fg, emoji] = ART_MAP[m.image_key] || ART_MAP.hotpot;
      return `
        <article class="dish-card" style="${m.is_available ? "" : "opacity:0.55;"}">
          <div class="dish-art" style="background:linear-gradient(135deg, ${bg}, #ffffff); border-bottom:1px solid #f1f5f9;">
            <span style="font-size:3.1rem;">${emoji}</span>
            <span class="badge" style="position:absolute; top:8px; left:8px; background:${fg}; color:#fff;">${esc(m.category_name)}</span>
          </div>
          <div class="dish-body">
            <h4>${esc(m.name)}</h4>
            <p class="dish-desc">${esc(m.description || "Món đặc trưng chế biến tươi nóng tại bếp.")}</p>
            <div class="dish-foot">
              <span class="price">${vnd(m.price)}</span>
              ${m.is_available ? `<button class="btn btn-primary btn-sm" data-add="${m.id}" type="button">+ Chọn món</button>` : `<span class="badge b-occ">Tạm hết</span>`}
            </div>
          </div>
        </article>
      `;
    }).join("");
    $("menu-grid").querySelectorAll("[data-add]").forEach((b) => {
      b.addEventListener("click", () => {
        activeDish = menu.find((x) => x.id === Number(b.dataset.add));
        if (!activeDish) return;
        $("dm-title").textContent = activeDish.name;
        $("dm-price").textContent = vnd(activeDish.price);
        $("dm-qty").value = 1;
        $("dm-note").value = "";
        $("dm-spicy-wrap").style.display = activeDish.spicy_options ? "block" : "none";
        $("dish-modal").classList.add("open");
      });
    });
  }

  function renderCart() {
    $("cart-cnt").textContent = cart.reduce((s, x) => s + x.qty, 0);
    if (!cart.length) {
      $("cart-list").innerHTML = `<span class="muted">Bấm "+ Chọn món" ở thực đơn bên trái để thêm vào giỏ.</span>`;
      $("cart-total").textContent = "0đ";
      return;
    }
    $("cart-list").innerHTML = cart.map((c, idx) => `
      <div class="cart-row">
        <div><strong>${esc(c.name)}</strong> × ${c.qty}${c.note ? `<br/><small class="muted">${esc(c.note)}</small>` : ""}</div>
        <div style="display:flex; align-items:center; gap:6px;">
          <strong>${vnd(c.price * c.qty)}</strong>
          <button class="btn btn-secondary btn-sm" data-rm="${idx}" type="button">×</button>
        </div>
      </div>
    `).join("");
    $("cart-total").textContent = vnd(cart.reduce((s, x) => s + x.price * x.qty, 0));
    $("cart-list").querySelectorAll("[data-rm]").forEach((b) => {
      b.addEventListener("click", () => { cart.splice(Number(b.dataset.rm), 1); renderCart(); });
    });
  }

  async function loadTableSession() {
    const s = await api(`/api/tables/${encodeURIComponent(currentTable)}/session`);
    $("cur-table-title").textContent = `${s.table.table_code} (${s.table.table_name})`;
    $("session-total").textContent = vnd(s.order ? s.order.total_amount : 0);
    const stMap = { pending: ["⏳ Chờ bếp", "b-pending"], cooking: ["🔥 Đang nấu", "b-cooking"], served: ["✅ Đã ra món", "b-served"] };
    if (!s.items || !s.items.length) {
      $("session-items").innerHTML = `<span class="muted">Bàn này chưa có món nào đang phục vụ.</span>`;
    } else {
      $("session-items").innerHTML = s.items.map((it) => {
        const [lb, cls] = stMap[it.kitchen_status] || stMap.pending;
        return `<div class="cart-row"><div><strong>${esc(it.item_name)}</strong> × ${it.qty}${it.note ? `<br/><small class="muted">${esc(it.note)}</small>` : ""}</div><span class="badge ${cls}">${lb}</span></div>`;
      }).join("");
    }
  }

  async function loadKds(silent = false) {
    const data = await api("/api/kds/queue");
    const pending = data.tickets.filter((t) => t.kitchen_status === "pending");
    const cooking = data.tickets.filter((t) => t.kitchen_status === "cooking");
    const served = data.tickets.filter((t) => t.kitchen_status === "served");
    $("kds-badge").textContent = pending.length + cooking.length;
    if (silent) return;

    $("cnt-pending").textContent = pending.length;
    $("cnt-cooking").textContent = cooking.length;
    $("cnt-served").textContent = served.length;

    $("kds-calls").innerHTML = (data.calls || []).map((c) => `
      <div class="call-strip">
        <div><strong>🔔 ${esc(c.table_code)}:</strong> ${esc(c.message)}</div>
        <button class="btn btn-emerald btn-sm" data-rescall="${c.id}" type="button">✓ Đã hỗ trợ</button>
      </div>
    `).join("");
    $("kds-calls").querySelectorAll("[data-rescall]").forEach((b) => {
      b.addEventListener("click", async () => {
        try { await api(`/api/kds/calls/${b.dataset.rescall}/resolve`, { method: "PATCH" }); toast("Đã xác nhận xử lý yêu cầu bàn!"); loadKds(); } catch (e) { toast(e.message); $("auth-modal").classList.add("open"); }
      });
    });

    const renderTicket = (t, nextSt, btnTxt, btnCls) => `
      <div class="ticket ${t.kitchen_status}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <strong style="color:#ea580c;">${esc(t.table_code)} • ${esc(t.order_code)}</strong>
          <span class="badge b-pending">×${t.qty}</span>
        </div>
        <div style="font-weight:700; font-size:0.92rem;">${esc(t.item_name)}</div>
        ${t.note ? `<div class="muted" style="color:#b45309; margin-top:3px;">📝 ${esc(t.note)}</div>` : ""}
        ${nextSt ? `<button class="btn ${btnCls} btn-sm btn-full" style="margin-top:8px;" data-kds="${t.id}" data-st="${nextSt}" type="button">${btnTxt}</button>` : ""}
      </div>
    `;
    $("col-pending").innerHTML = pending.length ? pending.map((t) => renderTicket(t, "cooking", "🔥 Bắt đầu chế biến", "btn-blue")).join("") : `<p class="muted">Không có món đang chờ.</p>`;
    $("col-cooking").innerHTML = cooking.length ? cooking.map((t) => renderTicket(t, "served", "✅ Hoàn tất & Ra món", "btn-emerald")).join("") : `<p class="muted">Chưa có món đang nấu.</p>`;
    $("col-served").innerHTML = served.length ? served.map((t) => renderTicket(t, null, "", "")).join("") : `<p class="muted">Chưa có món đã ra.</p>`;

    document.querySelectorAll("[data-kds]").forEach((b) => {
      b.addEventListener("click", async () => {
        try {
          await api(`/api/kds/items/${b.dataset.kds}/status`, { method: "PATCH", body: JSON.stringify({ status: b.dataset.st }) });
          toast("Đã cập nhật tiến độ Bếp KDS!");
          loadKds(); loadTableSession();
        } catch (e) {
          toast(e.message); $("auth-modal").classList.add("open");
        }
      });
    });
  }

  async function loadAdmin() {
    try {
      const data = await api("/api/admin/overview");
      lastAdminData = data;
      $("adm-gate").style.display = "none";
      $("adm-panel").style.display = "block";
      $("k-rev").textContent = vnd(data.kpi.total_revenue);
      $("k-qr").textContent = vnd(data.kpi.qr_revenue);
      $("k-cash").textContent = vnd(data.kpi.cash_revenue);
      $("k-open").textContent = `${data.kpi.open_tables} / ${data.tables.length}`;

      $("adm-tables").innerHTML = data.tables.map((t) => `
        <div class="t-card ${t.open_order_id ? "occupied" : ""}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${esc(t.table_code)}</strong>
            <span class="badge ${t.open_order_id ? "b-occ" : "b-emp"}">${t.open_order_id ? "Đang phục vụ" : "Trống"}</span>
          </div>
          <small class="muted">${esc(t.table_name)} • ${t.seats} ghế</small>
          <div style="font-weight:800; color:#ea580c; min-height:22px;">${t.open_order_id ? `${vnd(t.open_total)} (${t.item_count} món)` : "Sẵn sàng"}</div>
          <div style="display:flex; gap:6px; margin-top:4px;">
            <button class="btn btn-secondary btn-sm" style="flex:1;" data-printqr="${t.table_code}" data-tname="${esc(t.table_name)}" type="button">QR Bàn</button>
            ${t.open_order_id ? `<button class="btn btn-primary btn-sm" style="flex:1;" data-pay="${t.open_order_id}" data-code="${t.order_code}" data-tcode="${t.table_code}" data-tot="${t.open_total}" type="button">Tính tiền</button>` : ""}
          </div>
        </div>
      `).join("");

      $("adm-tables").querySelectorAll("[data-printqr]").forEach((b) => {
        b.addEventListener("click", () => {
          const code = b.dataset.printqr;
          const url = `${location.origin}${location.pathname}?table=${code}`;
          const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(url)}`;
          $("qr-poster-body").innerHTML = `
            <div style="border:2px dashed #ea580c; border-radius:16px; padding:18px; background:#fff7ed;">
              <h2 style="margin:0 0 4px; color:#9a3412;">VIETTABLE RESTAURANT</h2>
              <p style="margin:0 0 12px; font-weight:700; font-size:1.1rem;">QUÉT MÃ QR ĐỂ GỌI MÓN — ${esc(code)}</p>
              <img src="${qrSrc}" alt="QR gọi món ${esc(code)}" style="width:210px; height:210px; background:#fff; padding:8px; border-radius:12px; border:1px solid #fdba74;" />
              <p class="muted" style="margin:10px 0 0; font-size:0.78rem;">${esc(b.dataset.tname)} • Gọi món không cần chờ phục vụ</p>
            </div>
          `;
          $("qr-table-modal").classList.add("open");
        });
      });

      $("adm-tables").querySelectorAll("[data-pay]").forEach((b) => {
        b.addEventListener("click", () => openPayModal(Number(b.dataset.pay), b.dataset.code, b.dataset.tcode, Number(b.dataset.tot)));
      });

      $("adm-paid-body").innerHTML = (data.paidOrders || []).map((o) => `
        <tr><td><strong>${esc(o.order_code)}</strong></td><td>${esc(o.table_code)}</td><td>${esc(o.customer_name)}</td><td><span class="badge ${o.payment_method === "vietqr" ? "b-cooking" : "b-served"}">${o.payment_method === "vietqr" ? "VietQR" : "Tiền mặt"}</span></td><td class="num"><strong>${vnd(o.total_amount)}</strong></td></tr>
      `).join("");

      $("adm-menu-list").innerHTML = (data.menu || []).map((m) => `
        <div class="cart-row">
          <div><strong>${esc(m.name)}</strong><br/><small class="muted">${vnd(m.price)} • ${esc(m.category_name)}</small></div>
          <button class="btn ${m.is_available ? "btn-secondary" : "btn-emerald"} btn-sm" data-tmenu="${m.id}" type="button">${m.is_available ? "Báo hết" : "Mở bán lại"}</button>
        </div>
      `).join("");
      $("adm-menu-list").querySelectorAll("[data-tmenu]").forEach((b) => {
        b.addEventListener("click", async () => {
          await api(`/api/admin/menu/${b.dataset.tmenu}/toggle`, { method: "PATCH" });
          toast("Đã cập nhật trạng thái món!"); loadAdmin(); loadBootstrap();
        });
      });

      drawChart(data.daily || []);
    } catch {
      $("adm-gate").style.display = "block";
      $("adm-panel").style.display = "none";
    }
  }

  function openPayModal(orderId, code, tableCode, subtotal) {
    $("pm-title").textContent = `Thanh Toán Bàn ${tableCode} — ${code}`;
    const renderBody = () => {
      const disc = Math.max(0, Math.min(subtotal, Number($("pm-disc")?.value) || 0));
      const total = Math.max(0, subtotal - disc);
      const method = $("pm-method")?.value || "vietqr";
      const cash = Number($("pm-cash")?.value) || total;
      const change = Math.max(0, cash - total);
      const qr = `https://img.vietqr.io/image/VCB-1031183832-compact2.png?amount=${total}&addInfo=${encodeURIComponent(code + " " + tableCode)}&accountName=VIETTABLE%20RESTAURANT`;
      $("pm-summary").innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span>Tạm tính:</span><strong>${vnd(subtotal)}</strong></div>
        <div style="display:flex; justify-content:space-between; font-size:1.1rem; color:#ea580c; font-weight:800;"><span>Khách phải trả:</span><span>${vnd(total)}</span></div>
        ${method === "vietqr" ? `<div style="text-align:center; margin-top:10px;"><img src="${qr}" alt="VietQR" style="width:170px; border-radius:10px; border:1px solid #e2e8f0;" /><div class="muted">Quét VietQR điền sẵn ${vnd(total)}</div></div>` : `<div style="margin-top:8px; background:#f0fdf4; padding:8px 10px; border-radius:8px; color:#166534;">Tiền thối lại khách: <strong>${vnd(change)}</strong></div>`}
      `;
    };
    $("pm-body").innerHTML = `
      <div class="row-2">
        <div class="field"><label>Giảm giá (VNĐ)</label><input id="pm-disc" type="number" step="10000" value="0" /></div>
        <div class="field"><label>Phương thức</label><select id="pm-method"><option value="vietqr">Chuyển khoản VietQR</option><option value="cash">Tiền mặt</option></select></div>
      </div>
      <div class="field"><label>Tiền khách đưa (nếu tiền mặt)</label><input id="pm-cash" type="number" step="10000" value="${subtotal}" /></div>
      <div id="pm-summary" style="border:1px solid #e2e8f0; border-radius:12px; padding:12px; margin-bottom:12px;"></div>
      <button id="pm-confirm" class="btn btn-emerald btn-full" type="button">✓ Xác Nhận Đã Thu Tiền &amp; Đóng Bàn</button>
    `;
    ["pm-disc", "pm-method", "pm-cash"].forEach((id) => $(id).addEventListener("input", renderBody));
    renderBody();
    $("pm-confirm").addEventListener("click", async () => {
      await api(`/api/admin/orders/${orderId}/pay`, { method: "POST", body: JSON.stringify({ discount: Number($("pm-disc").value) || 0, payment_method: $("pm-method").value, cash_received: Number($("pm-cash").value) || subtotal }) });
      $("pay-modal").classList.remove("open");
      toast(`Đã thanh toán & giải phóng bàn ${tableCode}!`);
      loadAdmin(); loadBootstrap();
    });
    $("pay-modal").classList.add("open");
  }

  function drawChart(daily) {
    const cvs = $("rev-chart"); if (!cvs) return;
    const ctx = cvs.getContext("2d"); const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);
    if (!daily.length) return;
    const maxV = Math.max(500000, ...daily.map((d) => Number(d.revenue) || 0));
    const step = (W - 60) / daily.length;
    daily.forEach((d, i) => {
      const h = ((Number(d.revenue) || 0) / maxV) * (H - 58);
      const x = 35 + i * step + step * 0.18;
      const bw = Math.min(54, step * 0.64);
      const y = H - 28 - h;
      ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.roundRect(x, y, bw, Math.max(4, h), [6, 6, 0, 0]); ctx.fill();
      ctx.fillStyle = "#334155"; ctx.font = "11px Be Vietnam Pro, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(String(d.day).slice(5), x + bw / 2, H - 10);
      ctx.fillText(`${Math.round(d.revenue / 1000)}k`, x + bw / 2, y - 5);
    });
  }

  // Event bindings
  document.querySelectorAll(".nav-btn[data-view]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => $(b.dataset.close).classList.remove("open")));
  $("table-picker").addEventListener("change", () => { currentTable = $("table-picker").value; loadTableSession(); });
  $("btn-kds-refresh").addEventListener("click", () => loadKds());
  $("btn-gate-login").addEventListener("click", () => $("auth-modal").classList.add("open"));
  $("btn-auth-open").addEventListener("click", () => {
    if (currentUser) {
      token = ""; currentUser = null; localStorage.removeItem(TOK_KEY); localStorage.removeItem(USR_KEY);
      updateAuthBtn(); toast("Đã đăng xuất."); loadAdmin();
    } else {
      $("auth-modal").classList.add("open");
    }
  });

  $("dm-confirm").addEventListener("click", () => {
    if (!activeDish) return;
    const qty = Math.max(1, parseInt($("dm-qty").value, 10) || 1);
    const sp = activeDish.spicy_options ? $("dm-spicy").value : "";
    const nt = $("dm-note").value.trim();
    const note = [sp, nt].filter(Boolean).join(" • ");
    cart.push({ menu_item_id: activeDish.id, name: activeDish.name, price: activeDish.price, qty, note });
    $("dish-modal").classList.remove("open");
    renderCart(); toast(`Đã thêm ${activeDish.name} vào giỏ!`);
  });

  $("btn-send-order").addEventListener("click", async () => {
    if (!cart.length) return toast("Vui lòng chọn ít nhất 1 món!");
    await api(`/api/tables/${encodeURIComponent(currentTable)}/order`, { method: "POST", body: JSON.stringify({ customer_name: $("cust-name").value.trim(), items: cart }) });
    cart = []; renderCart(); toast("🚀 Đã gửi món thẳng xuống Bếp KDS!");
    await loadBootstrap();
  });

  [["btn-call-staff", "staff"], ["btn-call-ice", "ice"], ["btn-call-bill", "bill"]].forEach(([id, ct]) => {
    $(id).addEventListener("click", async () => {
      const r = await api(`/api/tables/${encodeURIComponent(currentTable)}/call`, { method: "POST", body: JSON.stringify({ call_type: ct }) });
      toast(r.message);
    });
  });

  $("add-menu-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/admin/menu", { method: "POST", body: JSON.stringify({ name: $("nm-name").value, category_id: Number($("nm-cat").value), price: Number($("nm-price").value), description: $("nm-desc").value }) });
    $("add-menu-form").reset(); toast("Đã thêm món mới vào thực đơn!");
    loadAdmin(); loadBootstrap();
  });

  $("btn-exp-csv").addEventListener("click", () => {
    const rows = [["MaBill", "Ban", "KhachHang", "PTTT", "TongTien"]];
    (lastAdminData?.paidOrders || []).forEach((o) => rows.push([o.order_code, o.table_code, o.customer_name, o.payment_method, o.total_amount]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" }));
    a.download = "VietTable_DoanhThu.csv"; a.click(); toast("Đã xuất file CSV Doanh Thu!");
  });

  // Auth modal tabs & forms
  document.querySelectorAll("[data-atab]").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll("[data-atab]").forEach((x) => { x.className = x === b ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm"; });
    document.querySelectorAll(".apane").forEach((p) => { p.style.display = p.id === `atab-${b.dataset.atab}` ? "block" : "none"; });
  }));
  function onAuthSuccess(r) {
    token = r.token; currentUser = r.user;
    localStorage.setItem(TOK_KEY, token); localStorage.setItem(USR_KEY, JSON.stringify(currentUser));
    $("auth-modal").classList.remove("open"); updateAuthBtn(); toast(`Xin chào ${currentUser.full_name}!`); loadAdmin();
  }
  $("login-form").addEventListener("submit", async (e) => { e.preventDefault(); try { onAuthSuccess(await api("/api/auth/login", { method: "POST", body: JSON.stringify({ username: $("lg-u").value, password: $("lg-p").value }) })); } catch (err) { toast(err.message); } });
  $("reg-form").addEventListener("submit", async (e) => { e.preventDefault(); try { onAuthSuccess(await api("/api/auth/register", { method: "POST", body: JSON.stringify({ full_name: $("rg-name").value, email: $("rg-email").value, password: $("rg-pw").value }) })); } catch (err) { toast(err.message); } });
  $("oa-g").addEventListener("click", async () => onAuthSuccess(await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "google", role: "admin" }) })));
  $("oa-fb").addEventListener("click", async () => onAuthSuccess(await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "facebook", role: "admin" }) })));
  $("fg-req").addEventListener("submit", async (e) => { e.preventDefault(); try { const r = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: $("fg-email").value }) }); $("fg-otp-box").textContent = `Mã OTP Sandbox: ${r.demo_otp}`; $("fg-step2").style.display = "block"; toast(r.message); } catch (err) { toast(err.message); } });
  $("fg-rst").addEventListener("submit", async (e) => { e.preventDefault(); try { const r = await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ email: $("fg-email").value, otp: $("fg-otp").value, new_password: $("fg-npw").value }) }); toast(r.message); } catch (err) { toast(err.message); } });

  updateAuthBtn();
  loadBootstrap();
})();
