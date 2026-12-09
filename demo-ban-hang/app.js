(function () {
  const ADM_KEY = "vk_techshop_adm_tok";
  let admToken = localStorage.getItem(ADM_KEY) || "";
  let catalog = { categories: [], products: [] };
  let activeCat = "";
  let cart = []; // [{ product, qty }]
  let appliedVoucher = { code: "", discount: 0 };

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
    if (window.VIETKIT_ECOM_DEMO_API) return window.VIETKIT_ECOM_DEMO_API(url, options);
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (admToken) headers.Authorization = `Bearer ${admToken}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  async function loadCatalog() {
    const q = $("search-input").value.trim();
    const sort = $("sort-select").value;
    const p = new URLSearchParams();
    if (activeCat) p.set("category", activeCat);
    if (q) p.set("q", q);
    if (sort) p.set("sort", sort);
    catalog = await api(`/api/catalog?${p.toString()}`);
    renderCategories();
    renderProducts();
  }

  function renderCategories() {
    const list = [{ slug: "", name: "Tất cả" }, ...catalog.categories];
    $("cat-bar").innerHTML = list
      .map((c) => `<button class="cat-btn ${c.slug === activeCat ? "active" : ""}" data-slug="${esc(c.slug)}" type="button">${esc(c.name)}</button>`)
      .join("");
    $("cat-bar").querySelectorAll("[data-slug]").forEach((b) => {
      b.addEventListener("click", () => {
        activeCat = b.dataset.slug;
        loadCatalog();
      });
    });
  }

  function renderProducts() {
    $("product-grid").innerHTML = catalog.products
      .map(
        (p) => `
        <article class="prod-card">
          <div class="prod-thumb" style="background: linear-gradient(135deg, ${p.color_tag || "#4f46e5"}, #0f172a);">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="prod-sku">${esc(p.brand)} • ${esc(p.sku)}</span>
              ${p.badge ? `<span class="prod-badge">${esc(p.badge)}</span>` : ""}
            </div>
            <div style="font-size:0.78rem; opacity:0.9;">Còn ${p.stock} sản phẩm trong kho</div>
          </div>
          <div class="prod-body">
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.short_desc)}</p>
            <div class="prod-foot">
              <div>
                <span class="price-now">${fmt(p.price)}</span>
                ${p.compare_price ? `<span class="price-old">${fmt(p.compare_price)}</span>` : ""}
              </div>
              <button class="btn btn-primary btn-sm" data-add="${p.id}" type="button" ${p.stock <= 0 ? "disabled" : ""}>+ Giỏ</button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
    $("product-grid").querySelectorAll("[data-add]").forEach((b) => {
      b.addEventListener("click", () => {
        const prod = catalog.products.find((x) => x.id === Number(b.dataset.add));
        if (!prod) return;
        const ex = cart.find((c) => c.product.id === prod.id);
        if (ex) ex.qty++;
        else cart.push({ product: prod, qty: 1 });
        updateCartBadge();
        toast(`Đã thêm "${prod.name}" vào giỏ hàng.`);
      });
    });
  }

  function updateCartBadge() {
    $("cart-count").textContent = cart.reduce((s, x) => s + x.qty, 0);
  }

  function renderCartModal() {
    const subtotal = cart.reduce((s, x) => s + x.product.price * x.qty, 0);
    const ship = subtotal === 0 || subtotal >= 800000 ? 0 : 30000;
    const disc = Math.min(appliedVoucher.discount, subtotal);
    const tot = Math.max(0, subtotal - disc + ship);

    $("s-sub").textContent = fmt(subtotal);
    $("s-disc").textContent = disc ? "-" + fmt(disc) : "0đ";
    $("s-ship").textContent = ship ? fmt(ship) : "Miễn phí";
    $("s-tot").textContent = fmt(tot);
    $("place-order-btn").disabled = cart.length === 0;

    if (!cart.length) {
      $("cart-list").innerHTML = `<p class="muted">Giỏ hàng đang trống.</p>`;
      return;
    }
    $("cart-list").innerHTML = cart
      .map(
        (c, i) => `
        <div class="cart-row">
          <div><strong>${esc(c.product.name)}</strong><br /><small class="muted">${fmt(c.product.price)} × ${c.qty}</small></div>
          <div style="display:flex; align-items:center; gap:6px;">
            <button class="btn btn-secondary btn-sm" data-cd="${i}:-1" type="button">−</button>
            <strong>${c.qty}</strong>
            <button class="btn btn-secondary btn-sm" data-cd="${i}:1" type="button">+</button>
          </div>
        </div>
      `
      )
      .join("");
    $("cart-list").querySelectorAll("[data-cd]").forEach((b) => {
      b.addEventListener("click", () => {
        const [idx, d] = b.dataset.cd.split(":").map(Number);
        cart[idx].qty += d;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        appliedVoucher = { code: "", discount: 0 };
        updateCartBadge();
        renderCartModal();
      });
    });
  }

  $("open-cart-btn").addEventListener("click", () => {
    $("cart-step-1").style.display = "block";
    $("cart-step-2").style.display = "none";
    renderCartModal();
    $("cart-modal").classList.add("open");
  });
  $("cart-close").addEventListener("click", () => $("cart-modal").classList.remove("open"));
  $("cart-modal").addEventListener("click", (e) => { if (e.target === $("cart-modal")) $("cart-modal").classList.remove("open"); });

  $("apply-voucher-btn").addEventListener("click", async () => {
    const code = $("voucher-input").value.trim();
    const subtotal = cart.reduce((s, x) => s + x.product.price * x.qty, 0);
    if (!code) return;
    try {
      const r = await api("/api/vouchers/validate", { method: "POST", body: JSON.stringify({ code, subtotal }) });
      appliedVoucher = r;
      toast(`Áp dụng mã ${r.code} giảm ${fmt(r.discount)} thành công!`);
      renderCartModal();
    } catch (err) {
      appliedVoucher = { code: "", discount: 0 };
      toast(err.message);
      renderCartModal();
    }
  });

  $("checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!cart.length) return;
    const payMethod = document.querySelector('input[name="co_pay"]:checked').value;
    try {
      const ord = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customer_name: $("co-name").value,
          customer_phone: $("co-phone").value,
          shipping_address: $("co-addr").value,
          payment_method: payMethod,
          voucher_code: appliedVoucher.code,
          items: cart.map((c) => ({ product_id: c.product.id, qty: c.qty }))
        })
      });
      cart = [];
      appliedVoucher = { code: "", discount: 0 };
      updateCartBadge();
      await loadCatalog();

      const qrUrl = `https://img.vietqr.io/image/VCB-1234567890-compact2.png?amount=${ord.total_amount}&addInfo=${encodeURIComponent(ord.order_code)}&accountName=NGUYEN%20VAN%20A`;
      $("cart-step-1").style.display = "none";
      $("cart-step-2").style.display = "block";
      $("cart-step-2").innerHTML = `
        <h2 style="margin-top:0; color:#059669;">Đặt hàng thành công!</h2>
        <p>Mã đơn hàng: <strong>${esc(ord.order_code)}</strong> • Tổng thanh toán: <strong style="color:#4f46e5;">${fmt(ord.total_amount)}</strong></p>
        ${payMethod === "vietqr" ? `<div style="text-align:center; background:#f8fafc; padding:14px; border-radius:12px; border:1px solid #e2e8f0;"><img src="${qrUrl}" alt="VietQR" style="width:190px; margin:0 auto 8px; border-radius:8px;" /><div style="font-size:0.84rem;">Quét VietQR • VCB <b>1234567890</b> • ND: <b>${esc(ord.order_code)}</b></div></div>` : `<p class="muted">Bạn chọn thanh toán khi nhận hàng (COD). Đơn hàng đang chờ xác nhận.</p>`}
        <button id="done-order-btn" class="btn btn-primary btn-full" style="margin-top:14px;" type="button">Tiếp tục mua sắm</button>
      `;
      $("done-order-btn").addEventListener("click", () => $("cart-modal").classList.remove("open"));
    } catch (err) {
      toast(err.message);
    }
  });

  // Admin
  async function loadAdmin() {
    try {
      const data = await api("/api/admin/overview");
      $("adm-login").style.display = "none";
      $("adm-panel").style.display = "block";
      $("k-orders").textContent = data.stats.total_orders || 0;
      $("k-pend").textContent = data.stats.pending_orders || 0;
      $("k-rev").textContent = fmt(data.stats.total_revenue || 0);

      $("adm-orders").innerHTML = data.orders
        .map(
          (o) => `
          <tr>
            <td><strong>${esc(o.order_code)}</strong></td>
            <td><strong>${esc(o.customer_name)}</strong> (${esc(o.customer_phone)})<br /><small class="muted">${esc(o.shipping_address)}</small></td>
            <td>${(o.items || []).map((i) => `${esc(i.product_name)} ×${i.qty}`).join("<br/>")}</td>
            <td>${o.payment_method === "vietqr" ? "VietQR" : "COD"}${o.voucher_code ? `<br/><small>Mã: ${esc(o.voucher_code)}</small>` : ""}</td>
            <td><strong>${fmt(o.total_amount)}</strong></td>
            <td><strong>${esc(o.status)}</strong></td>
            <td>
              <select data-ord-st="${o.id}">
                ${["pending", "confirmed", "shipping", "delivered", "cancelled"].map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
            </td>
          </tr>
        `
        )
        .join("");

      $("adm-orders").querySelectorAll("[data-ord-st]").forEach((sel) => {
        sel.addEventListener("change", async () => {
          await api(`/api/admin/orders/${sel.dataset.ordSt}/status`, { method: "PATCH", body: JSON.stringify({ status: sel.value }) });
          toast("Đã cập nhật trạng thái đơn.");
          loadAdmin();
        });
      });

      $("adm-stock").innerHTML = data.products
        .map((p) => `<tr><td><code>${esc(p.sku)}</code></td><td><strong>${esc(p.name)}</strong></td><td>${esc(p.category_name)}</td><td>${fmt(p.price)}</td><td><strong>${p.stock}</strong></td></tr>`)
        .join("");
    } catch {
      admToken = "";
      localStorage.removeItem(ADM_KEY);
      $("adm-login").style.display = "block";
      $("adm-panel").style.display = "none";
    }
  }

  $("adm-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ username: $("adm-u").value, password: $("adm-p").value }) });
      admToken = r.token;
      localStorage.setItem(ADM_KEY, admToken);
      toast("Đăng nhập quản trị thành công.");
      loadAdmin();
    } catch (err) {
      toast(err.message);
    }
  });
  $("adm-logout").addEventListener("click", () => {
    admToken = "";
    localStorage.removeItem(ADM_KEY);
    $("adm-panel").style.display = "none";
    $("adm-login").style.display = "block";
  });

  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${b.dataset.view}`));
      if (b.dataset.view === "admin" && admToken) loadAdmin();
    });
  });

  document.querySelectorAll("[data-copy-v]").forEach((c) => {
    c.addEventListener("click", () => {
      $("voucher-input").value = c.dataset.copyV;
      toast(`Đã chọn mã ${c.dataset.copyV} — mở giỏ hàng để áp dụng!`);
    });
  });

  $("search-input").addEventListener("input", loadCatalog);
  $("sort-select").addEventListener("change", loadCatalog);
  loadCatalog();
})();
