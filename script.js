// ===== 1. CHUYỂN TAB =====
const navBtns = document.querySelectorAll(".nav-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

function switchTab(tabId) {
  navBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabId}`);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

navBtns.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

document.querySelectorAll("[data-go-tab]").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.goTab));
});

// ===== 2. DANH SÁCH 6 CHIÊU TRÒ + TÌM KIẾM =====
const scams = [
  {
    title: "🎁 Giả mạo trúng thưởng, nhận quà miễn phí",
    tag: "Link giả",
    signs: "Thông báo trúng điện thoại, tiền mặt, quà sinh nhật kèm link lạ yêu cầu đăng nhập hoặc đóng phí.",
    prevent: "Không bấm link lạ; các hãng lớn không bao giờ yêu cầu gửi mật khẩu hay mã OTP để nhận quà."
  },
  {
    title: "💬 Hack nick Facebook/Zalo người quen mượn tiền",
    tag: "Giả mạo người thân",
    signs: "Người quen nhắn tin vay tiền gấp, nhờ mua thẻ cào, thúc giục chuyển vào số tài khoản tên lạ.",
    prevent: "Luôn gọi điện thoại trực tiếp (hoặc gọi video) để xác minh trước khi làm theo."
  },
  {
    title: "🎮 Lừa đảo qua game online, nạp thẻ giá rẻ",
    tag: "Game",
    signs: "Quảng cáo tặng kim cương, quân huy, acc VIP miễn phí rồi đòi tài khoản và mật khẩu game.",
    prevent: "Chỉ nạp qua kênh chính thức của nhà phát hành game, tuyệt đối không đưa mật khẩu cho người lạ."
  },
  {
    title: "💼 Tuyển 'việc nhẹ lương cao' online",
    tag: "Tài chính",
    signs: "Dụ học sinh làm nhiệm vụ thả tim, đánh giá sản phẩm để nhận hoa hồng rồi bắt nạp tiền trước.",
    prevent: "Không có công việc dễ dàng nào trả lương cao bất thường. Báo ngay cho bố mẹ khi gặp lời mời này."
  },
  {
    title: "👮 Giả danh công an, nhà trường, bưu điện",
    tag: "Đe dọa tâm lý",
    signs: "Gọi điện báo em/người nhà liên quan vụ án, vi phạm hoặc giữ hàng cấm, yêu cầu giữ bí mật.",
    prevent: "Cơ quan công an không làm việc qua điện thoại hay mạng xã hội. Cúp máy và báo ngay bố mẹ/thầy cô."
  },
  {
    title: "🔐 Chiếm đoạt mã OTP qua tin nhắn giả",
    tag: "OTP & Mật khẩu",
    signs: "Tin nhắn giả ngân hàng/ứng dụng báo tài khoản sắp bị khóa, yêu cầu nhập mã OTP để xác minh.",
    prevent: "Mã OTP là chìa khóa cuối cùng — tuyệt đối không đọc hay chụp gửi cho bất kỳ ai."
  }
];

const scamListEl = document.getElementById("scam-list");
const searchScamEl = document.getElementById("search-scam");

function renderScams(keyword = "") {
  const kw = keyword.trim().toLowerCase();
  const filtered = scams.filter(
    (s) =>
      s.title.toLowerCase().includes(kw) ||
      s.tag.toLowerCase().includes(kw) ||
      s.signs.toLowerCase().includes(kw) ||
      s.prevent.toLowerCase().includes(kw)
  );

  if (filtered.length === 0) {
    scamListEl.innerHTML = `<p class="muted">Không tìm thấy chiêu trò nào khớp với từ khóa "${keyword}".</p>`;
    return;
  }

  scamListEl.innerHTML = filtered
    .map(
      (s) => `
      <div class="scam-card">
        <span class="scam-badge">${s.tag}</span>
        <h3>${s.title}</h3>
        <p><strong>Dấu hiệu:</strong> ${s.signs}</p>
        <p><strong>Phòng tránh:</strong> ${s.prevent}</p>
      </div>
    `
    )
    .join("");
}

if (scamListEl) {
  renderScams();
}
if (searchScamEl) {
  searchScamEl.addEventListener("input", (e) => renderScams(e.target.value));
}

// ===== 3. CÔNG CỤ SOI LINK =====
const urlInput = document.getElementById("url-input");
const scanBtn = document.getElementById("scan-btn");
const scanResult = document.getElementById("scan-result");

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (urlInput) {
      urlInput.value = chip.dataset.sample;
      analyzeUrl();
    }
  });
});

function analyzeUrl() {
  if (!urlInput || !scanResult) return;
  const raw = urlInput.value.trim().toLowerCase();
  if (!raw) {
    scanResult.className = "scan-result scan-warn";
    scanResult.innerHTML = "<strong>Vui lòng nhập hoặc dán một đường link để kiểm tra.</strong>";
    scanResult.classList.remove("hidden");
    return;
  }

  let score = 0;
  const warnings = [];

  if (raw.startsWith("http://")) {
    score += 2;
    warnings.push("Link dùng giao thức <strong>http://</strong> (không có mã hóa bảo mật HTTPS).");
  }

  const badTlds = [".xyz", ".top", ".click", ".tk", ".ml", ".vip", ".icu", ".buzz", ".shop"];
  if (badTlds.some((tld) => raw.includes(tld))) {
    score += 3;
    warnings.push("Tên miền có đuôi lạ (<code>.xyz, .top, .click, .tk...</code>) thường bị kẻ gian dùng để lừa đảo.");
  }

  const fakes = ["f4cebook", "faceb00k", "g00gle", "zal0", "vietc0mbank", "m0m0", "tiktok-vn"];
  if (fakes.some((f) => raw.includes(f))) {
    score += 4;
    warnings.push("Phát hiện <strong>giả mạo chữ cái/số</strong> trong tên thương hiệu nổi tiếng (ví dụ: 0 thay cho o, 4 thay cho a).");
  }

  const shorteners = ["bit.ly", "tinyurl", "shorturl", "t.co", "is.gd"];
  if (shorteners.some((s) => raw.includes(s))) {
    score += 2;
    warnings.push("Đây là <strong>link rút gọn</strong>, che giấu địa chỉ thật bên trong — cần cảnh giác trước khi bấm.");
  }

  const keywords = ["nhan-qua", "trung-thuong", "khoa-tai-khoan", "otp", "xac-minh", "kim-cuong", "dang-nhap"];
  if (keywords.some((k) => raw.includes(k))) {
    score += 2;
    warnings.push("Đường link chứa từ khóa dụ dỗ hoặc hù dọa (<em>nhận quà, trúng thưởng, khóa tài khoản, OTP...</em>).");
  }

  if (/https?:\/\/\d+\.\d+\.\d+\.\d+/.test(raw)) {
    score += 4;
    warnings.push("Link dùng trực tiếp <strong>địa chỉ IP số</strong> thay vì tên miền rõ ràng — rất đáng ngờ.");
  }

  let levelClass = "scan-safe";
  let levelTitle = "✅ Mức độ rủi ro thấp (Chưa thấy dấu hiệu giả mạo rõ ràng)";
  if (score >= 4) {
    levelClass = "scan-danger";
    levelTitle = "🚨 NGUY HIỂM: Có nhiều dấu hiệu của link lừa đảo! Tuyệt đối không bấm vào.";
  } else if (score >= 2) {
    levelClass = "scan-warn";
    levelTitle = "⚠️ CẢNH GIÁC: Đường link có yếu tố bất thường, nên kiểm tra kỹ trước khi mở.";
  }

  const extra = warnings.length
    ? `<ul>${warnings.map((w) => `<li>${w}</li>`).join("")}</ul>`
    : `<p style="margin-top:6px;">Dù chưa thấy dấu hiệu xấu, em vẫn chỉ nên đăng nhập tài khoản trên ứng dụng/website chính thức.</p>`;

  scanResult.className = `scan-result ${levelClass}`;
  scanResult.innerHTML = `<strong>${levelTitle}</strong>${extra}`;
  scanResult.classList.remove("hidden");
}

if (scanBtn) {
  scanBtn.addEventListener("click", analyzeUrl);
}
if (urlInput) {
  urlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") analyzeUrl();
  });
}

// ===== 4. MINI-GAME SOI TIN NHẮN =====
const simMessages = [
  {
    sender: "Người gửi: FB-HO-TRO-2026 (Số lạ)",
    parts: [
      { text: "THÔNG BÁO: " },
      { text: "Tài khoản của bạn sẽ bị khóa sau 15 phút nữa", clue: true, note: "Kẻ gian thúc giục thời gian gấp gáp để bạn hoảng sợ và không kịp suy nghĩ." },
      { text: " vì vi phạm tiêu chuẩn. Vui lòng truy cập " },
      { text: "http://xac-minh-f4cebook.xyz", clue: true, note: "Tên miền giả mạo (f4cebook, đuôi .xyz) và không có https://." },
      { text: " và nhập " },
      { text: "mật khẩu cùng mã OTP", clue: true, note: "Không tổ chức uy tín nào đòi mật khẩu hoặc mã OTP qua tin nhắn." },
      { text: " để mở khóa." }
    ]
  },
  {
    sender: "Người gửi: Zalo - Anh Minh (Tên giống bạn)",
    parts: [
      { text: "Ê em ơi, anh đang bận họp, " },
      { text: "chuyển gấp cho anh 500k", clue: true, note: "Hành vi vay/chuyển tiền gấp qua tin nhắn rất dễ do nick bị hack." },
      { text: " vào tài khoản " },
      { text: "NGUYEN VAN LA (khác tên người quen)", clue: true, note: "Tên chủ tài khoản ngân hàng không trùng với người quen." },
      { text: " nhé, " },
      { text: "đừng gọi điện anh đang tắt máy", clue: true, note: "Cố tình ngăn bạn gọi điện xác minh trực tiếp." },
      { text: "!" }
    ]
  }
];

let simIdx = 0;
let foundSet = new Set();
const simSender = document.getElementById("sim-sender");
const simBody = document.getElementById("sim-body");
const simProgress = document.getElementById("sim-progress");
const simFound = document.getElementById("sim-found");
const simFeedback = document.getElementById("sim-feedback");
const simNext = document.getElementById("sim-next");

function renderSim() {
  if (!simSender || !simBody || !simProgress || !simFound || !simFeedback || !simNext) return;
  foundSet.clear();
  const msg = simMessages[simIdx];
  const totalClues = msg.parts.filter((p) => p.clue).length;
  simProgress.textContent = `Mẫu ${simIdx + 1} / ${simMessages.length}`;
  simFound.textContent = `Đã tìm thấy: 0 / ${totalClues} dấu hiệu`;
  simSender.textContent = msg.sender;
  simFeedback.classList.add("hidden");
  simNext.classList.add("hidden");

  simBody.innerHTML = "";
  msg.parts.forEach((p, idx) => {
    const span = document.createElement("span");
    span.textContent = p.text;
    if (p.clue) {
      span.className = "clue";
      span.addEventListener("click", () => {
        span.classList.add("found");
        foundSet.add(idx);
        simFound.textContent = `Đã tìm thấy: ${foundSet.size} / ${totalClues} dấu hiệu`;
        simFeedback.innerHTML = `<strong>🚩 Phát hiện chuẩn:</strong> ${p.note}`;
        simFeedback.classList.remove("hidden");
        if (foundSet.size === totalClues) {
          simFeedback.innerHTML += `<br/><strong>🎉 Xuất sắc! Em đã tìm đủ toàn bộ dấu hiệu lừa đảo trong tin nhắn này.</strong>`;
          simNext.classList.remove("hidden");
          simNext.textContent =
            simIdx < simMessages.length - 1
              ? "Chuyển sang tin nhắn tiếp theo →"
              : "Chơi lại từ Mẫu 1 ↻";
        }
      });
    }
    simBody.appendChild(span);
  });
}

if (simNext) {
  simNext.addEventListener("click", () => {
    simIdx = (simIdx + 1) % simMessages.length;
    renderSim();
  });
}
renderSim();

// ===== 5. TRẮC NGHIỆM 10 CÂU & CHỨNG NHẬN =====
const quizQuestions = [
  {
    q: "Em nhận được tin nhắn báo trúng iPhone 16 và yêu cầu bấm link lạ đăng nhập Facebook để nhận quà. Em nên làm gì?",
    options: [
      "Bấm vào ngay kẻo hết hạn nhận quà.",
      "Đăng nhập thử bằng mật khẩu cũ xem sao.",
      "Không bấm link, bỏ qua hoặc chặn tin nhắn đó."
    ],
    answer: 2,
    explain: "Đây là chiêu lừa đảo chiếm đoạt tài khoản qua link giả mạo. Không có chương trình trúng thưởng nào đòi mật khẩu Facebook."
  },
  {
    q: "Một tài khoản giống hệt bạn thân nhắn Zalo mượn 300.000đ gấp và nhờ chuyển vào số tài khoản lạ. Em làm gì?",
    options: [
      "Chuyển ngay vì sợ bạn đang cần gấp.",
      "Gọi điện thoại trực tiếp cho bạn để xác minh trước.",
      "Hỏi mật khẩu Zalo của bạn rồi mới chuyển."
    ],
    answer: 1,
    explain: "Tài khoản của bạn thân có thể đã bị hack. Gọi điện trực tiếp là cách chắc chắn nhất để xác minh."
  },
  {
    q: "Dấu hiệu nào sau đây cho thấy một đường link rất có thể là GIẢ MẠO?",
    options: [
      "Có đuôi .gov.vn của cơ quan nhà nước.",
      "Dùng chữ viết sai như f4cebook-qua-tang.xyz.",
      "Địa chỉ chính thức gõ trực tiếp trên trình duyệt."
    ],
    answer: 1,
    explain: "Kẻ gian thường thay chữ bằng số (f4cebook) và dùng đuôi tên miền giá rẻ (.xyz, .top, .click) để đánh lừa."
  },
  {
    q: "Ai là người em ĐƯỢC PHÉP đọc mã OTP gửi về điện thoại?",
    options: [
      "Nhân viên ngân hàng gọi điện hỏi.",
      "Người tự xưng là admin game tặng quà.",
      "Không một ai — mã OTP chỉ dùng cho chính em."
    ],
    answer: 2,
    explain: "Mã OTP là lớp khóa bảo mật cuối cùng. Tuyệt đối không cung cấp cho bất kỳ ai."
  },
  {
    q: "Trên mạng xuất hiện quảng cáo 'Việc nhẹ lương cao: chỉ cần xem video 30 phút kiếm 500.000đ/ngày'. Em nghĩ sao?",
    options: [
      "Đăng ký ngay để kiếm tiền tiêu vặt.",
      "Đây là dấu hiệu lừa đảo, không tham gia.",
      "Rủ thêm bạn bè cùng làm cho vui."
    ],
    answer: 1,
    explain: "Lừa đảo 'việc nhẹ lương cao' thường dụ nạp tiền làm nhiệm vụ rồi chiếm đoạt toàn bộ."
  },
  {
    q: "Một số lạ gọi điện tự xưng là công an nói em liên quan đến vụ việc nghiêm trọng và dọa không được kể cho bố mẹ. Em làm gì?",
    options: [
      "Giữ bí mật và làm theo yêu cầu của họ.",
      "Cúp máy và báo ngay cho bố mẹ hoặc thầy cô.",
      "Gửi ảnh căn cước công dân để chứng minh vô tội."
    ],
    answer: 1,
    explain: "Cơ quan công an không bao giờ làm việc qua điện thoại hay yêu cầu trẻ em giữ bí mật với gia đình."
  },
  {
    q: "Trong game, một người lạ hứa tặng 10.000 kim cương nếu em gửi tên đăng nhập và mật khẩu. Em nên:",
    options: [
      "Từ chối ngay và báo cáo tài khoản đó.",
      "Đưa mật khẩu rồi đổi lại sau.",
      "Đưa cho bạn ấy mượn chơi thử 1 ngày."
    ],
    answer: 0,
    explain: "Chỉ sau vài giây có mật khẩu, kẻ gian sẽ đổi thông tin và chiếm đoạt hoàn toàn tài khoản game của em."
  },
  {
    q: "Nếu em lỡ bấm vào một đường link lạ và nhập mật khẩu, việc CẦN LÀM ĐẦU TIÊN là gì?",
    options: [
      "Im lặng xóa lịch sử web cho khỏi ai biết.",
      "Đổi mật khẩu ngay, bật bảo mật 2 lớp và báo bố mẹ.",
      "Tắt điện thoại đi ngủ đến sáng mai."
    ],
    answer: 1,
    explain: "Đổi mật khẩu ngay lập tức giúp chặn kẻ gian chiếm quyền điều khiển tài khoản."
  },
  {
    q: "Đâu là số Tổng đài Quốc gia bảo vệ trẻ em hoạt động miễn phí 24/7 tại Việt Nam?",
    options: ["111", "1080", "1900"],
    answer: 0,
    explain: "Tổng đài 111 là đường dây nóng Quốc gia bảo vệ trẻ em, hoàn toàn miễn phí 24/7."
  },
  {
    q: "Mật khẩu như thế nào được coi là AN TOÀN hơn?",
    options: [
      "123456 hoặc ngày tháng năm sinh.",
      "Tên của mình cộng thêm số 123.",
      "Độ dài trên 8 ký tự, kết hợp chữ hoa, chữ thường, số và ký hiệu."
    ],
    answer: 2,
    explain: "Mật khẩu mạnh kết hợp nhiều loại ký tự giúp kẻ gian rất khó đoán hoặc bẻ khóa."
  }
];

let currentQ = 0;
let score = 0;

const quizBody = document.getElementById("quiz-body");
const quizResult = document.getElementById("quiz-result");
const questionText = document.getElementById("question-text");
const optionsList = document.getElementById("options-list");
const explanationBox = document.getElementById("explanation-box");
const nextBtn = document.getElementById("next-btn");
const quizProgress = document.getElementById("quiz-progress");
const quizScore = document.getElementById("quiz-score");
const progressFill = document.getElementById("progress-fill");
const restartBtn = document.getElementById("restart-btn");
const certCreator = document.getElementById("cert-creator");
const certificateCard = document.getElementById("certificate-card");
const genCertBtn = document.getElementById("gen-cert-btn");

function loadQuestion() {
  if (!questionText || !optionsList || !explanationBox || !nextBtn || !quizProgress || !progressFill) return;
  const item = quizQuestions[currentQ];
  quizProgress.textContent = `Câu ${currentQ + 1} / ${quizQuestions.length}`;
  progressFill.style.width = `${((currentQ + 1) / quizQuestions.length) * 100}%`;
  questionText.textContent = item.q;
  optionsList.innerHTML = "";
  explanationBox.classList.add("hidden");
  nextBtn.classList.add("hidden");

  item.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.addEventListener("click", () => selectOption(idx, btn));
    optionsList.appendChild(btn);
  });
}

function selectOption(idx, clickedBtn) {
  const item = quizQuestions[currentQ];
  const allBtns = optionsList.querySelectorAll(".option-btn");
  allBtns.forEach((b) => (b.disabled = true));

  if (idx === item.answer) {
    clickedBtn.classList.add("correct");
    score++;
    if (quizScore) quizScore.textContent = score;
    explanationBox.innerHTML = `<strong>✅ Chính xác!</strong> ${item.explain}`;
  } else {
    clickedBtn.classList.add("wrong");
    if (allBtns[item.answer]) allBtns[item.answer].classList.add("correct");
    explanationBox.innerHTML = `<strong>❌ Chưa đúng rồi!</strong> ${item.explain}`;
  }

  explanationBox.classList.remove("hidden");
  nextBtn.textContent =
    currentQ < quizQuestions.length - 1 ? "Câu tiếp theo →" : "Xem kết quả";
  nextBtn.classList.remove("hidden");
}

if (nextBtn) {
  nextBtn.addEventListener("click", () => {
    currentQ++;
    if (currentQ < quizQuestions.length) {
      loadQuestion();
    } else {
      showResult();
    }
  });
}

function showResult() {
  if (!quizBody || !quizResult || !certificateCard || !certCreator) return;
  quizBody.classList.add("hidden");
  quizResult.classList.remove("hidden");
  certificateCard.classList.add("hidden");

  const resultIcon = document.getElementById("result-icon");
  const resultTitle = document.getElementById("result-title");
  const resultDesc = document.getElementById("result-desc");

  if (resultDesc) {
    resultDesc.textContent = `Em đã trả lời đúng ${score} / ${quizQuestions.length} câu hỏi.`;
  }

  if (score >= 8) {
    if (resultIcon) resultIcon.textContent = "🏆";
    if (resultTitle) resultTitle.textContent = "Xuất sắc! Danh hiệu: Chiến binh An toàn số";
    certCreator.classList.remove("hidden");
  } else if (score >= 5) {
    if (resultIcon) resultIcon.textContent = "👏";
    if (resultTitle) resultTitle.textContent = "Khá tốt! Danh hiệu: Người dùng Cảnh giác";
    certCreator.classList.add("hidden");
  } else {
    if (resultIcon) resultIcon.textContent = "📚";
    if (resultTitle) resultTitle.textContent = "Cần ôn tập thêm ở mục Nhận diện nhé!";
    certCreator.classList.add("hidden");
  }
}

if (genCertBtn) {
  genCertBtn.addEventListener("click", () => {
    const nameEl = document.getElementById("student-name");
    const classEl = document.getElementById("student-class");
    const name = (nameEl && nameEl.value.trim()) || "Học sinh Trường TH & THCS Sông Hinh";
    const cls = (classEl && classEl.value.trim()) || "THCS";

    const certName = document.getElementById("cert-student-name");
    const certClass = document.getElementById("cert-student-class");
    const certScore = document.getElementById("cert-score-text");
    const certDate = document.getElementById("cert-date");

    if (certName) certName.textContent = name;
    if (certClass) certClass.textContent = `Lớp: ${cls}`;
    if (certScore) certScore.textContent = `${score}/${quizQuestions.length}`;
    if (certDate) {
      const today = new Date();
      certDate.textContent = `Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}`;
    }
    if (certificateCard) certificateCard.classList.remove("hidden");
  });
}

if (restartBtn) {
  restartBtn.addEventListener("click", () => {
    currentQ = 0;
    score = 0;
    if (quizScore) quizScore.textContent = "0";
    if (quizResult) quizResult.classList.add("hidden");
    if (quizBody) quizBody.classList.remove("hidden");
    loadQuestion();
  });
}

loadQuestion();