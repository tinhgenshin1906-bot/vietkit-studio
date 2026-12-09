(function () {
  const BASE_SALARY_CAP = 2340000 * 20; // 46.800.000đ trần BHXH/BHYT
  const REGION_MIN = { 1: 4960000, 2: 4410000, 3: 3860000, 4: 3450000 };

  const BRACKETS_2026 = [
    [10000000, 0.05],
    [30000000, 0.10],
    [60000000, 0.20],
    [100000000, 0.30],
    [Infinity, 0.35]
  ];
  const BRACKETS_2025 = [
    [5000000, 0.05],
    [10000000, 0.10],
    [18000000, 0.15],
    [32000000, 0.20],
    [52000000, 0.25],
    [80000000, 0.30],
    [Infinity, 0.35]
  ];

  let dir = "g2n";
  const el = (id) => document.getElementById(id);
  const fmt = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(n || 0)) + "đ";

  function calcPit(taxable, regime) {
    if (taxable <= 0) return 0;
    const brackets = regime === "2026" ? BRACKETS_2026 : BRACKETS_2025;
    let tax = 0;
    let prev = 0;
    for (const [limit, rate] of brackets) {
      if (taxable <= prev) break;
      const chunk = Math.min(taxable, limit) - prev;
      tax += chunk * rate;
      prev = limit;
    }
    return tax;
  }

  function grossToNet(gross, deps, regime, region, insBaseOverride) {
    const insBase = insBaseOverride !== null ? insBaseOverride : gross;
    const bhxhBase = Math.min(insBase, BASE_SALARY_CAP);
    const bhtnBase = Math.min(insBase, REGION_MIN[region] * 20);

    const bhxh = bhxhBase * 0.08;
    const bhyt = bhxhBase * 0.015;
    const bhtn = bhtnBase * 0.01;
    const totalIns = bhxh + bhyt + bhtn;

    const personalDed = regime === "2026" ? 15500000 : 11000000;
    const depDed = (regime === "2026" ? 6200000 : 4400000) * deps;
    const incomeBeforeTax = gross - totalIns;
    const taxable = Math.max(0, incomeBeforeTax - personalDed - depDed);
    const pit = calcPit(taxable, regime);
    const net = incomeBeforeTax - pit;

    return { gross, bhxh, bhyt, bhtn, totalIns, personalDed, depDed, incomeBeforeTax, taxable, pit, net };
  }

  function netToGross(targetNet, deps, regime, region, insBaseOverride) {
    if (targetNet <= 0) return grossToNet(0, deps, regime, region, insBaseOverride);
    let lo = targetNet;
    let hi = targetNet * 2.2 + 5000000;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      const res = grossToNet(mid, deps, regime, region, insBaseOverride);
      if (res.net < targetNet) lo = mid;
      else hi = mid;
    }
    return grossToNet((lo + hi) / 2, deps, regime, region, insBaseOverride);
  }

  function update() {
    const val = Math.max(0, parseFloat(el("sal-input").value) || 0);
    const regime = el("tax-regime").value;
    const deps = Math.max(0, parseInt(el("dependents").value, 10) || 0);
    const region = parseInt(el("region").value, 10) || 1;
    const isCustom = el("ins-mode").value === "custom";
    el("custom-ins-wrap").style.display = isCustom ? "flex" : "none";
    const insOverride = isCustom ? Math.max(0, parseFloat(el("custom-ins").value) || 0) : null;

    document.querySelectorAll(".mode-tab").forEach((t) => t.classList.toggle("active", t.dataset.dir === dir));
    el("sal-label").textContent = dir === "g2n" ? "Mức lương Gross hàng tháng (VNĐ)" : "Mức lương Net mong muốn (VNĐ)";
    el("res-dir-badge").textContent = dir === "g2n" ? "Gross → Net" : "Net → Gross";
    el("res-regime-sub").textContent = regime === "2026"
      ? "Áp dụng Luật Thuế TNCN mới 2026 (15,5tr / 6,2tr • 5 bậc)"
      : "Áp dụng quy định cũ (11tr / 4,4tr • 7 bậc)";

    const r = dir === "g2n"
      ? grossToNet(val, deps, regime, region, insOverride)
      : netToGross(val, deps, regime, region, insOverride);

    const compareOld = grossToNet(r.gross, deps, "2025", region, insOverride);
    const savedTax = Math.max(0, compareOld.pit - r.pit);

    el("res-main-label").textContent = dir === "g2n" ? "LƯƠNG NET THỰC NHẬN" : "LƯƠNG GROSS TƯƠNG ỨNG";
    el("res-main-val").textContent = fmt(dir === "g2n" ? r.net : r.gross);
    el("res-saving-note").textContent = regime === "2026" && savedTax > 0
      ? `Tiết kiệm ${fmt(savedTax)}/tháng tiền thuế so với biểu thuế cũ!`
      : "";

    const rows = [
      ["Lương Gross", fmt(r.gross), false],
      ["Bảo hiểm xã hội (8%)", "-" + fmt(r.bhxh), true],
      ["Bảo hiểm y tế (1,5%)", "-" + fmt(r.bhyt), true],
      ["Bảo hiểm thất nghiệp (1%)", "-" + fmt(r.bhtn), true],
      ["Thu nhập trước thuế", fmt(r.incomeBeforeTax), false],
      ["Giảm trừ gia cảnh bản thân", "-" + fmt(r.personalDed), false],
      [`Giảm trừ người phụ thuộc (${deps})`, "-" + fmt(r.depDed), false],
      ["Thu nhập chịu thuế TNCN", fmt(r.taxable), false],
      ["Thuế thu nhập cá nhân (TNCN)", "-" + fmt(r.pit), true],
      ["Lương Net thực nhận", fmt(r.net), false]
    ];

    el("res-tbody").innerHTML = rows
      .map(([k, v, isRed]) => `<tr><td>${k}</td><td style="font-weight:700; ${isRed ? "color:#dc2626;" : ""}">${v}</td></tr>`)
      .join("");

    el("b-50").textContent = fmt(r.net * 0.5);
    el("b-30").textContent = fmt(r.net * 0.3);
    el("b-20").textContent = fmt(r.net * 0.2);
  }

  document.querySelectorAll(".mode-tab").forEach((t) => {
    t.addEventListener("click", () => {
      dir = t.dataset.dir;
      update();
    });
  });

  ["sal-input", "tax-regime", "dependents", "ins-mode", "region", "custom-ins"].forEach((id) => {
    el(id).addEventListener("input", update);
    el(id).addEventListener("change", update);
  });

  update();
})();
