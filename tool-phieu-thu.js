(function () {
  const STORAGE_KEY = "vietkit_phieuthu_v1";

  const BANKS = [
    { id: "VCB", name: "Vietcombank" },
    { id: "TCB", name: "Techcombank" },
    { id: "MB", name: "MB Bank" },
    { id: "BIDV", name: "BIDV" },
    { id: "ICB", name: "VietinBank" },
    { id: "ACB", name: "ACB" },
    { id: "VPB", name: "VPBank" },
    { id: "TPB", name: "TPBank" },
    { id: "STB", name: "Sacombank" },
    { id: "VBA", name: "Agribank" },
    { id: "SHB", name: "SHB" },
    { id: "VIB", name: "VIB" },
    { id: "HDB", name: "HDBank" },
    { id: "OCB", name: "OCB" },
    { id: "MSB", name: "MSB" },
    { id: "LPB", name: "LPBank" },
    { id: "EIB", name: "Eximbank" },
    { id: "SEAB", name: "SeABank" },
    { id: "SCB", name: "SCB" },
    { id: "NAB", name: "Nam A Bank" },
    { id: "CAKE", name: "CAKE by VPBank" },
    { id: "TIMO", name: "Timo by BVBank" }
  ];

  const DEFAULT_SHOP_ITEMS = [
    { name: "Sản phẩm mẫu 1", qty: 1, price: 150000 },
    { name: "Sản phẩm mẫu 2", qty: 2, price: 85000 }
  ];

  const el = (id) => document.getElementById(id);
  const toastEl = el("toast");

  let mode = "rent";
  let shopItems = JSON.parse(JSON.stringify(DEFAULT_SHOP_ITEMS));

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function formatVnd(n) {
    return new Intl.NumberFormat("vi-VN").format(Math.round(n || 0)) + "đ";
  }

  function num(id) {
    const v = parseFloat(el(id).value);
    return Number.isFinite(v) ? v : 0;
  }

  function removeVietnameseTones(str) {
    return (str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .replace(/[^a-zA-Z0-9\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function populateBanks() {
    const select = el("bank-id");
    select.innerHTML = BANKS.map((b) => `<option value="${b.id}">${b.name} (${b.id})</option>`).join("");
  }

  function getBankName(id) {
    const found = BANKS.find((b) => b.id === id);
    return found ? found.name : id;
  }

  function renderShopInputs() {
    const container = el("shop-items-list");
    container.innerHTML = shopItems
      .map(
        (item, idx) => `
        <div class="item-row" data-idx="${idx}">
          <input type="text" class="shop-name" value="${escapeHtml(item.name)}" placeholder="Tên mặt hàng" />
          <input type="number" class="shop-qty" min="1" value="${item.qty}" placeholder="SL" />
          <input type="number" class="shop-price" min="0" step="1000" value="${item.price}" placeholder="Đơn giá" />
          <button type="button" class="btn-icon-remove" data-remove="${idx}" aria-label="Xóa dòng">×</button>
        </div>
      `
      )
      .join("");

    container.querySelectorAll(".item-row").forEach((row) => {
      const idx = Number(row.dataset.idx);
      row.querySelector(".shop-name").addEventListener("input", (e) => {
        shopItems[idx].name = e.target.value;
        updateAll();
      });
      row.querySelector(".shop-qty").addEventListener("input", (e) => {
        shopItems[idx].qty = Math.max(1, parseFloat(e.target.value) || 1);
        updateAll();
      });
      row.querySelector(".shop-price").addEventListener("input", (e) => {
        shopItems[idx].price = Math.max(0, parseFloat(e.target.value) || 0);
        updateAll();
      });
      row.querySelector("[data-remove]").addEventListener("click", () => {
        if (shopItems.length <= 1) return;
        shopItems.splice(idx, 1);
        renderShopInputs();
        updateAll();
      });
    });
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function computeBillData() {
    const houseName = el("house-name").value.trim() || "Phiếu thanh toán";
    const billMonth = el("bill-month").value.trim() || "";
    const roomLabel = el("room-label").value.trim() || (mode === "rent" ? "Phòng" : "Đơn hàng");
    const tenantName = el("tenant-name").value.trim() || "Quý khách";
    const note = el("bill-note").value.trim();

    const rows = [];
    let total = 0;

    if (mode === "rent") {
      const roomPrice = Math.max(0, num("room-price"));
      if (roomPrice > 0) {
        rows.push({ label: "Tiền thuê phòng", detail: "", amount: roomPrice });
        total += roomPrice;
      }

      const elecOld = Math.max(0, num("elec-old"));
      const elecNew = Math.max(0, num("elec-new"));
      const elecRate = Math.max(0, num("elec-rate"));
      const elecUsed = Math.max(0, elecNew - elecOld);
      const elecAmt = elecUsed * elecRate;
      if (elecAmt > 0 || elecUsed > 0) {
        rows.push({
          label: "Tiền điện",
          detail: `${elecNew} - ${elecOld} = ${elecUsed} kWh × ${formatVnd(elecRate)}`,
          amount: elecAmt
        });
        total += elecAmt;
      }

      const waterMode = el("water-mode").value;
      if (waterMode === "meter") {
        const wOld = Math.max(0, num("water-old"));
        const wNew = Math.max(0, num("water-new"));
        const wRate = Math.max(0, num("water-rate"));
        const wUsed = Math.max(0, wNew - wOld);
        const wAmt = wUsed * wRate;
        if (wAmt > 0 || wUsed > 0) {
          rows.push({
            label: "Tiền nước",
            detail: `${wNew} - ${wOld} = ${wUsed} m³ × ${formatVnd(wRate)}`,
            amount: wAmt
          });
          total += wAmt;
        }
      } else {
        const people = Math.max(1, num("water-people"));
        const wRate = Math.max(0, num("water-per-person"));
        const wAmt = people * wRate;
        if (wAmt > 0) {
          rows.push({
            label: "Tiền nước (khoán)",
            detail: `${people} người × ${formatVnd(wRate)}`,
            amount: wAmt
          });
          total += wAmt;
        }
      }

      const wifi = Math.max(0, num("fee-wifi"));
      const trash = Math.max(0, num("fee-trash"));
      const parking = Math.max(0, num("fee-parking"));
      const other = Math.max(0, num("fee-other"));
      const discount = Math.max(0, num("fee-discount"));

      if (wifi > 0) {
        rows.push({ label: "Internet / Wifi", detail: "", amount: wifi });
        total += wifi;
      }
      if (trash > 0) {
        rows.push({ label: "Rác / Vệ sinh chung", detail: "", amount: trash });
        total += trash;
      }
      if (parking > 0) {
        rows.push({ label: "Phí gửi xe", detail: "", amount: parking });
        total += parking;
      }
      if (other > 0) {
        rows.push({ label: "Phụ thu khác", detail: "", amount: other });
        total += other;
      }
      if (discount > 0) {
        rows.push({ label: "Giảm trừ / Đã đặt cọc", detail: "", amount: -discount });
        total = Math.max(0, total - discount);
      }
    } else {
      shopItems.forEach((item) => {
        const lineAmt = Math.max(0, item.qty * item.price);
        rows.push({
          label: item.name || "Mặt hàng",
          detail: `${item.qty} × ${formatVnd(item.price)}`,
          amount: lineAmt
        });
        total += lineAmt;
      });
      const ship = Math.max(0, num("shop-ship"));
      const discount = Math.max(0, num("shop-discount"));
      if (ship > 0) {
        rows.push({ label: "Phí giao hàng", detail: "", amount: ship });
        total += ship;
      }
      if (discount > 0) {
        rows.push({ label: "Giảm giá", detail: "", amount: -discount });
        total = Math.max(0, total - discount);
      }
    }

    const bankId = el("bank-id").value;
    const bankAcc = el("bank-acc").value.trim().replace(/\s+/g, "");
    const bankOwner = removeVietnameseTones(el("bank-owner").value).toUpperCase();
    const autoMemo = removeVietnameseTones(
      mode === "rent" ? `${roomLabel} ${billMonth}` : `TT ${roomLabel} ${tenantName}`
    ).slice(0, 48);
    const bankMemo = removeVietnameseTones(el("bank-memo").value) || autoMemo;

    let qrUrl = "";
    if (bankAcc) {
      const params = new URLSearchParams({
        amount: String(Math.round(total)),
        addInfo: bankMemo
      });
      if (bankOwner) params.set("accountName", bankOwner);
      qrUrl = `https://img.vietqr.io/image/${bankId}-${encodeURIComponent(bankAcc)}-compact.png?${params.toString()}`;
    }

    return {
      mode,
      houseName,
      billMonth,
      roomLabel,
      tenantName,
      note,
      rows,
      total: Math.round(total),
      bankId,
      bankName: getBankName(bankId),
      bankAcc,
      bankOwner,
      bankMemo,
      qrUrl
    };
  }

  function saveState() {
    const state = {
      mode,
      houseName: el("house-name").value,
      billMonth: el("bill-month").value,
      roomLabel: el("room-label").value,
      tenantName: el("tenant-name").value,
      roomPrice: el("room-price").value,
      elecOld: el("elec-old").value,
      elecNew: el("elec-new").value,
      elecRate: el("elec-rate").value,
      waterMode: el("water-mode").value,
      waterOld: el("water-old").value,
      waterNew: el("water-new").value,
      waterRate: el("water-rate").value,
      waterPeople: el("water-people").value,
      waterPerPerson: el("water-per-person").value,
      feeWifi: el("fee-wifi").value,
      feeTrash: el("fee-trash").value,
      feeParking: el("fee-parking").value,
      feeOther: el("fee-other").value,
      feeDiscount: el("fee-discount").value,
      shopShip: el("shop-ship").value,
      shopDiscount: el("shop-discount").value,
      shopItems,
      bankId: el("bank-id").value,
      bankAcc: el("bank-acc").value,
      bankOwner: el("bank-owner").value,
      bankMemo: el("bank-memo").value,
      billNote: el("bill-note").value
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.mode) mode = s.mode;
      const map = {
        "house-name": s.houseName,
        "bill-month": s.billMonth,
        "room-label": s.roomLabel,
        "tenant-name": s.tenantName,
        "room-price": s.roomPrice,
        "elec-old": s.elecOld,
        "elec-new": s.elecNew,
        "elec-rate": s.elecRate,
        "water-mode": s.waterMode,
        "water-old": s.waterOld,
        "water-new": s.waterNew,
        "water-rate": s.waterRate,
        "water-people": s.waterPeople,
        "water-per-person": s.waterPerPerson,
        "fee-wifi": s.feeWifi,
        "fee-trash": s.feeTrash,
        "fee-parking": s.feeParking,
        "fee-other": s.feeOther,
        "fee-discount": s.feeDiscount,
        "shop-ship": s.shopShip,
        "shop-discount": s.shopDiscount,
        "bank-id": s.bankId,
        "bank-acc": s.bankAcc,
        "bank-owner": s.bankOwner,
        "bank-memo": s.bankMemo,
        "bill-note": s.billNote
      };
      Object.entries(map).forEach(([id, val]) => {
        if (val !== undefined && el(id)) el(id).value = val;
      });
      if (Array.isArray(s.shopItems) && s.shopItems.length) {
        shopItems = s.shopItems;
      }
    } catch {
      // Dùng mặc định nếu lỗi JSON
    }
  }

  function syncVisibility() {
    document.querySelectorAll(".mode-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.mode === mode);
    });
    el("rent-fields").style.display = mode === "rent" ? "block" : "none";
    el("shop-fields").style.display = mode === "shop" ? "block" : "none";
    el("room-label-text").textContent = mode === "rent" ? "Số phòng" : "Mã đơn hàng";

    const isMeter = el("water-mode").value === "meter";
    el("water-meter-group").style.display = isMeter ? "grid" : "none";
    el("water-person-group").style.display = isMeter ? "none" : "grid";
  }

  function updateAll() {
    syncVisibility();
    saveState();

    const data = computeBillData();
    const today = new Date().toLocaleDateString("vi-VN");

    el("pv-house").textContent = data.houseName;
    const prefix = data.mode === "rent" ? "PHIẾU BÁO TIỀN PHÒNG" : "HÓA ĐƠN THANH TOÁN";
    el("pv-title-sub").textContent = data.billMonth ? `${prefix} • ${data.billMonth}` : prefix;
    el("pv-room-badge").textContent = data.roomLabel;
    el("pv-tenant").textContent = data.tenantName;
    el("pv-date").textContent = `Ngày lập: ${today}`;

    el("pv-rows").innerHTML = data.rows
      .map(
        (r) => `
        <tr>
          <td>
            <strong>${escapeHtml(r.label)}</strong>
            ${r.detail ? `<span class="receipt-detail">${escapeHtml(r.detail)}</span>` : ""}
          </td>
          <td style="font-weight: 600; ${r.amount < 0 ? "color:#dc2626;" : ""}">
            ${r.amount < 0 ? "-" : ""}${formatVnd(Math.abs(r.amount))}
          </td>
        </tr>
      `
      )
      .join("");

    el("pv-total").textContent = formatVnd(data.total);
    el("pv-note").textContent = data.note;

    const qrBox = el("pv-qr-box");
    const qrEmpty = el("pv-qr-empty");
    if (data.bankAcc) {
      qrBox.style.display = "grid";
      if (qrEmpty) qrEmpty.style.display = "none";
      el("pv-qr-img").src = data.qrUrl;
      el("pv-bank-name").textContent = data.bankName;
      el("pv-bank-acc").textContent = data.bankAcc;
      el("pv-bank-owner").textContent = data.bankOwner || "(Chưa nhập tên chủ TK)";
      el("pv-bank-memo").textContent = data.bankMemo;
    } else {
      qrBox.style.display = "none";
      if (qrEmpty) qrEmpty.style.display = "block";
    }
  }

  function buildZaloMessage(data) {
    const lines = [
      `${data.houseName.toUpperCase()} — ${data.mode === "rent" ? "PHIẾU TIỀN PHÒNG" : "HÓA ĐƠN"} ${data.billMonth}`,
      `Phòng/Đơn: ${data.roomLabel} | Khách: ${data.tenantName}`,
      "------------------------------"
    ];
    data.rows.forEach((r) => {
      const sign = r.amount < 0 ? "-" : "";
      const detailStr = r.detail ? ` (${r.detail})` : "";
      lines.push(`• ${r.label}${detailStr}: ${sign}${formatVnd(Math.abs(r.amount))}`);
    });
    lines.push("------------------------------");
    lines.push(`TỔNG CỘNG: ${formatVnd(data.total)}`);
    if (data.bankAcc) {
      lines.push("");
      lines.push("Thông tin chuyển khoản:");
      lines.push(`- Ngân hàng: ${data.bankName}`);
      lines.push(`- STK: ${data.bankAcc}`);
      if (data.bankOwner) lines.push(`- Chủ TK: ${data.bankOwner}`);
      lines.push(`- Nội dung: ${data.bankMemo}`);
    }
    if (data.note) {
      lines.push("");
      lines.push(data.note);
    }
    return lines.join("\n");
  }

  function loadImageCors(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function exportReceiptPng() {
    const data = computeBillData();
    const scale = 2;
    const width = 540;
    const pad = 28;
    const qrImg = data.qrUrl ? await loadImageCors(data.qrUrl) : null;

    // Tính chiều cao động theo số dòng
    let rowHeightSum = 0;
    data.rows.forEach((r) => {
      rowHeightSum += r.detail ? 44 : 30;
    });
    const qrBlockHeight = data.bankAcc ? 180 : 0;
    const noteHeight = data.note ? 44 : 14;
    const height = 136 + 44 + rowHeightSum + 78 + qrBlockHeight + noteHeight + 36;

    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    // Nền ngoài trắng sạch
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Header gradient
    const grad = ctx.createLinearGradient(0, 0, width, 108);
    grad.addColorStop(0, "#0f766e");
    grad.addColorStop(1, "#047857");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, 104);

    // Tiêu đề header
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 22px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    ctx.fillText(data.houseName, pad, 44);

    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "500 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    const sub = (data.mode === "rent" ? "PHIẾU BÁO TIỀN PHÒNG" : "HÓA ĐƠN THANH TOÁN") + (data.billMonth ? ` • ${data.billMonth}` : "");
    ctx.fillText(sub, pad, 70);

    // Badge phòng
    ctx.font = "700 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    const badgeW = Math.min(180, ctx.measureText(data.roomLabel).width + 26);
    drawRoundedRect(ctx, width - pad - badgeW, 30, badgeW, 30, 15);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(data.roomLabel, width - pad - badgeW / 2, 50);
    ctx.textAlign = "left";

    // Meta khách hàng
    let y = 132;
    ctx.fillStyle = "#475569";
    ctx.font = "500 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    ctx.fillText(`Khách hàng: ${data.tenantName}`, pad, y);
    ctx.textAlign = "right";
    ctx.fillText(`Ngày lập: ${new Date().toLocaleDateString("vi-VN")}`, width - pad, y);
    ctx.textAlign = "left";

    y += 14;
    ctx.strokeStyle = "#cbd5e1";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Tiêu đề bảng
    y += 24;
    ctx.fillStyle = "#64748b";
    ctx.font = "700 11px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    ctx.fillText("KHOẢN MỤC", pad, y);
    ctx.textAlign = "right";
    ctx.fillText("THÀNH TIỀN", width - pad, y);
    ctx.textAlign = "left";

    y += 10;
    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();

    // Các dòng chi tiết
    data.rows.forEach((r) => {
      y += 24;
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 14px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillText(r.label, pad, y);

      ctx.textAlign = "right";
      ctx.fillStyle = r.amount < 0 ? "#dc2626" : "#0f172a";
      ctx.fillText(`${r.amount < 0 ? "-" : ""}${formatVnd(Math.abs(r.amount))}`, width - pad, y);
      ctx.textAlign = "left";

      if (r.detail) {
        y += 17;
        ctx.fillStyle = "#64748b";
        ctx.font = "400 12px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
        ctx.fillText(r.detail, pad, y);
      }

      y += 8;
      ctx.strokeStyle = "#f1f5f9";
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(width - pad, y);
      ctx.stroke();
    });

    // Hộp tổng cộng
    y += 18;
    drawRoundedRect(ctx, pad, y, width - pad * 2, 52, 12);
    ctx.fillStyle = "#f0fdfa";
    ctx.fill();
    ctx.strokeStyle = "#99f6e4";
    ctx.stroke();

    ctx.fillStyle = "#115e59";
    ctx.font = "700 14px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    ctx.fillText("TỔNG CẦN THANH TOÁN", pad + 16, y + 31);

    ctx.textAlign = "right";
    ctx.fillStyle = "#0f766e";
    ctx.font = "800 22px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    ctx.fillText(formatVnd(data.total), width - pad - 16, y + 33);
    ctx.textAlign = "left";

    y += 68;

    // Hộp VietQR
    if (data.bankAcc) {
      drawRoundedRect(ctx, pad, y, width - pad * 2, 160, 12);
      ctx.fillStyle = "#f8fafc";
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.stroke();

      if (qrImg) {
        drawRoundedRect(ctx, pad + 12, y + 12, 136, 136, 8);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.drawImage(qrImg, pad + 16, y + 16, 128, 128);
      } else {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "500 12px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
        ctx.fillText("QR thanh toán", pad + 32, y + 84);
      }

      const tx = pad + 164;
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillText("Quét mã VietQR để chuyển khoản", tx, y + 34);

      ctx.fillStyle = "#334155";
      ctx.font = "500 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillText(`Ngân hàng: ${data.bankName}`, tx, y + 60);
      ctx.fillText(`STK: ${data.bankAcc}`, tx, y + 84);
      ctx.fillText(`Chủ TK: ${data.bankOwner || "-"}`, tx, y + 108);
      ctx.fillText(`Nội dung: ${data.bankMemo}`, tx, y + 132);

      y += 176;
    }

    // Ghi chú
    if (data.note) {
      ctx.fillStyle = "#64748b";
      ctx.font = "400 12px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(data.note.slice(0, 78), width / 2, y + 18);
      ctx.textAlign = "left";
    }

    const fileSlug = removeVietnameseTones(`${data.roomLabel}-${data.billMonth || "phieu-thu"}`)
      .toLowerCase()
      .replace(/\s+/g, "-");
    const link = document.createElement("a");
    link.download = `${fileSlug || "phieu-thu-vietqr"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Đã tải ảnh PNG phiếu thu — sẵn sàng gửi Zalo!");
  }

  // Khởi tạo
  populateBanks();
  loadState();
  renderShopInputs();
  updateAll();

  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      mode = tab.dataset.mode;
      updateAll();
    });
  });

  document.querySelectorAll("input, select, textarea").forEach((input) => {
    if (input.closest("#shop-items-list")) return;
    input.addEventListener("input", updateAll);
    input.addEventListener("change", updateAll);
  });

  el("add-shop-item-btn").addEventListener("click", () => {
    shopItems.push({ name: "Mặt hàng mới", qty: 1, price: 50000 });
    renderShopInputs();
    updateAll();
  });

  el("download-png-btn").addEventListener("click", exportReceiptPng);

  el("copy-zalo-btn").addEventListener("click", async () => {
    const msg = buildZaloMessage(computeBillData());
    try {
      await navigator.clipboard.writeText(msg);
      showToast("Đã copy nội dung phiếu thu — chỉ cần dán vào Zalo!");
    } catch {
      showToast("Trình duyệt không hỗ trợ copy tự động.");
    }
  });

  el("reset-btn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });
})();
