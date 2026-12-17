(function () {
  const ADM_KEY = "vk_exam_adm_tok";
  let admToken = localStorage.getItem(ADM_KEY) || "";
  let activeExam = null;
  let activeQuestions = [];
  let answers = {};
  let timerId = null;
  let remainingSec = 0;
  let totalSec = 0;
  let tabWarnings = 0;
  let inExam = false;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  async function api(url, options = {}) {
    if (window.VIETKIT_EXAM_DEMO_API) return window.VIETKIT_EXAM_DEMO_API(url, options);
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (admToken) headers.Authorization = `Bearer ${admToken}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    return data;
  }

  function showView(v) {
    document.querySelectorAll(".view").forEach((x) => x.classList.toggle("active", x.id === `view-${v}`));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === v));
  }

  async function loadExams() {
    const list = await api("/api/exams");
    $("exams-grid").innerHTML = list
      .map(
        (e) => `
        <article class="exam-card">
          <span class="badge b-blue">${esc(e.subject)} • ${esc(e.exam_code)}</span>
          <h3>${esc(e.title)}</h3>
          <p class="muted" style="margin:0;">${esc(e.description)}</p>
          <div class="exam-meta">
            <span>${e.question_count} câu hỏi</span>
            <span>${e.duration_minutes} phút</span>
            <span>Đạt ≥ ${e.pass_score}đ</span>
          </div>
          <button class="btn btn-primary btn-full" data-start="${e.id}" type="button" style="margin-top:auto;">Vào phòng thi ngay</button>
        </article>
      `
      )
      .join("");
    $("exams-grid").querySelectorAll("[data-start]").forEach((b) => {
      b.addEventListener("click", () => startExam(Number(b.dataset.start)));
    });
  }

  async function startExam(examId) {
    const name = $("stu-name").value.trim();
    if (!name) return toast("Vui lòng nhập họ tên thí sinh trước khi thi.");
    const data = await api(`/api/exams/${examId}/questions`);
    activeExam = data.exam;
    activeQuestions = data.questions.slice();
    if ($("chk-shuffle") && $("chk-shuffle").checked) {
      for (let i = activeQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [activeQuestions[i], activeQuestions[j]] = [activeQuestions[j], activeQuestions[i]];
      }
    }
    answers = {};
    tabWarnings = 0;
    totalSec = activeExam.duration_minutes * 60;
    remainingSec = totalSec;
    inExam = true;

    $("rm-title").textContent = `${activeExam.exam_code} — ${activeExam.title}`;
    $("rm-student").textContent = `Thí sinh: ${name} (${$("stu-code").value.trim() || "Tự do"})`;
    $("rm-warnings").textContent = "0";
    renderQuestions();
    renderTimer();
    clearInterval(timerId);
    timerId = setInterval(() => {
      remainingSec--;
      renderTimer();
      if (remainingSec <= 0) submitExam(true);
    }, 1000);
    showView("room");
  }

  function renderTimer() {
    const m = String(Math.floor(Math.max(0, remainingSec) / 60)).padStart(2, "0");
    const s = String(Math.max(0, remainingSec) % 60).padStart(2, "0");
    $("rm-timer").textContent = `${m}:${s}`;
  }

  function renderQuestions() {
    $("questions-wrap").innerHTML = activeQuestions
      .map(
        (q, i) => `
        <div class="q-card" id="qcard-${q.id}">
          <div class="q-title">Câu ${i + 1}: ${esc(q.question_text)}</div>
          <div class="opts">
            ${["A", "B", "C", "D"]
              .map((k) => {
                const txt = q["opt_" + k.toLowerCase()];
                const chosen = answers[q.id] === k;
                return `<label class="opt-label ${chosen ? "chosen" : ""}"><input type="radio" name="q_${q.id}" value="${k}" ${chosen ? "checked" : ""} /> <span><strong>${k}.</strong> ${esc(txt)}</span></label>`;
              })
              .join("")}
          </div>
        </div>
      `
      )
      .join("");

    $("questions-wrap").querySelectorAll('input[type="radio"]').forEach((inp) => {
      inp.addEventListener("change", () => {
        const qid = Number(inp.name.replace("q_", ""));
        answers[qid] = inp.value;
        renderQuestions();
      });
    });

    $("q-map").innerHTML = activeQuestions
      .map((q, i) => `<button class="qm-btn ${answers[q.id] ? "done" : ""}" data-jump="${q.id}" type="button">${i + 1}</button>`)
      .join("");
    $("q-map").querySelectorAll("[data-jump]").forEach((b) => {
      b.addEventListener("click", () => {
        const target = $(`qcard-${b.dataset.jump}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  }

  async function submitExam(auto = false) {
    if (!inExam || !activeExam) return;
    if (!auto && !confirm("Bạn chắc chắn muốn nộp bài thi ngay?")) return;
    inExam = false;
    clearInterval(timerId);
    const res = await api(`/api/exams/${activeExam.id}/submit`, {
      method: "POST",
      body: JSON.stringify({
        student_name: $("stu-name").value.trim(),
        student_code: $("stu-code").value.trim(),
        answers,
        tab_warnings: tabWarnings,
        time_spent_sec: totalSec - remainingSec
      })
    });
    $("rs-badge").textContent = res.passed ? "ĐẠT YÊU CẦU" : "CHƯA ĐẠT";
    $("rs-badge").className = `badge ${res.passed ? "b-pass" : "b-fail"}`;
    $("rs-score").textContent = `${res.score} / 10 điểm`;
    $("rs-meta").textContent = `${res.exam_title} • Đúng ${res.correct_count}/${res.total_questions} câu • Cảnh báo chuyển tab: ${res.tab_warnings} lần`;
    $("rs-review").innerHTML = res.review
      .map(
        (r, i) => `
        <div class="rev-item ${r.is_right ? "rev-ok" : "rev-bad"}">
          <strong>Câu ${i + 1}: ${esc(r.question_text)}</strong><br />
          Bạn chọn: <b>${esc(r.chosen)}</b> | Đáp án đúng: <b>${esc(r.correct_opt)}</b><br />
          <small class="muted">Giải thích: ${esc(r.explanation)}</small>
        </div>
      `
      )
      .join("");
    showView("result");
    loadExams();
  }

  // Giám sát chuyển tab chống gian lận
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && inExam) {
      tabWarnings++;
      $("rm-warnings").textContent = String(tabWarnings);
      toast(`Cảnh báo gian lận: Bạn vừa rời khỏi màn hình thi (${tabWarnings} lần)!`);
    }
  });

  $("submit-exam-btn").addEventListener("click", () => submitExam(false));
  $("back-home-btn").addEventListener("click", () => showView("home"));

  // Admin
  async function loadAdmin() {
    try {
      const data = await api("/api/admin/overview");
      $("adm-login").style.display = "none";
      $("adm-panel").style.display = "block";
      $("k-att").textContent = data.stats.total_attempts || 0;
      $("k-avg").textContent = data.stats.avg_score || 0;
      $("k-pass").textContent = data.stats.pass_count || 0;
      $("k-flag").textContent = data.stats.flagged_count || 0;

      $("nq-exam").innerHTML = data.exams.map((e) => `<option value="${e.id}">${esc(e.exam_code)} — ${esc(e.title)}</option>`).join("");
      window._lastExamSubs = data.submissions || [];
      const cvs = $("score-chart");
      if (cvs) {
        const ctx = cvs.getContext("2d"); const W = cvs.width, H = cvs.height; ctx.clearRect(0, 0, W, H);
        const bins = [["<5đ (Chưa đạt)", 0, "#ef4444"], ["5–6.9đ (TB)", 0, "#f59e0b"], ["7–8.4đ (Khá)", 0, "#0284c7"], ["8.5–10đ (Giỏi)", 0, "#16a34a"]];
        window._lastExamSubs.forEach((s) => { const sc = Number(s.score); if (sc < 5) bins[0][1]++; else if (sc < 7) bins[1][1]++; else if (sc < 8.5) bins[2][1]++; else bins[3][1]++; });
        const mx = Math.max(2, ...bins.map((b) => b[1]));
        bins.forEach(([lb, cnt, col], i) => {
          const x = 35 + i * 125, h = (cnt / mx) * (H - 52), y = H - 28 - h;
          ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, 76, Math.max(4, h), [6, 6, 0, 0]); ctx.fill();
          ctx.fillStyle = "#334155"; ctx.font = "11px Be Vietnam Pro, sans-serif"; ctx.textAlign = "center";
          ctx.fillText(lb, x + 38, H - 10); ctx.fillText(`${cnt} bài`, x + 38, y - 5);
        });
      }
      $("adm-subs").innerHTML = data.submissions
        .map(
          (s) => `<tr><td><strong>${esc(s.student_name)}</strong><br/><small class="muted">${esc(s.student_code)}</small></td><td>${esc(s.exam_code)}</td><td>${s.correct_count}/${s.total_questions}</td><td><strong>${s.score}</strong></td><td>${s.tab_warnings > 0 ? `<b style="color:#dc2626">${s.tab_warnings} lần</b>` : "0"}</td><td>${s.passed ? '<span class="badge b-pass">Đạt</span>' : '<span class="badge b-fail">Chưa đạt</span>'}</td></tr>`
        )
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
      const r = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ username: $("a-user").value, password: $("a-pass").value }) });
      admToken = r.token;
      localStorage.setItem(ADM_KEY, admToken);
      toast("Đăng nhập giảng viên thành công.");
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
  $("add-exam-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/admin/exams", {
        method: "POST",
        body: JSON.stringify({
          exam_code: $("ne-code").value.trim(),
          title: $("ne-title").value.trim(),
          subject: $("ne-subject").value.trim(),
          duration_minutes: Number($("ne-dur").value) || 15,
          pass_score: Number($("ne-pass").value) || 5
        })
      });
      $("add-exam-form").reset();
      toast("Đã tạo đề thi mới thành công!");
      loadAdmin();
      loadExams();
    } catch (err) {
      toast(err.message);
    }
  });
  $("add-q-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/admin/questions", {
      method: "POST",
      body: JSON.stringify({
        exam_id: Number($("nq-exam").value),
        question_text: $("nq-text").value,
        opt_a: $("nq-a").value,
        opt_b: $("nq-b").value,
        opt_c: $("nq-c").value,
        opt_d: $("nq-d").value,
        correct_opt: $("nq-correct").value,
        explanation: $("nq-exp").value
      })
    });
    $("add-q-form").reset();
    toast("Đã thêm câu hỏi mới vào ngân hàng đề!");
    loadAdmin();
    loadExams();
  });

  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.addEventListener("click", () => {
      if (inExam && !confirm("Đang trong giờ làm bài thi, bạn muốn thoát phòng thi?")) return;
      inExam = false;
      clearInterval(timerId);
      showView(b.dataset.view);
      if (b.dataset.view === "admin" && admToken) loadAdmin();
    });
  });

  $("btn-stu-oauth-g")?.addEventListener("click", async () => {
    const r = await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "google", email: "minhkhoi.sv@gmail.com", full_name: "Nguyễn Minh Khôi (Google)" }) });
    $("stu-name").value = r.user.full_name; $("stu-code").value = "GG-" + String(r.user.id).padStart(4, "0");
    toast("Đăng nhập thí sinh bằng Google thành công!");
  });
  $("btn-stu-oauth-fb")?.addEventListener("click", async () => {
    const r = await api("/api/auth/oauth/demo", { method: "POST", body: JSON.stringify({ provider: "facebook", email: "thaonhi.sv@facebook.com", full_name: "Trần Thảo Nhi (Facebook)" }) });
    $("stu-name").value = r.user.full_name; $("stu-code").value = "FB-" + String(r.user.id).padStart(4, "0");
    toast("Đăng nhập thí sinh bằng Facebook thành công!");
  });
  $("btn-exp-grades")?.addEventListener("click", () => {
    const rows = [["ThiSinh", "SBD", "MaDe", "SoCauDung", "Diem", "CanhBaoTab", "KetQua"]];
    (window._lastExamSubs || []).forEach((s) => rows.push([s.student_name, s.student_code, s.exam_code, `${s.correct_count}/${s.total_questions}`, s.score, s.tab_warnings, s.passed ? "Dat" : "Chua dat"]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8;" })); a.download = "EduExam_BangDiem.csv"; a.click();
    toast("Đã xuất file CSV Bảng điểm (Excel)!");
  });

  loadExams();
})();
