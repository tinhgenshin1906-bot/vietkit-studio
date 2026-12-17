// Live Demo in-browser API cho EduExam Pro (GitHub Pages)
(function () {
  const STORAGE_KEY = "vk_demo_exam_state_v2";

  function createSeed() {
    return {
      nextQId: 13,
      nextSubId: 5,
      exams: [
        { id: 1, exam_code: "WEB-101", title: "Kiểm Tra Lập Trình Web Full-Stack (JS & Node.js)", subject: "Lập trình Web", duration_minutes: 15, pass_score: 6.0, description: "Đánh giá kiến thức HTML5, HTTP REST API, JavaScript bất đồng bộ và bảo mật Web cơ bản.", is_active: 1 },
        { id: 2, exam_code: "SQL-202", title: "Kiểm Tra Cơ Sở Dữ Liệu Quan Hệ & SQL", subject: "Cơ sở dữ liệu", duration_minutes: 15, pass_score: 5.0, description: "Ôn tập chuẩn hóa CSDL, khóa chính/khóa ngoại, JOIN, GROUP BY và tối ưu truy vấn.", is_active: 1 },
        { id: 3, exam_code: "CNTT-303", title: "Thi Thử Tin Học Đại Cương & Mạng Máy Tính", subject: "Tin học & Mạng", duration_minutes: 10, pass_score: 5.0, description: "Kiến thức nền tảng về giao thức TCP/IP, DNS, HTTPS và kiến trúc máy tính.", is_active: 1 }
      ],
      questions: [
        { id: 1, exam_id: 1, question_text: "Mã trạng thái HTTP nào biểu thị tài nguyên mới đã được tạo thành công sau yêu cầu POST?", opt_a: "200 OK", opt_b: "201 Created", opt_c: "204 No Content", opt_d: "409 Conflict", correct_opt: "B", explanation: "HTTP 201 Created biểu thị yêu cầu đã thành công và tạo ra tài nguyên mới trên máy chủ." },
        { id: 2, exam_id: 1, question_text: "Thuộc tính nào của thẻ HTML5 ngăn trình duyệt báo lỗi Tainted Canvas khi vẽ ảnh từ nguồn khác?", opt_a: "defer", opt_b: "crossOrigin = 'anonymous'", opt_c: "sandbox", opt_d: "async", correct_opt: "B", explanation: "crossOrigin = 'anonymous' yêu cầu trình duyệt tải ảnh kèm header CORS để dùng trên Canvas." },
        { id: 3, exam_id: 1, question_text: "Trong JavaScript, câu lệnh nào dùng để chờ nhiều Promise hoàn thành song song?", opt_a: "Promise.all()", opt_b: "Promise.next()", opt_c: "Promise.loop()", opt_d: "Promise.sync()", correct_opt: "A", explanation: "Promise.all() chạy song song mảng các Promise và trả về mảng kết quả khi tất cả hoàn tất." },
        { id: 4, exam_id: 1, question_text: "Cách hiệu quả nhất để phòng chống lỗ hổng SQL Injection trong Node.js là gì?", opt_a: "Nối chuỗi trực tiếp", opt_b: "Dùng Parameterized Queries (Prepared Statements)", opt_c: "Tắt JavaScript trên trình duyệt", opt_d: "Đổi tên bảng CSDL", correct_opt: "B", explanation: "Parameterized Queries tách biệt hoàn toàn dữ liệu người dùng khỏi cú pháp lệnh SQL." },
        { id: 5, exam_id: 1, question_text: "Mã HTTP 409 Conflict thường được dùng trong trường hợp nào?", opt_a: "Không tìm thấy trang", opt_b: "Xung đột dữ liệu (VD: đặt trùng khung giờ hoặc vượt tồn kho)", opt_c: "Chưa đăng nhập", opt_d: "Lỗi máy chủ nội bộ", correct_opt: "B", explanation: "HTTP 409 Conflict phản ánh trạng thái xung đột dữ liệu nghiệp vụ hiện tại." },
        { id: 6, exam_id: 2, question_text: "Từ khóa nào dùng để lọc kết quả SAU KHI đã gom nhóm bằng GROUP BY trong SQL?", opt_a: "WHERE", opt_b: "HAVING", opt_c: "ORDER BY", opt_d: "DISTINCT", correct_opt: "B", explanation: "WHERE lọc dòng trước khi gom nhóm; HAVING lọc các nhóm sau khi áp dụng hàm tổng hợp." },
        { id: 7, exam_id: 2, question_text: "Ràng buộc FOREIGN KEY (Khóa ngoại) dùng để đảm bảo tính chất nào?", opt_a: "Toàn vẹn tham chiếu giữa hai bảng", opt_b: "Mã hóa dữ liệu tự động", opt_c: "Tăng dung lượng ổ đĩa", opt_d: "Xóa toàn bộ bảng", correct_opt: "A", explanation: "Khóa ngoại đảm bảo giá trị tham chiếu luôn khớp với khóa chính tồn tại ở bảng cha." },
        { id: 8, exam_id: 2, question_text: "Loại JOIN nào giữ lại TẤT CẢ các dòng ở bảng bên trái kể cả khi không khớp bảng bên phải?", opt_a: "INNER JOIN", opt_b: "LEFT JOIN", opt_c: "RIGHT JOIN", opt_d: "CROSS JOIN", correct_opt: "B", explanation: "LEFT JOIN trả về toàn bộ dòng bảng trái và điền NULL nếu bảng phải không có bản ghi khớp." },
        { id: 9, exam_id: 2, question_text: "Để tìm nhanh theo cột email có hàng triệu bản ghi, ta nên tạo gì trên cột đó?", opt_a: "VIEW", opt_b: "INDEX", opt_c: "TRIGGER", opt_d: "COMMENT", correct_opt: "B", explanation: "Đánh INDEX (chỉ mục B-Tree) giúp giảm độ phức tạp tìm kiếm từ O(n) xuống O(log n)." },
        { id: 10, exam_id: 3, question_text: "Giao thức HTTPS mặc định hoạt động ở cổng (Port) số mấy?", opt_a: "21", opt_b: "80", opt_c: "443", opt_d: "3306", correct_opt: "C", explanation: "HTTP dùng cổng 80, còn HTTPS (bảo mật TLS/SSL) dùng cổng mặc định 443." },
        { id: 11, exam_id: 3, question_text: "Hệ thống phân giải tên miền (VD: google.com) thành địa chỉ IP gọi là gì?", opt_a: "DHCP", opt_b: "DNS", opt_c: "FTP", opt_d: "SMTP", correct_opt: "B", explanation: "DNS (Domain Name System) dịch tên miền thân thiện con người sang địa chỉ IP." },
        { id: 12, exam_id: 3, question_text: "Trong mô hình TCP/IP, giao thức nào đảm bảo truyền gói tin tin cậy, đúng thứ tự?", opt_a: "UDP", opt_b: "TCP", opt_c: "ICMP", opt_d: "ARP", correct_opt: "B", explanation: "TCP thiết lập kết nối bắt tay 3 bước, kiểm tra thứ tự và gửi lại gói tin nếu mất." }
      ],
      submissions: [
        { id: 1, exam_id: 1, student_name: "Nguyễn Minh Khôi", student_code: "SV21001", correct_count: 5, total_questions: 5, score: 10.0, passed: 1, tab_warnings: 0, time_spent_sec: 215 },
        { id: 2, exam_id: 1, student_name: "Trần Thảo Nhi", student_code: "SV21014", correct_count: 4, total_questions: 5, score: 8.0, passed: 1, tab_warnings: 0, time_spent_sec: 310 },
        { id: 3, exam_id: 1, student_name: "Lê Quốc Anh", student_code: "SV21029", correct_count: 2, total_questions: 5, score: 4.0, passed: 0, tab_warnings: 2, time_spent_sec: 185 },
        { id: 4, exam_id: 2, student_name: "Phạm Gia Bảo", student_code: "SV21042", correct_count: 4, total_questions: 4, score: 10.0, passed: 1, tab_warnings: 0, time_spent_sec: 240 }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const s = createSeed();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    return s;
  }
  function saveState(s) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }

  window.VIETKIT_EXAM_DEMO_API = async function (url, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const state = loadState();

    if (url === "/api/auth/oauth/demo" && method === "POST") {
      return { token: "demo-stu-tok", user: { id: body.provider === "google" ? 21 : 22, full_name: body.full_name, email: body.email, auth_provider: body.provider } };
    }
    if (url === "/api/exams" && method === "GET") {
      return state.exams.map((e) => ({
        ...e,
        question_count: state.questions.filter((q) => q.exam_id === e.id).length,
        attempt_count: state.submissions.filter((s) => s.exam_id === e.id).length
      }));
    }

    const qMatch = url.match(/^\/api\/exams\/(\d+)\/questions$/);
    if (qMatch && method === "GET") {
      const id = Number(qMatch[1]);
      const exam = state.exams.find((e) => e.id === id);
      if (!exam) throw new Error("Không tìm thấy đề thi.");
      const questions = state.questions
        .filter((q) => q.exam_id === id)
        .map(({ id: qid, question_text, opt_a, opt_b, opt_c, opt_d }) => ({ id: qid, question_text, opt_a, opt_b, opt_c, opt_d }));
      return { exam, questions };
    }

    const subMatch = url.match(/^\/api\/exams\/(\d+)\/submit$/);
    if (subMatch && method === "POST") {
      const examId = Number(subMatch[1]);
      const exam = state.exams.find((e) => e.id === examId);
      if (!exam) throw new Error("Không tìm thấy đề thi.");
      const studentName = String(body.student_name || "").trim();
      if (!studentName) throw new Error("Vui lòng nhập họ tên thí sinh.");
      const answers = body.answers || {};
      const qs = state.questions.filter((q) => q.exam_id === examId);
      let correct = 0;
      const review = qs.map((q) => {
        const chosen = String(answers[q.id] || "").toUpperCase();
        const isRight = chosen === q.correct_opt;
        if (isRight) correct++;
        return { id: q.id, question_text: q.question_text, chosen: chosen || "(Bỏ trống)", correct_opt: q.correct_opt, is_right: isRight, explanation: q.explanation };
      });
      const total = qs.length || 1;
      const score = Number(((correct / total) * 10).toFixed(2));
      const passed = score >= Number(exam.pass_score) ? 1 : 0;
      const subId = state.nextSubId++;
      state.submissions.unshift({
        id: subId,
        exam_id: examId,
        student_name: studentName,
        student_code: String(body.student_code || "").trim(),
        correct_count: correct,
        total_questions: total,
        score,
        passed,
        tab_warnings: Math.max(0, Number(body.tab_warnings) || 0),
        time_spent_sec: Math.max(0, Number(body.time_spent_sec) || 0)
      });
      saveState(state);
      return {
        submission_id: subId,
        exam_title: exam.title,
        student_name: studentName,
        correct_count: correct,
        total_questions: total,
        score,
        pass_score: exam.pass_score,
        passed: Boolean(passed),
        tab_warnings: Math.max(0, Number(body.tab_warnings) || 0),
        review
      };
    }

    if (url === "/api/admin/login" && method === "POST") {
      if (body.username === "admin" && body.password === "admin123") {
        return { token: "demo-admin-token", user: { username: "admin", full_name: "Giảng Viên Quản Trị" } };
      }
      throw new Error("Sai tài khoản hoặc mật khẩu (Demo: admin / admin123).");
    }

    if (url === "/api/admin/overview" && method === "GET") {
      const total = state.submissions.length;
      const avg = total ? Number((state.submissions.reduce((a, b) => a + b.score, 0) / total).toFixed(2)) : 0;
      const pass = state.submissions.filter((s) => s.passed === 1).length;
      const flagged = state.submissions.filter((s) => s.tab_warnings > 0).length;
      const submissions = state.submissions.map((s) => {
        const e = state.exams.find((x) => x.id === s.exam_id);
        return { ...s, exam_code: e ? e.exam_code : "", exam_title: e ? e.title : "" };
      });
      const exams = state.exams.map((e) => ({ ...e, question_count: state.questions.filter((q) => q.exam_id === e.id).length }));
      return { stats: { total_attempts: total, avg_score: avg, pass_count: pass, flagged_count: flagged }, submissions, exams };
    }

    if (url === "/api/admin/exams" && method === "POST") {
      const code = String(body.exam_code || "").trim().toUpperCase();
      if (!code || !body.title || !body.subject) throw new Error("Nhập đủ mã đề, tên đề và môn học.");
      if (state.exams.some((x) => x.exam_code === code)) throw new Error("Mã đề thi đã tồn tại.");
      const id = (state.exams.reduce((m, x) => Math.max(m, x.id), 0) || 0) + 1;
      state.exams.push({
        id,
        exam_code: code,
        title: String(body.title).trim(),
        subject: String(body.subject).trim(),
        duration_minutes: Number(body.duration_minutes) || 15,
        pass_score: Number(body.pass_score) || 5,
        description: String(body.description || "Đề thi mới do giảng viên khởi tạo.").trim()
      });
      saveState(state);
      return { id };
    }

    if (url === "/api/admin/questions" && method === "POST") {
      const qid = state.nextQId++;
      state.questions.push({
        id: qid,
        exam_id: Number(body.exam_id),
        question_text: body.question_text,
        opt_a: body.opt_a,
        opt_b: body.opt_b,
        opt_c: body.opt_c,
        opt_d: body.opt_d,
        correct_opt: String(body.correct_opt).toUpperCase(),
        explanation: body.explanation || ""
      });
      saveState(state);
      return { id: qid };
    }

    throw new Error("Không hỗ trợ endpoint: " + url);
  };
})();
