(function () {
  const el = (id) => document.getElementById(id);
  const fmt = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(n || 0)) + "đ";
  const num = (id) => Math.max(0, parseFloat(el(id).value) || 0);

  const PRESETS = {
    shopee: { fixed: 6.0, pay: 4.91, service: 6.0, label: "Cấu hình mẫu sàn Shopee (tùy chỉnh theo ngành hàng của bạn)" },
    tiktok: { fixed: 5.0, pay: 3.0, service: 5.5, label: "Cấu hình mẫu TikTok Shop (tùy chỉnh theo ngành hàng của bạn)" }
  };

  function update() {
    const cost = num("sp-cost");
    const price = num("sp-price");
    const voucher = num("sp-voucher");
    const pack = num("sp-pack");
    const fixedPct = num("sp-fixed") / 100;
    const payPct = num("sp-pay") / 100;
    const svcPct = num("sp-service") / 100;
    const taxPct = num("sp-tax") / 100;
    const adsPct = num("sp-ads") / 100;
    const retPct = num("sp-return") / 100;
    const targetPct = num("sp-target") / 100;
    const qty = Math.max(1, num("sp-qty"));

    const netRev = Math.max(0, price - voucher);
    const feeFixed = netRev * fixedPct;
    const feePay = netRev * payPct;
    const feeSvc = netRev * svcPct;
    const totalPlatformFee = feeFixed + feePay + feeSvc;
    const taxAmt = netRev * taxPct;
    const adsAmt = netRev * adsPct;
    const retAmt = (cost + pack) * retPct;

    const profit = netRev - cost - pack - totalPlatformFee - taxAmt - adsAmt - retAmt;
    const marginPct = netRev > 0 ? (profit / netRev) * 100 : 0;

    // ROAS hòa vốn = 1 / biên lãi trước Ads
    const profitBeforeAds = netRev - cost - pack - totalPlatformFee - taxAmt - retAmt;
    const preAdsMargin = netRev > 0 ? profitBeforeAds / netRev : 0;
    const breakEvenRoas = preAdsMargin > 0 ? (1 / preAdsMargin) : 0;

    // Giá bán đề xuất để đạt targetPct (sau voucher)
    const variablePct = fixedPct + payPct + svcPct + taxPct + adsPct + targetPct;
    const fixedCost = cost + pack + retAmt;
    const recNetPrice = variablePct < 0.95 ? fixedCost / (1 - variablePct) : 0;
    const recListPrice = recNetPrice > 0 ? Math.ceil((recNetPrice + voucher) / 1000) * 1000 : 0;

    el("sp-profit-val").textContent = (profit < 0 ? "-" : "") + fmt(Math.abs(profit));
    el("sp-profit-val").style.color = profit < 0 ? "#dc2626" : "#0f766e";
    el("sp-margin-badge").textContent = `Biên lãi ${marginPct.toFixed(1)}%`;
    el("sp-month-est").textContent = `Dự kiến ${qty} đơn/tháng: ${profit < 0 ? "Lỗ " : "Lãi "}${fmt(Math.abs(profit * qty))}/tháng`;

    el("sp-roas").textContent = breakEvenRoas > 0 ? `${breakEvenRoas.toFixed(2)}x` : "Lỗ vốn";
    el("sp-rec-price").textContent = recListPrice > 0 ? fmt(recListPrice) : "Không khả thi";

    const rows = [
      ["Doanh thu sau voucher Shop", fmt(netRev), false],
      ["Giá nhập + Đóng gói", "-" + fmt(cost + pack), true],
      [`Tổng phí sàn (${((fixedPct + payPct + svcPct) * 100).toFixed(2)}%)`, "-" + fmt(totalPlatformFee), true],
      [`Thuế HKD (${(taxPct * 100).toFixed(1)}%)`, "-" + fmt(taxAmt), true],
      [`Chi phí Quảng cáo Ads (${(adsPct * 100).toFixed(1)}%)`, "-" + fmt(adsAmt), true],
      [`Dự phòng hoàn hàng (${(retPct * 100).toFixed(1)}%)`, "-" + fmt(retAmt), true],
      ["Tiền sàn đối soát dự kiến (trước Ads & vốn)", fmt(netRev - totalPlatformFee), false]
    ];

    el("sp-tbody").innerHTML = rows
      .map(([k, v, isRed]) => `<tr><td>${k}</td><td style="font-weight:700; ${isRed ? "color:#dc2626;" : ""}">${v}</td></tr>`)
      .join("");
  }

  document.querySelectorAll(".mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const p = PRESETS[btn.dataset.plat];
      if (p) {
        el("sp-fixed").value = p.fixed;
        el("sp-pay").value = p.pay;
        el("sp-service").value = p.service;
        el("sp-plat-sub").textContent = p.label;
      }
      update();
    });
  });

  document.querySelectorAll("input").forEach((inp) => inp.addEventListener("input", update));
  update();
})();
