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
    activeQuestions = data.questions;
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

  loadExams();
})();
