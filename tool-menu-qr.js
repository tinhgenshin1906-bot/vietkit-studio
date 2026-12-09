(function () {
  const el = (id) => document.getElementById(id);
  const fmt = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(Number(n) || 0)) + "đ";
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  let items = [
    { name: "Cà phê sữa đá / đen đá", price: 29000 },
    { name: "Bạc xỉu kem béo", price: 35000 },
    { name: "Cà phê muối đặc biệt", price: 38000 },
    { name: "Trà đào cam sả", price: 42000 },
    { name: "Trà sữa Ô Long nướng", price: 45000 },
    { name: "Matcha đá xay kem cheese", price: 52000 },
    { name: "Bánh Croissant bơ tỏi", price: 35000 }
  ];

  function showToast(msg) {
    const t = el("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.remove("show"), 2500);
  }

  function renderInputs() {
    el("menu-rows").innerHTML = items
      .map(
        (it, i) => `
        <div class="item-row" style="grid-template-columns: 1.8fr 1fr auto;" data-idx="${i}">
          <input type="text" class="mn-name" value="${esc(it.name)}" placeholder="Tên món / dịch vụ" />
          <input type="number" class="mn-price" min="0" step="1000" value="${it.price}" placeholder="Giá (đ)" />
          <button type="button" class="btn-icon-remove" data-rm="${i}">×</button>
        </div>
      `
      )
      .join("");

    el("menu-rows").querySelectorAll(".item-row").forEach((row) => {
      const i = Number(row.dataset.idx);
      row.querySelector(".mn-name").addEventListener("input", (e) => { items[i].name = e.target.value; update(); });
      row.querySelector(".mn-price").addEventListener("input", (e) => { items[i].price = Number(e.target.value) || 0; update(); });
      row.querySelector("[data-rm]").addEventListener("click", () => {
        if (items.length <= 1) return;
        items.splice(i, 1);
        renderInputs();
        update();
      });
    });
  }

  function getQrUrl() {
    const acc = el("m-acc").value.trim().replace(/\s+/g, "");
    if (!acc) return "";
    const bank = el("m-bank").value;
    const owner = el("m-owner").value.trim().toUpperCase();
    const p = new URLSearchParams();
    if (owner) p.set("accountName", owner);
    return `https://img.vietqr.io/image/${bank}-${encodeURIComponent(acc)}-compact.png?${p.toString()}`;
  }

  function update() {
    const color = el("m-theme").value;
    el("p-head").style.background = color;
    el("p-shop").textContent = el("m-shop").value.trim() || "MENU CỬA HÀNG";
    el("p-sub").textContent = el("m-sub").value.trim();
    const wifi = el("m-wifi").value.trim();
    el("p-wifi").textContent = wifi ? `Wifi miễn phí: ${wifi}` : "";

    el("p-rows").innerHTML = items
      .map((it) => `<tr><td><strong>${esc(it.name || "Món")}</strong></td><td style="font-weight:700; color:${color};">${fmt(it.price)}</td></tr>`)
      .join("");

    const acc = el("m-acc").value.trim();
    if (acc) {
      el("p-qr-wrap").style.display = "grid";
      el("p-qr-hint").style.display = "none";
      el("p-qr-img").src = getQrUrl();
      el("p-bank").textContent = el("m-bank").value;
      el("p-acc").textContent = acc;
      el("p-owner").textContent = el("m-owner").value.trim().toUpperCase() || "-";
    } else {
      el("p-qr-wrap").style.display = "none";
      el("p-qr-hint").style.display = "block";
    }
  }

  function loadImg(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  async function downloadPoster() {
    const scale = 2;
    const W = 560;
    const pad = 32;
    const color = el("m-theme").value;
    const qrUrl = getQrUrl();
    const qrImg = await loadImg(qrUrl);
    const hasAcc = Boolean(el("m-acc").value.trim());
    const H = 128 + items.length * 36 + (hasAcc ? 176 : 20) + 60;

    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, 108);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "800 24px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    ctx.fillText(el("m-shop").value.trim() || "MENU", W / 2, 48);
    ctx.font = "500 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText(el("m-sub").value.trim(), W / 2, 76);

    let y = 140;
    items.forEach((it) => {
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 15px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillText(it.name || "", pad, y);
      ctx.textAlign = "right";
      ctx.fillStyle = color;
      ctx.font = "700 15px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillText(fmt(it.price), W - pad, y);

      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(pad, y + 10);
      ctx.lineTo(W - pad, y + 10);
      ctx.stroke();
      y += 36;
    });

    if (hasAcc) {
      y += 8;
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(pad, y, W - pad * 2, 152);
      ctx.strokeStyle = "#cbd5e1";
      ctx.strokeRect(pad, y, W - pad * 2, 152);
      if (qrImg) ctx.drawImage(qrImg, pad + 14, y + 14, 124, 124);
      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 14px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillText("Quét mã VietQR thanh toán nhanh", pad + 154, y + 40);
      ctx.font = "500 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillStyle = "#334155";
      ctx.fillText(`Ngân hàng: ${el("m-bank").value}`, pad + 154, y + 68);
      ctx.fillText(`Số tài khoản: ${el("m-acc").value.trim()}`, pad + 154, y + 94);
      ctx.fillText(`Chủ TK: ${el("m-owner").value.trim().toUpperCase() || "-"}`, pad + 154, y + 120);
      y += 168;
    }

    const wifi = el("m-wifi").value.trim();
    if (wifi) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 13px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.fillText(`Wifi miễn phí: ${wifi}`, W / 2, y + 24);
    }

    const a = document.createElement("a");
    a.download = "menu-qr-vietkit.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
    showToast("Đã tải ảnh Poster Menu QR sắc nét!");
  }

  el("add-menu-row").addEventListener("click", () => {
    items.push({ name: "Món mới", price: 35000 });
    renderInputs();
    update();
  });
  ["m-shop", "m-sub", "m-wifi", "m-theme", "m-bank", "m-acc", "m-owner"].forEach((id) => {
    el(id).addEventListener("input", update);
    el(id).addEventListener("change", update);
  });
  el("dl-poster-btn").addEventListener("click", downloadPoster);

  renderInputs();
  update();
})();
