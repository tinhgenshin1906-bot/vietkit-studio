(function () {
  const cfg = window.VIETKIT_CONFIG;
  if (!cfg) return;

  const grid = document.getElementById("product-grid");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const modalBackdrop = document.getElementById("checkout-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalBadge = document.getElementById("modal-badge");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalPaymentSection = document.getElementById("modal-payment-section");
  const modalQrImg = document.getElementById("modal-qr-img");
  const modalAccNo = document.getElementById("modal-acc-no");
  const modalAccName = document.getElementById("modal-acc-name");
  const modalAmount = document.getElementById("modal-amount");
  const modalOrderCode = document.getElementById("modal-order-code");
  const copyAmountBtn = document.getElementById("copy-amount-btn");
  const orderForm = document.getElementById("order-confirm-form");
  const buyerEmail = document.getElementById("buyer-email");
  const buyerNote = document.getElementById("buyer-note");
  const modalSubmitBtn = document.getElementById("modal-submit-btn");
  const modalCopyOrderBtn = document.getElementById("modal-copy-order-btn");
  const footerEmailLink = document.getElementById("footer-email-link");
  const toastEl = document.getElementById("toast");

  if (footerEmailLink) {
    footerEmailLink.href = `mailto:${cfg.contactEmail}`;
    footerEmailLink.textContent = cfg.contactEmail;
  }

  let currentProduct = null;
  let currentOrderCode = "";

  function formatVnd(n) {
    return new Intl.NumberFormat("vi-VN").format(n) + "đ";
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function buildOrderCode(prefix) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `VK${prefix}${rand}`;
  }

  function buildVietQrUrl(amount, addInfo) {
    const b = cfg.bank;
    const params = new URLSearchParams({
      amount: String(amount),
      addInfo: addInfo,
      accountName: b.accountName
    });
    return `https://img.vietqr.io/image/${b.id}-${b.accountNo}-compact2.png?${params.toString()}`;
  }

  function renderProducts(filter = "all") {
    if (!grid) return;
    const items = cfg.products.filter((p) => filter === "all" || p.category === filter);
    grid.innerHTML = items
      .map((p) => {
        const isLive = p.status === "available";
        const badgeClass = isLive ? "badge-live" : "badge-soon";
        const btnText = isLive ? "Đặt ngay (VietQR)" : "Đăng ký nhận tin mở bán";
        const btnClass = isLive ? "btn-primary" : "btn-secondary";
        const listHtml = p.deliverables.map((d) => `<li>${d}</li>`).join("");

        return `
          <article class="card">
            <span class="badge ${badgeClass}">${p.badge}</span>
            <h3>${p.title}</h3>
            <p>${p.summary}</p>
            <ul class="card-list">${listHtml}</ul>
            <div class="card-footer">
              <div class="price-wrap">
                <span class="price-now">${formatVnd(p.price)}</span>
                ${p.comparePrice ? `<span class="price-old">${formatVnd(p.comparePrice)}</span>` : ""}
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end;">
                ${p.demoUrl ? `<a class="btn btn-soft btn-sm" href="${p.demoUrl}" target="_blank" rel="noopener">Live Demo</a>` : ""}
                <button class="btn ${btnClass} btn-sm" type="button" data-product-id="${p.id}">
                  ${btnText}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-product-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const product = cfg.products.find((x) => x.id === btn.dataset.productId);
        if (product) openModal(product);
      });
    });
  }

  function openModal(product) {
    currentProduct = product;
    currentOrderCode = buildOrderCode(product.code);
    const isLive = product.status === "available";

    modalTitle.textContent = product.title;
    modalDesc.textContent = isLive
      ? "Quét mã VietQR hoặc gửi Email mô tả yêu cầu trước để chốt phạm vi bàn giao."
      : "Sản phẩm đang được kiểm thử đóng gói lần cuối trong tuần này. Để lại Email để nhận thông báo & mức giá ưu đãi ngay khi mở bán (chưa cần thanh toán trước).";

    modalBadge.textContent = isLive ? "Thanh toán VietQR trực tiếp" : "Đăng ký nhận tin mở bán";
    modalBadge.className = `badge ${isLive ? "badge-live" : "badge-soon"}`;
    modalPaymentSection.style.display = isLive ? "block" : "none";
    modalSubmitBtn.textContent = isLive ? "Mở Email xác nhận đơn hàng" : "Gửi Email đăng ký nhận tin";

    if (isLive) {
      modalAccNo.textContent = cfg.bank.accountNo;
      modalAccName.textContent = cfg.bank.accountName;
      modalAmount.textContent = formatVnd(product.price);
      modalOrderCode.textContent = currentOrderCode;

      modalQrImg.onerror = () => {
        modalQrImg.onerror = null;
        modalQrImg.src = cfg.bank.fallbackQr;
      };
      modalQrImg.src = buildVietQrUrl(product.price, currentOrderCode);
    }

    modalBackdrop.classList.add("open");
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
  }

  function buildOrderText() {
    const emailVal = (buyerEmail.value || "").trim() || "(chưa nhập)";
    const noteVal = (buyerNote.value || "").trim() || "Không có ghi chú thêm";
    const isLive = currentProduct && currentProduct.status === "available";

    if (isLive) {
      return [
        `Xin chào ${cfg.brandName},`,
        `Tôi muốn đặt: ${currentProduct.title}`,
        `- Mã đơn hàng: ${currentOrderCode}`,
        `- Giá gói: ${formatVnd(currentProduct.price)}`,
        `- Email nhận bàn giao: ${emailVal}`,
        `- Yêu cầu / Ghi chú: ${noteVal}`,
        "",
        "Vui lòng xác nhận và phản hồi giúp tôi qua Email này."
      ].join("\n");
    }

    return [
      `Xin chào ${cfg.brandName},`,
      `Tôi muốn đăng ký nhận thông báo mở bán sản phẩm: ${currentProduct.title}`,
      `- Email của tôi: ${emailVal}`,
      `- Ghi chú: ${noteVal}`
    ].join("\n");
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProducts(btn.dataset.filter);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        showToast("Đã sao chép: " + target.textContent.trim());
      } catch {
        showToast("Không thể sao chép tự động, vui lòng bôi đen để copy.");
      }
    });
  });

  if (copyAmountBtn) {
    copyAmountBtn.addEventListener("click", async () => {
      if (!currentProduct) return;
      try {
        await navigator.clipboard.writeText(String(currentProduct.price));
        showToast("Đã sao chép số tiền: " + currentProduct.price);
      } catch {
        showToast("Không thể sao chép tự động.");
      }
    });
  }

  if (modalCopyOrderBtn) {
    modalCopyOrderBtn.addEventListener("click", async () => {
      if (!currentProduct) return;
      try {
        await navigator.clipboard.writeText(buildOrderText());
        showToast("Đã copy nội dung đơn hàng — dán gửi tới " + cfg.contactEmail);
      } catch {
        showToast("Không thể sao chép tự động.");
      }
    });
  }

  if (orderForm) {
    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!currentProduct) return;
      const isLive = currentProduct.status === "available";
      const subject = isLive
        ? `[${currentOrderCode}] Đặt hàng ${currentProduct.title}`
        : `[Đăng ký mở bán] ${currentProduct.title}`;
      const body = buildOrderText();
      window.location.href = `mailto:${encodeURIComponent(cfg.contactEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast("Đã mở ứng dụng Email với nội dung điền sẵn.");
    });
  }

  renderProducts("all");

  // Hỗ trợ deep-link ?buy=PRODUCT_ID từ Live Demo / Free Tools để mở thẳng VietQR Checkout
  const buyParam = new URLSearchParams(window.location.search).get("buy");
  if (buyParam) {
    const target = cfg.products.find((p) => p.id.toLowerCase() === buyParam.toLowerCase());
    if (target) openModal(target);
  }
})();
