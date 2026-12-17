(function () {
  const TOK_KEY = "vk_techshop_v2_token";
  const CART_KEY = "vk_techshop_v2_cart";
  let token = localStorage.getItem(TOK_KEY) || "";
  let currentUser = null;
  let wishlistIds = [];
  let catalog = { categories: [], products: [], vouchers: [] };
  let activeCat = "";
  let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  let appliedVoucher = null;
  let oauthProviders = { google: { configured: false }, facebook: { configured: false } };
  let activeOAuthProvider = "google";
  let adminData = null;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const vnd = (n) => Number(n || 0).toLocaleString("vi-VN") + "đ";
  const ST_LABEL = { pending: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao", delivered: "Đã giao", cancelled: "Đã hủy" };

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2800);
  }

  async function api(url, options = {}) {
    if (window.VIETKIT_ECOM_V2_DEMO_API) return window.VIETKIT_ECOM_V2_DEMO_API(url, options, token);
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    $("cart-cnt").textContent = cart.reduce((s, i) => s + i.qty, 0);
  }

  function showView(v) {
    document.querySelectorAll(".view").forEach((el) => el.classList.toggle("active", el.id === `view-${v}`));
    document.querySelectorAll(".tab-btn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
    if (v === "account" && currentUser) loadAccountView();
    if (v === "admin") checkAdminView();
  }

  function openModal(id) { $(id).classList.add("open"); }
  function closeModal(id) { $(id).classList.remove("open"); }

  function syncNavUser() {
    if (currentUser) {
      $("open-auth-btn").style.display = "none";
      $("open-account-btn").style.display = "inline-flex";
      const initials = (currentUser.full_name || "U").trim().split(/\s+/).slice(-1)[0][0].toUpperCase();
      $("nav-avatar").textContent = initials;
      $("nav-avatar").style.background = currentUser.avatar_color || "#4f46e5";
      $("nav-username").textContent = currentUser.full_name + (currentUser.auth_provider !== "local" ? ` (${currentUser.auth_provider === "google" ? "G" : "FB"})` : "");
    } else {
      $("open-auth-btn").style.display = "inline-flex";
      $("open-account-btn").style.display = "none";
    }
    $("wish-cnt").textContent = wishlistIds.length;
  }

  async function restoreSession() {
    const qsTok = new URLSearchParams(location.search).get("oauth_token");
    if (qsTok) {
      token = qsTok;
      localStorage.setItem(TOK_KEY, token);
      history.replaceState({}, "", location.pathname);
      toast("Đăng nhập OAuth 2.0 thành công!");
    }
    if (!token) return syncNavUser();
    try {
      const me = await api("/api/auth/me");
      currentUser = me.user;
      wishlistIds = me.wishlist_ids || [];
    } catch {
      token = "";
      currentUser = null;
      wishlistIds = [];
      localStorage.removeItem(TOK_KEY);
    }
    syncNavUser();
  }

  // ==================== CATALOG & STOREFRONT ====================
  async function loadCatalog() {
    catalog = await api("/api/catalog");
    try { oauthProviders = await api("/api/auth/oauth/providers"); } catch {}
    renderCategories();
    renderProducts();
  }

  function renderCategories() {
    $("cat-chips").innerHTML =
      `<button class="chip ${activeCat === "" ? "active" : ""}" data-cat="" type="button">Tất cả (${catalog.products.length})</button>` +
      catalog.categories
        .map((c) => `<button class="chip ${activeCat === String(c.id) ? "active" : ""}" data-cat="${c.id}" type="button">${esc(c.name)}</button>`)
        .join("");
    $("cat-chips").querySelectorAll("[data-cat]").forEach((b) =>
      b.addEventListener("click", () => {
        activeCat = b.dataset.cat;
        renderCategories();
        renderProducts();
      })
    );
  }

  function renderProductCards(targetEl, items) {
    if (!items.length) {
      targetEl.innerHTML = `<div class="card" style="grid-column:1/-1; text-align:center; padding:34px;">Không tìm thấy sản phẩm phù hợp.</div>`;
      return;
    }
    targetEl.innerHTML = items
      .map((p) => {
        const disc = p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
        const liked = wishlistIds.includes(p.id);
        return `
        <article class="p-card">
          <div class="p-thumb" data-detail="${p.id}">
            <img src="${window.getProductImage(p.image_key)}" alt="${esc(p.name)}" />
            ${disc > 0 ? `<span class="p-disc">-${disc}%</span>` : ""}
            <button class="wish-btn ${liked ? "liked" : ""}" data-wish="${p.id}" title="Lưu yêu thích" type="button">${liked ? "♥" : "♡"}</button>
          </div>
          <div class="p-body">
            <div class="p-meta"><span>${esc(p.brand)} • ${esc(p.category_name)}</span><span class="stars">★ ${p.avg_rating} (${p.review_count})</span></div>
            <h3 class="p-name" data-detail="${p.id}">${esc(p.name)}</h3>
            <p class="muted" style="margin:0; font-size:0.8rem; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${esc(p.summary)}</p>
            <div class="price-row">
              <span class="price-now">${vnd(p.price)}</span>
              ${p.compare_price > p.price ? `<span class="price-old">${vnd(p.compare_price)}</span>` : ""}
            </div>
            <div class="p-meta"><span>Kho: <strong>${p.stock}</strong> chiếc</span><span>${p.variants.length} phiên bản</span></div>
            <div class="p-actions">
              <button class="btn btn-outline btn-sm" data-detail="${p.id}" type="button">Chi tiết</button>
              <button class="btn btn-primary btn-sm" data-add="${p.id}" type="button" ${p.stock <= 0 ? "disabled" : ""}>${p.stock > 0 ? "+ Thêm giỏ" : "Hết hàng"}</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    targetEl.querySelectorAll("[data-detail]").forEach((el) => el.addEventListener("click", () => openProductDetail(Number(el.dataset.detail))));
    targetEl.querySelectorAll("[data-add]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = catalog.products.find((x) => x.id === Number(b.dataset.add));
        if (p) addToCart(p, p.variants[0] || "Tiêu chuẩn", 1);
      })
    );
    targetEl.querySelectorAll("[data-wish]").forEach((b) =>
      b.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (!currentUser) {
          toast("Vui lòng đăng nhập để lưu sản phẩm yêu thích!");
          return openAuthTab("login");
        }
        const r = await api("/api/wishlist/toggle", { method: "POST", body: JSON.stringify({ product_id: Number(b.dataset.wish) }) });
        wishlistIds = r.wishlist_ids;
        syncNavUser();
        renderProducts();
        if ($("view-account").classList.contains("active")) renderWishlistTab();
        toast(r.liked ? "Đã thêm vào danh sách yêu thích ♥" : "Đã bỏ khỏi danh sách yêu thích.");
      })
    );
  }

  function renderProducts() {
    const q = ($("search-q").value || "").trim().toLowerCase();
    const sort = $("sort-sel").value;
    let list = catalog.products.filter((p) => {
      if (activeCat && String(p.category_id) !== activeCat) return false;
      if (q && !(p.name + " " + p.brand + " " + p.summary).toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "rating") list.sort((a, b) => b.avg_rating - a.avg_rating);
    renderProductCards($("prod-grid"), list);
  }

  // ==================== PRODUCT DETAIL + VARIANTS + REVIEWS ====================
  async function openProductDetail(id) {
    const data = await api(`/api/products/${id}`);
    const p = data.product;
    let selectedVar = p.variants[0] || "Tiêu chuẩn";
    $("dt-title").textContent = p.name;

    const specsRows = Object.entries(p.specs || {}).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("");
    const reviewsHtml = data.reviews.length
      ? data.reviews.map((r) => `<div class="review-item"><div style="display:flex; justify-content:space-between;"><strong>${esc(r.author_name)}</strong><span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span></div><p style="margin:4px 0 0; font-size:0.84rem;">${esc(r.comment)}</p></div>`).join("")
      : `<p class="muted">Chưa có đánh giá nào — hãy là người đầu tiên nhận xét!</p>`;

    $("detail-body").innerHTML = `
      <div class="detail-grid">
        <div>
          <img class="detail-img" src="${window.getProductImage(p.image_key)}" alt="${esc(p.name)}" />
          <div style="margin-top:12px;">
            <strong style="font-size:0.86rem;">Thông số kỹ thuật nổi bật</strong>
            <table class="spec-tbl">${specsRows || "<tr><td>Bảo hành</td><td>24 tháng chính hãng</td></tr>"}</table>
          </div>
        </div>
        <div>
          <div class="p-meta"><span>Mã SKU: <code>${esc(p.sku)}</code> • ${esc(p.brand)}</span><span class="stars">★ ${p.avg_rating} (${p.review_count} đánh giá)</span></div>
          <div class="price-row" style="margin:8px 0;">
            <span class="price-now" style="font-size:1.5rem;">${vnd(p.price)}</span>
            ${p.compare_price > p.price ? `<span class="price-old">${vnd(p.compare_price)}</span>` : ""}
          </div>
          <p class="muted">${esc(p.summary)}</p>
          <strong style="font-size:0.84rem;">Chọn phiên bản / màu sắc:</strong>
          <div class="variant-list" id="dt-variants">
            ${p.variants.map((v, i) => `<button class="var-chip ${i === 0 ? "active" : ""}" data-var="${esc(v)}" type="button">${esc(v)}</button>`).join("")}
          </div>
          <div style="display:flex; gap:10px; margin:14px 0;">
            <button class="btn btn-primary" style="flex:1;" id="dt-add-cart" type="button" ${p.stock <= 0 ? "disabled" : ""}>+ Thêm vào giỏ hàng</button>
            <button class="btn btn-teal" id="dt-buy-now" type="button" ${p.stock <= 0 ? "disabled" : ""}>Mua ngay</button>
          </div>
          <div style="border-top:1px solid var(--border); padding-top:12px; margin-top:12px;">
            <h4 style="margin:0 0 8px;">Đánh giá từ khách hàng (${data.reviews.length})</h4>
            <div style="max-height:175px; overflow-y:auto;">${reviewsHtml}</div>
            <form id="review-form" style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--border);">
              <div style="display:flex; gap:8px; align-items:center; margin-bottom:6px;">
                <strong style="font-size:0.8rem;">Viết đánh giá của bạn:</strong>
                <select id="rv-rating" style="padding:4px 8px; font-size:0.8rem;">
                  <option value="5">5 ★ Rất hài lòng</option><option value="4">4 ★ Tốt</option><option value="3">3 ★ Bình thường</option><option value="2">2 ★ Tạm ổn</option><option value="1">1 ★ Kém</option>
                </select>
              </div>
              <div style="display:flex; gap:8px;">
                <input id="rv-comment" class="input" style="flex:1;" placeholder="${currentUser ? "Chia sẻ trải nghiệm sử dụng thực tế..." : "Đăng nhập để gửi đánh giá..."}" required />
                <button class="btn btn-primary btn-sm" type="submit">Gửi</button>
              </div>
            </form>
          </div>
        </div>
      </div>`;

    $("dt-variants").querySelectorAll("[data-var]").forEach((b) =>
      b.addEventListener("click", () => {
        selectedVar = b.dataset.var;
        $("dt-variants").querySelectorAll("[data-var]").forEach((x) => x.classList.toggle("active", x === b));
      })
    );
    $("dt-add-cart").addEventListener("click", () => { addToCart(p, selectedVar, 1); closeModal("detail-modal"); });
    $("dt-buy-now").addEventListener("click", () => { addToCart(p, selectedVar, 1); closeModal("detail-modal"); openCartModal(); });
    $("review-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!currentUser) { toast("Vui lòng đăng nhập để gửi đánh giá sản phẩm."); return openAuthTab("login"); }
      try {
        await api(`/api/products/${p.id}/reviews`, { method: "POST", body: JSON.stringify({ rating: Number($("rv-rating").value), comment: $("rv-comment").value }) });
        toast("Cảm ơn bạn đã gửi đánh giá!");
        await loadCatalog();
        openProductDetail(p.id);
      } catch (err) { toast(err.message); }
    });
    openModal("detail-modal");
  }

  // ==================== CART & CHECKOUT ====================
  function addToCart(p, variant, qty) {
    const idx = cart.findIndex((i) => i.product_id === p.id && i.variant === variant);
    if (idx >= 0) cart[idx].qty = Math.min(p.stock, cart[idx].qty + qty);
    else cart.push({ product_id: p.id, name: p.name, price: p.price, image_key: p.image_key, variant, qty });
    saveCart();
    toast(`Đã thêm "${p.name}" (${variant}) vào giỏ!`);
  }

  function renderCartModal() {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    if (!cart.length) {
      $("cart-items-list").innerHTML = `<p class="muted" style="padding:18px; text-align:center; background:#f8fafc; border-radius:10px;">Giỏ hàng đang trống — hãy chọn sản phẩm từ cửa hàng!</p>`;
    } else {
      $("cart-items-list").innerHTML = cart
        .map(
          (i, idx) => `
          <div style="display:flex; gap:10px; align-items:center; padding:8px 0; border-bottom:1px solid var(--border);">
            <img src="${window.getProductImage(i.image_key)}" style="width:54px; height:38px; object-fit:cover; border-radius:6px;" />
            <div style="flex:1; min-width:0;">
              <strong style="font-size:0.83rem; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(i.name)}</strong>
              <small class="muted">${esc(i.variant)} • ${vnd(i.price)}</small>
            </div>
            <div style="display:flex; align-items:center; gap:4px;">
              <button class="btn btn-secondary btn-sm" data-cdec="${idx}" type="button">-</button>
              <strong style="min-width:20px; text-align:center;">${i.qty}</strong>
              <button class="btn btn-secondary btn-sm" data-cinc="${idx}" type="button">+</button>
            </div>
          </div>`
        )
        .join("");
      $("cart-items-list").querySelectorAll("[data-cdec]").forEach((b) =>
        b.addEventListener("click", () => {
          const idx = Number(b.dataset.cdec);
          if (cart[idx].qty <= 1) cart.splice(idx, 1);
          else cart[idx].qty--;
          appliedVoucher = null;
          saveCart();
          renderCartModal();
        })
      );
      $("cart-items-list").querySelectorAll("[data-cinc]").forEach((b) =>
        b.addEventListener("click", () => {
          cart[Number(b.dataset.cinc)].qty++;
          appliedVoucher = null;
          saveCart();
          renderCartModal();
        })
      );
    }

    $("voucher-quick-chips").innerHTML = catalog.vouchers
      .map((v) => `<button class="var-chip" data-pick-vc="${esc(v.code)}" title="${esc(v.title)}" type="button">${esc(v.code)}</button>`)
      .join("");
    $("voucher-quick-chips").querySelectorAll("[data-pick-vc]").forEach((b) =>
      b.addEventListener("click", () => { $("ck-voucher").value = b.dataset.pickVc; applyVoucher(); })
    );

    const shipMethod = $("ck-ship").value;
    const shipFee = !cart.length ? 0 : shipMethod === "express" ? 55000 : subtotal >= 800000 ? 0 : 30000;
    const disc = appliedVoucher ? appliedVoucher.discount : 0;
    const total = Math.max(0, subtotal - disc + shipFee);
    $("cart-summary-box").innerHTML = `
      <div style="display:flex; justify-content:space-between;"><span>Tạm tính:</span><strong>${vnd(subtotal)}</strong></div>
      <div style="display:flex; justify-content:space-between; color:var(--success);"><span>Giảm giá Voucher ${appliedVoucher ? `(${appliedVoucher.code})` : ""}:</span><strong>- ${vnd(disc)}</strong></div>
      <div style="display:flex; justify-content:space-between;"><span>Phí vận chuyển:</span><strong>${shipFee === 0 ? "Miễn phí" : vnd(shipFee)}</strong></div>
      <div style="display:flex; justify-content:space-between; font-size:1.08rem; color:var(--primary); border-top:1px dashed #cbd5e1; margin-top:6px; padding-top:6px;"><span>TỔNG THANH TOÁN:</span><strong>${vnd(total)}</strong></div>`;
  }

  function openCartModal() {
    $("cart-stage-form").style.display = "grid";
    $("cart-stage-done").style.display = "none";
    if (currentUser) {
      if (!$("ck-name").value) $("ck-name").value = currentUser.full_name || "";
      if (!$("ck-phone").value) $("ck-phone").value = currentUser.phone || "";
      if (!$("ck-email").value) $("ck-email").value = currentUser.email || "";
      if (!$("ck-addr").value) $("ck-addr").value = currentUser.default_address || "";
    }
    renderCartModal();
    openModal("cart-modal");
  }

  async function applyVoucher() {
    const code = $("ck-voucher").value.trim().toUpperCase();
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    if (!code) { appliedVoucher = null; $("voucher-msg").textContent = ""; return renderCartModal(); }
    try {
      const r = await api("/api/vouchers/validate", { method: "POST", body: JSON.stringify({ code, subtotal }) });
      appliedVoucher = r;
      $("voucher-msg").style.color = "#15803d";
      $("voucher-msg").textContent = `✓ Đã áp dụng ${r.code}: giảm ${vnd(r.discount)}`;
    } catch (err) {
      appliedVoucher = null;
      $("voucher-msg").style.color = "#dc2626";
      $("voucher-msg").textContent = err.message;
    }
    renderCartModal();
  }

  $("apply-voucher-btn").addEventListener("click", applyVoucher);
  $("ck-ship").addEventListener("change", renderCartModal);
  $("checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!cart.length) return toast("Giỏ hàng đang trống!");
    try {
      const r = await api("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((i) => ({ product_id: i.product_id, qty: i.qty, variant: i.variant })),
          customer_name: $("ck-name").value,
          customer_phone: $("ck-phone").value,
          customer_email: $("ck-email").value,
          shipping_address: $("ck-addr").value,
          shipping_method: $("ck-ship").value,
          payment_method: $("ck-pay").value,
          voucher_code: appliedVoucher ? appliedVoucher.code : "",
          note: $("ck-note").value
        })
      });
      cart = [];
      appliedVoucher = null;
      saveCart();
      await loadCatalog();
      $("cart-stage-form").style.display = "none";
      $("cart-stage-done").style.display = "block";
      $("cart-stage-done").innerHTML = `
        <span class="badge b-delivered" style="font-size:0.85rem; padding:6px 14px;">ĐẶT HÀNG THÀNH CÔNG</span>
        <h3 style="margin:10px 0 4px;">Mã đơn hàng: <code style="color:var(--primary);">${esc(r.order_code)}</code></h3>
        <p class="muted">Tổng thanh toán: <strong style="color:var(--primary); font-size:1.1rem;">${vnd(r.total_amount)}</strong> (${r.payment_method === "vietqr" ? "Chuyển khoản VietQR" : "Thanh toán COD khi nhận hàng"})</p>
        ${r.payment_method === "vietqr" ? `<div style="margin:14px auto; max-width:260px; padding:12px; border:1px solid var(--border); border-radius:12px;"><img src="${r.qr_url}" alt="VietQR" style="width:100%; border-radius:8px;"/><small class="muted">Quét mã VietQR bằng ứng dụng Ngân hàng</small></div>` : ""}
        <div style="display:flex; justify-content:center; gap:10px; margin-top:14px;">
          <button class="btn btn-primary" id="done-to-orders" type="button">Xem trạng thái đơn hàng</button>
          <button class="btn btn-secondary" data-close="cart-modal" type="button">Tiếp tục mua sắm</button>
        </div>`;
      $("done-to-orders").addEventListener("click", () => {
        closeModal("cart-modal");
        if (currentUser) showView("account");
        else { $("lookup-q").value = r.order_code; showView("lookup"); runLookup(); }
      });
      $("cart-stage-done").querySelector("[data-close]")?.addEventListener("click", () => closeModal("cart-modal"));
    } catch (err) { toast(err.message); }
  });

  // ==================== AUTHENTICATION + OAUTH 2.0 + FORGOT OTP ====================
  function openAuthTab(tab) {
    document.querySelectorAll(".auth-pane").forEach((p) => (p.style.display = p.id === `authtab-${tab}` ? "block" : "none"));
    $("auth-tabs").querySelectorAll("[data-authtab]").forEach((b) => b.classList.toggle("active", b.dataset.authtab === tab));
    $("auth-modal-title").textContent = tab === "register" ? "Đăng Ký Thành Viên Mới" : tab === "forgot" ? "Khôi Phục Mật Khẩu (OTP)" : "Đăng Nhập TechShop Pro";
    openModal("auth-modal");
  }
  $("auth-tabs").querySelectorAll("[data-authtab]").forEach((b) => b.addEventListener("click", () => openAuthTab(b.dataset.authtab)));
  $("toggle-lg-pw").addEventListener("click", () => {
    const inp = $("lg-pass");
    inp.type = inp.type === "password" ? "text" : "password";
    $("toggle-lg-pw").textContent = inp.type === "password" ? "Hiện" : "Ẩn";
  });

  // Password strength meter
  $("rg-pass").addEventListener("input", () => {
    const v = $("rg-pass").value;
    let score = 0;
    if (v.length >= 6) score++;
    if (/[A-Z]/.test(v) || /[0-9]/.test(v)) score++;
    if (v.length >= 10 && /[^a-zA-Z0-9]/.test(v)) score++;
    const map = [["0%", "#e2e8f0", "chưa nhập"], ["35%", "#ef4444", "Yếu"], ["70%", "#f59e0b", "Trung bình"], ["100%", "#16a34a", "Mạnh"]];
    const [w, bg, txt] = v ? map[Math.max(1, score)] : map[0];
    $("pw-bar").style.width = w;
    $("pw-bar").style.background = bg;
    $("pw-hint").textContent = "Độ mạnh mật khẩu: " + txt;
  });

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ identifier: $("lg-id").value, password: $("lg-pass").value }) });
      token = r.token;
      localStorage.setItem(TOK_KEY, token);
      await restoreSession();
      closeModal("auth-modal");
      toast(`Chào mừng ${currentUser.full_name} quay lại!`);
      renderProducts();
      if (currentUser.role === "admin") showView("admin");
    } catch (err) { toast(err.message); }
  });

  $("register-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("rg-pass").value !== $("rg-confirm").value) return toast("Mật khẩu xác nhận không khớp!");
    try {
      const r = await api("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ full_name: $("rg-name").value, email: $("rg-email").value, phone: $("rg-phone").value, password: $("rg-pass").value })
      });
      token = r.token;
      localStorage.setItem(TOK_KEY, token);
      await restoreSession();
      closeModal("auth-modal");
      $("register-form").reset();
      toast(`Đăng ký thành công! Xin chào ${currentUser.full_name}.`);
      renderProducts();
    } catch (err) { toast(err.message); }
  });

  // Google & Facebook OAuth 2.0 (Live redirect if .env configured, else interactive OAuth Sandbox Picker)
  function triggerOAuth(provider) {
    if (oauthProviders[provider] && oauthProviders[provider].configured && !window.VIETKIT_ECOM_V2_DEMO_API) {
      window.location.href = `/api/auth/oauth/${provider}`;
      return;
    }
    activeOAuthProvider = provider;
    const isG = provider === "google";
    $("oauth-title").textContent = isG ? "Đăng nhập bằng Google (OAuth 2.0 Sandbox)" : "Đăng nhập bằng Facebook (OAuth 2.0 Sandbox)";
    $("oauth-desc").textContent = isG
      ? "Chọn tài khoản Google bên dưới để đăng nhập ngay (khi triển khai thật chỉ cần điền GOOGLE_CLIENT_ID vào file .env):"
      : "Chọn tài khoản Facebook bên dưới để đăng nhập ngay (khi triển khai thật chỉ cần điền FACEBOOK_APP_ID vào file .env):";
    const presets = isG
      ? [{ name: "Trần Hoàng Minh", email: "minh.nguyen@gmail.com", color: "#ea4335" }, { name: "Nguyễn Gia Hân", email: "giahan.dev@gmail.com", color: "#0284c7" }]
      : [{ name: "Phạm Thảo Lan", email: "lan.pham@facebook.com", color: "#1877f2" }, { name: "Đỗ Quốc Bảo", email: "quocbao.fb@facebook.com", color: "#2563eb" }];
    $("oauth-presets").innerHTML = presets
      .map((p) => `<button class="oauth-acct-btn" data-oa-name="${esc(p.name)}" data-oa-email="${esc(p.email)}" type="button"><span class="avatar-badge" style="background:${p.color}; width:36px; height:36px;">${p.name[0]}</span><div><strong>${esc(p.name)}</strong><div class="muted">${esc(p.email)}</div></div></button>`)
      .join("");
    $("oauth-presets").querySelectorAll("[data-oa-email]").forEach((b) =>
      b.addEventListener("click", () => completeOAuthSandbox(b.dataset.oaName, b.dataset.oaEmail))
    );
    openModal("oauth-modal");
  }

  async function completeOAuthSandbox(fullName, email) {
    try {
      const r = await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: activeOAuthProvider, full_name: fullName, email }) });
      token = r.token;
      localStorage.setItem(TOK_KEY, token);
      await restoreSession();
      closeModal("oauth-modal");
      closeModal("auth-modal");
      toast(`Đăng nhập bằng ${activeOAuthProvider === "google" ? "Google" : "Facebook"} thành công!`);
      renderProducts();
    } catch (err) { toast(err.message); }
  }

  $("btn-oauth-google").addEventListener("click", () => triggerOAuth("google"));
  $("btn-oauth-facebook").addEventListener("click", () => triggerOAuth("facebook"));
  $("oauth-custom-form").addEventListener("submit", (e) => {
    e.preventDefault();
    completeOAuthSandbox($("oa-name").value, $("oa-email").value);
    $("oauth-custom-form").reset();
  });

  // Forgot Password OTP
  $("forgot-req-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: $("fg-email").value }) });
      $("fg-step2").style.display = "block";
      $("fg-demo-otp-box").innerHTML = `<strong>Chế độ Demo / Dev:</strong> Mã OTP của bạn là <strong style="font-size:1.05rem;">${esc(r.demo_otp)}</strong> (hiệu lực 10 phút).`;
      $("fg-otp").value = r.demo_otp;
      toast("Đã gửi mã OTP 6 số!");
    } catch (err) { toast(err.message); }
  });

  $("forgot-reset-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ email: $("fg-email").value, otp: $("fg-otp").value, new_password: $("fg-newpass").value }) });
      toast(r.message);
      $("fg-step2").style.display = "none";
      $("lg-id").value = $("fg-email").value;
      $("lg-pass").value = $("fg-newpass").value;
      openAuthTab("login");
    } catch (err) { toast(err.message); }
  });

  // ==================== ACCOUNT CENTER & LOOKUP ====================
  function renderOrderCards(targetEl, orders, allowCancel) {
    if (!orders.length) {
      targetEl.innerHTML = `<p class="muted" style="padding:18px; background:#f8fafc; border-radius:10px;">Chưa có đơn hàng nào.</p>`;
      return;
    }
    const steps = ["pending", "confirmed", "shipping", "delivered"];
    targetEl.innerHTML = orders
      .map((o) => {
        const sIdx = steps.indexOf(o.status);
        return `
        <div class="card" style="margin-bottom:12px; padding:15px;">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; align-items:center;">
            <div><strong>Mã đơn: <code>${esc(o.order_code)}</code></strong> • <small class="muted">${esc(o.created_at || "")}</small></div>
            <span class="badge b-${esc(o.status)}">${ST_LABEL[o.status] || o.status}</span>
          </div>
          ${o.status !== "cancelled" ? `<div class="step-track">${steps.map((st, idx) => `<div class="step-node ${idx <= sIdx ? "done" : ""}">${idx + 1}. ${ST_LABEL[st]}</div>`).join("")}</div>` : ""}
          <div style="font-size:0.84rem; margin:8px 0;">
            ${(o.items || []).map((it) => `<div>• ${esc(it.product_name)} ${it.variant_label ? `<em>(${esc(it.variant_label)})</em>` : ""} × <strong>${it.qty}</strong> — ${vnd(it.line_total)}</div>`).join("")}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-top:8px; border-top:1px dashed var(--border);">
            <div>Tổng: <strong style="color:var(--primary);">${vnd(o.total_amount)}</strong> <small class="muted">(${o.payment_method === "vietqr" ? "VietQR" : "COD"})</small></div>
            <div style="display:flex; gap:6px;">
              ${o.payment_method === "vietqr" && o.status === "pending" ? `<a class="btn btn-outline btn-sm" href="${o.qr_url}" target="_blank" rel="noopener">Mở mã VietQR</a>` : ""}
              ${allowCancel && o.status === "pending" ? `<button class="btn btn-danger btn-sm" data-cancel-ord="${o.id}" type="button">Hủy đơn</button>` : ""}
            </div>
          </div>
        </div>`;
      })
      .join("");
    targetEl.querySelectorAll("[data-cancel-ord]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Bạn chắc chắn muốn hủy đơn hàng này? Tồn kho sẽ được hoàn lại tự động.")) return;
        try {
          await api(`/api/orders/${b.dataset.cancelOrd}/cancel`, { method: "PATCH" });
          toast("Đã hủy đơn hàng và hoàn tồn kho!");
          await loadCatalog();
          loadAccountView();
        } catch (err) { toast(err.message); }
      })
    );
  }

  async function loadAccountView() {
    if (!currentUser) return openAuthTab("login");
    $("acct-avatar").textContent = (currentUser.full_name || "U")[0].toUpperCase();
    $("acct-avatar").style.background = currentUser.avatar_color || "#4f46e5";
    $("acct-name").textContent = currentUser.full_name;
    $("acct-provider-badge").textContent = currentUser.auth_provider === "google" ? "Google OAuth" : currentUser.auth_provider === "facebook" ? "Facebook OAuth" : "Tài khoản Email";
    $("acct-provider-badge").className = `badge b-${currentUser.auth_provider}`;
    $("pf-email").value = currentUser.email || "";
    $("pf-name").value = currentUser.full_name || "";
    $("pf-phone").value = currentUser.phone || "";
    $("pf-addr").value = currentUser.default_address || "";
    $("pw-oauth-note").textContent = currentUser.auth_provider !== "local"
      ? `Tài khoản của bạn đăng nhập qua ${currentUser.auth_provider.toUpperCase()}. Bạn vẫn có thể đặt thêm mật khẩu cục bộ để đăng nhập bằng Email.`
      : "Nhập mật khẩu hiện tại và mật khẩu mới để cập nhật.";
    $("old-pw-wrap").style.display = currentUser.auth_provider === "local" ? "block" : "none";

    const orders = await api("/api/my-orders");
    renderOrderCards($("my-orders-list"), orders, true);
    renderWishlistTab();
  }

  function renderWishlistTab() {
    const items = catalog.products.filter((p) => wishlistIds.includes(p.id));
    renderProductCards($("wishlist-grid"), items);
  }

  $("acct-menu").querySelectorAll("[data-atab]").forEach((b) =>
    b.addEventListener("click", () => {
      $("acct-menu").querySelectorAll("[data-atab]").forEach((x) => x.classList.toggle("active", x === b));
      document.querySelectorAll(".acct-pane").forEach((p) => (p.style.display = p.id === `atab-${b.dataset.atab}` ? "block" : "none"));
    })
  );
  $("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = await api("/api/auth/profile", { method: "PUT", body: JSON.stringify({ full_name: $("pf-name").value, phone: $("pf-phone").value, default_address: $("pf-addr").value }) });
    currentUser = r.user;
    syncNavUser();
    toast("Đã lưu thông tin cá nhân & địa chỉ mặc định!");
  });
  $("change-pw-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("cp-new").value !== $("cp-confirm").value) return toast("Mật khẩu xác nhận không khớp!");
    try {
      await api("/api/auth/change-password", { method: "PUT", body: JSON.stringify({ old_password: $("cp-old").value, new_password: $("cp-new").value }) });
      $("change-pw-form").reset();
      toast("Đã cập nhật mật khẩu thành công!");
    } catch (err) { toast(err.message); }
  });
  function doLogout() {
    token = "";
    currentUser = null;
    wishlistIds = [];
    localStorage.removeItem(TOK_KEY);
    syncNavUser();
    renderProducts();
    showView("store");
    toast("Đã đăng xuất khỏi hệ thống.");
  }
  $("acct-logout-btn").addEventListener("click", doLogout);

  async function runLookup() {
    const list = await api(`/api/orders/lookup?q=${encodeURIComponent($("lookup-q").value)}`);
    renderOrderCards($("lookup-res"), list, false);
  }
  $("lookup-form").addEventListener("submit", (e) => { e.preventDefault(); runLookup(); });

  // ==================== ADMIN CONSOLE + CANVAS CHARTS + CRUD + CSV ====================
  async function checkAdminView() {
    if (currentUser && currentUser.role === "admin") {
      $("adm-login-card").style.display = "none";
      $("adm-dashboard").style.display = "block";
      await loadAdminOverview();
    } else {
      $("adm-login-card").style.display = "block";
      $("adm-dashboard").style.display = "none";
    }
  }

  $("adm-login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ username: $("al-user").value, password: $("al-pass").value }) });
      token = r.token;
      localStorage.setItem(TOK_KEY, token);
      await restoreSession();
      toast("Đăng nhập Quản trị viên thành công!");
      checkAdminView();
    } catch (err) { toast(err.message); }
  });
  $("adm-logout-btn").addEventListener("click", doLogout);

  function drawDailyChart(points) {
    const cvs = $("chart-daily");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);
    const pad = { t: 26, r: 18, b: 36, l: 64 };
    const maxV = Math.max(1000000, ...points.map((p) => p.amount));
    const chartW = W - pad.l - pad.r;
    const chartH = H - pad.t - pad.b;

    ctx.strokeStyle = "#e2e8f0";
    ctx.fillStyle = "#64748b";
    ctx.font = "12px Be Vietnam Pro, sans-serif";
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (chartH * i) / 4;
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      const val = Math.round(((4 - i) / 4) * maxV / 1000000 * 10) / 10;
      ctx.fillText(val + "tr", 8, y + 4);
    }

    const barW = Math.min(48, (chartW / points.length) * 0.56);
    points.forEach((p, idx) => {
      const x = pad.l + (idx + 0.5) * (chartW / points.length) - barW / 2;
      const h = (p.amount / maxV) * chartH;
      const y = pad.t + chartH - h;
      const g = ctx.createLinearGradient(0, y, 0, pad.t + chartH);
      g.addColorStop(0, "#4f46e5");
      g.addColorStop(1, "#06b6d4");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, Math.max(4, h), [6, 6, 0, 0]);
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.textAlign = "center";
      ctx.fillText(p.label, x + barW / 2, H - 12);
      if (p.amount > 0) {
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 11px Be Vietnam Pro, sans-serif";
        ctx.fillText((p.amount / 1000000).toFixed(1) + "tr", x + barW / 2, y - 6);
        ctx.font = "12px Be Vietnam Pro, sans-serif";
      }
      ctx.textAlign = "left";
    });
  }

  async function loadAdminOverview() {
    adminData = await api("/api/admin/overview");
    $("ak-rev").textContent = vnd(adminData.kpi.revenue);
    $("ak-pend").textContent = adminData.kpi.pending_orders;
    $("ak-ord").textContent = adminData.kpi.total_orders;
    $("ak-cust").textContent = adminData.kpi.total_customers;

    drawDailyChart(adminData.charts.daily);
    const totalCat = Math.max(1, adminData.charts.categories.reduce((s, c) => s + Number(c.amount || 0), 0));
    $("chart-cats").innerHTML = adminData.charts.categories
      .map((c) => {
        const pct = Math.round((Number(c.amount || 0) / totalCat) * 100);
        return `<div style="margin-bottom:12px;"><div style="display:flex; justify-content:space-between; font-size:0.83rem; margin-bottom:4px;"><strong>${esc(c.label)}</strong><span>${vnd(c.amount)} (${pct}%)</span></div><div style="height:9px; background:#e2e8f0; border-radius:99px; overflow:hidden;"><div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#4f46e5,#0d9488);"></div></div></div>`;
      })
      .join("");

    renderAdminOrders();
    renderAdminProducts();
    renderAdminVouchers();
    renderAdminCustomers();
  }

  function renderAdminOrders() {
    const f = $("adm-ord-filter").value;
    const list = f ? adminData.orders.filter((o) => o.status === f) : adminData.orders;
    $("adm-orders-body").innerHTML = list
      .map(
        (o) => `<tr>
          <td><strong><code>${esc(o.order_code)}</code></strong><br/><small class="muted">${esc(o.created_at || "")}</small></td>
          <td><strong>${esc(o.customer_name)}</strong><br/><small class="muted">${esc(o.customer_phone)}</small></td>
          <td style="font-size:0.78rem;">${(o.items || []).map((i) => `${esc(i.product_name)} ×${i.qty}`).join("<br/>")}</td>
          <td>${o.payment_method === "vietqr" ? "VietQR" : "COD"}</td>
          <td class="num"><strong>${vnd(o.total_amount)}</strong></td>
          <td><span class="badge b-${o.status}">${ST_LABEL[o.status]}</span></td>
          <td>
            <select data-ord-st="${o.id}" style="padding:5px 7px; font-size:0.78rem;">
              ${Object.entries(ST_LABEL).map(([k, lb]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${lb}</option>`).join("")}
            </select>
          </td>
        </tr>`
      )
      .join("");
    $("adm-orders-body").querySelectorAll("[data-ord-st]").forEach((sel) =>
      sel.addEventListener("change", async () => {
        await api(`/api/admin/orders/${sel.dataset.ordSt}/status`, { method: "PATCH", body: JSON.stringify({ status: sel.value }) });
        toast("Đã cập nhật trạng thái đơn hàng!");
        await loadAdminOverview();
        await loadCatalog();
      })
    );
  }
  $("adm-ord-filter").addEventListener("change", renderAdminOrders);

  function renderAdminProducts() {
    $("pe-cat").innerHTML = adminData.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
    $("adm-prods-body").innerHTML = adminData.products
      .map(
        (p) => `<tr>
          <td><code>${esc(p.sku)}</code></td>
          <td><div style="display:flex; align-items:center; gap:8px;"><img src="${window.getProductImage(p.image_key)}" style="width:44px; height:30px; object-fit:cover; border-radius:5px;" /><div><strong>${esc(p.name)}</strong><br/><small class="muted">${esc(p.brand)}</small></div></div></td>
          <td>${esc(p.category_name)}</td>
          <td class="num"><strong>${vnd(p.price)}</strong></td>
          <td class="num">${p.stock}</td>
          <td style="white-space:nowrap;">
            <button class="btn btn-outline btn-sm" data-edit-p="${p.id}" type="button">Sửa</button>
            <button class="btn btn-danger btn-sm" data-del-p="${p.id}" type="button">Xóa</button>
          </td>
        </tr>`
      )
      .join("");
    $("adm-prods-body").querySelectorAll("[data-edit-p]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = adminData.products.find((x) => x.id === Number(b.dataset.editP));
        if (!p) return;
        $("pe-title").textContent = "Chỉnh Sửa Sản Phẩm";
        $("pe-id").value = p.id;
        $("pe-sku").value = p.sku; $("pe-sku").disabled = true;
        $("pe-cat").value = p.category_id;
        $("pe-name").value = p.name;
        $("pe-brand").value = p.brand;
        $("pe-img").value = p.image_key;
        $("pe-price").value = p.price;
        $("pe-compare").value = p.compare_price;
        $("pe-stock").value = p.stock;
        $("pe-vars").value = (p.variants || []).join(", ");
        $("pe-summary").value = p.summary;
        openModal("prod-edit-modal");
      })
    );
    $("adm-prods-body").querySelectorAll("[data-del-p]").forEach((b) =>
      b.addEventListener("click", async () => {
        if (!confirm("Xóa sản phẩm này khỏi cửa hàng?")) return;
        await api(`/api/admin/products/${b.dataset.delP}`, { method: "DELETE" });
        toast("Đã xóa sản phẩm!");
        await loadAdminOverview();
        await loadCatalog();
      })
    );
  }

  $("btn-add-prod").addEventListener("click", () => {
    $("pe-title").textContent = "Thêm Sản Phẩm Mới";
    $("prod-edit-form").reset();
    $("pe-id").value = "";
    $("pe-sku").disabled = false;
    openModal("prod-edit-modal");
  });

  $("prod-edit-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = $("pe-id").value;
    const payload = {
      sku: $("pe-sku").value, category_id: Number($("pe-cat").value), name: $("pe-name").value, brand: $("pe-brand").value,
      image_key: $("pe-img").value, price: Number($("pe-price").value), compare_price: Number($("pe-compare").value) || 0,
      stock: Number($("pe-stock").value), variants: $("pe-vars").value, summary: $("pe-summary").value
    };
    try {
      if (id) await api(`/api/admin/products/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      else await api("/api/admin/products", { method: "POST", body: JSON.stringify(payload) });
      closeModal("prod-edit-modal");
      toast(id ? "Đã cập nhật sản phẩm!" : "Đã thêm sản phẩm mới!");
      await loadAdminOverview();
      await loadCatalog();
    } catch (err) { toast(err.message); }
  });

  function renderAdminVouchers() {
    $("adm-vouchers-body").innerHTML = adminData.vouchers
      .map(
        (v) => `<tr>
          <td><strong><code>${esc(v.code)}</code></strong></td>
          <td>${esc(v.title)}</td>
          <td>${v.discount_type === "percent" ? v.discount_value + "%" : vnd(v.discount_value)}</td>
          <td class="num">${vnd(v.min_order)}</td>
          <td>${v.is_active ? '<span class="badge b-delivered">Đang mở</span>' : '<span class="badge b-cancelled">Tạm tắt</span>'}</td>
          <td><button class="btn btn-outline btn-sm" data-tog-vc="${v.id}" type="button">${v.is_active ? "Tắt" : "Bật"}</button></td>
        </tr>`
      )
      .join("");
    $("adm-vouchers-body").querySelectorAll("[data-tog-vc]").forEach((b) =>
      b.addEventListener("click", async () => {
        await api(`/api/admin/vouchers/${b.dataset.togVc}/toggle`, { method: "PATCH" });
        toast("Đã đổi trạng thái mã giảm giá!");
        await loadAdminOverview();
        await loadCatalog();
      })
    );
  }

  $("adm-voucher-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/admin/vouchers", {
        method: "POST",
        body: JSON.stringify({ code: $("vc-code").value, title: $("vc-title").value, discount_type: $("vc-type").value, discount_value: Number($("vc-val").value), min_order: Number($("vc-min").value), max_discount: Number($("vc-max").value) })
      });
      $("adm-voucher-form").reset();
      toast("Đã tạo mã giảm giá mới!");
      await loadAdminOverview();
      await loadCatalog();
    } catch (err) { toast(err.message); }
  });

  function renderAdminCustomers() {
    $("adm-custs-body").innerHTML = adminData.customers
      .map(
        (c) => `<tr>
          <td><strong>${esc(c.full_name)}</strong><br/><small class="muted">${esc(c.phone || "Chưa có SĐT")}</small></td>
          <td>${esc(c.email)}<br/><small class="muted">@${esc(c.username)}</small></td>
          <td><span class="badge b-${c.auth_provider}">${c.auth_provider.toUpperCase()}</span></td>
          <td>${c.role === "admin" ? "<strong>Admin</strong>" : "Khách hàng"}</td>
          <td class="num">${c.order_count}</td>
          <td class="num"><strong>${vnd(c.total_spent)}</strong></td>
        </tr>`
      )
      .join("");
  }

  $("export-csv-btn").addEventListener("click", () => {
    if (!adminData) return;
    const rows = [["MaDon", "NgayTao", "KhachHang", "SDT", "ThanhToan", "Voucher", "TongTien", "TrangThai"]];
    adminData.orders.forEach((o) => rows.push([o.order_code, o.created_at, o.customer_name, o.customer_phone, o.payment_method, o.voucher_code, o.total_amount, ST_LABEL[o.status]]));
    const csv = "\uFEFF" + rows.map((r) => r.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `TechShop_DonHang_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast("Đã xuất file báo cáo CSV (mở trực tiếp bằng Excel)!");
  });

  $("adm-tabs").querySelectorAll("[data-admtab]").forEach((b) =>
    b.addEventListener("click", () => {
      $("adm-tabs").querySelectorAll("[data-admtab]").forEach((x) => x.classList.toggle("active", x === b));
      document.querySelectorAll(".adm-pane").forEach((p) => (p.style.display = p.id === `admtab-${b.dataset.admtab}` ? "block" : "none"));
      if (b.dataset.admtab === "overview" && adminData) drawDailyChart(adminData.charts.daily);
    })
  );

  // ==================== GLOBAL NAVIGATION & GUIDE TABS ====================
  document.querySelectorAll(".tab-btn[data-view]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
  document.querySelectorAll("[data-jump-view]").forEach((b) => b.addEventListener("click", () => showView(b.dataset.jumpView)));
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  $("brand-home").addEventListener("click", () => showView("store"));
  $("hero-explore").addEventListener("click", () => $("prod-grid").scrollIntoView({ behavior: "smooth" }));
  $("open-cart-btn").addEventListener("click", openCartModal);
  $("open-auth-btn").addEventListener("click", () => openAuthTab("login"));
  $("open-account-btn").addEventListener("click", () => showView("account"));
  $("search-q").addEventListener("input", renderProducts);
  $("sort-sel").addEventListener("change", renderProducts);

  $("guide-tabs").querySelectorAll("[data-gtab]").forEach((b) =>
    b.addEventListener("click", () => {
      $("guide-tabs").querySelectorAll("[data-gtab]").forEach((x) => x.classList.toggle("active", x === b));
      document.querySelectorAll(".guide-pane").forEach((p) => (p.style.display = p.id === `gtab-${b.dataset.gtab}` ? "block" : "none"));
    })
  );
  $("guide-try-auth").addEventListener("click", () => openAuthTab("login"));
  $("guide-try-admin").addEventListener("click", () => showView("admin"));

  saveCart();
  restoreSession().then(loadCatalog);
})();
