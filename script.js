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

// ===== 2. TELEMETRY ẨN DANH (PHỤC VỤ BÁO CÁO KHKT) =====
const TELEMETRY_KEY = "khkt_safe_web_logs_v1";

function recordTelemetry(eventType, payload = {}) {
  try {
    const current = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || "[]");
    current.push({
      ts: new Date().toISOString(),
      eventType,
      ...payload
    });
    localStorage.setItem(TELEMETRY_KEY, JSON.stringify(current.slice(-500)));
  } catch (_) {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}

function exportTelemetryCsv() {
  try {
    const rows = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || "[]");
    if (!rows.length) {
      alert("Chưa có dữ liệu thực nghiệm nào được ghi nhận.");
      return;
    }
    const header = ["timestamp", "eventType", "details"];
    const csvLines = [
      header.join(","),
      ...rows.map((r) => {
        const { ts, eventType, ...rest } = r;
        const safeDetails = JSON.stringify(rest).replace(/"/g, '""');
        return `"${ts}","${eventType}","${safeDetails}"`;
      })
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `khkt-telemetry-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (_) {
    alert("Không thể xuất file CSV trên trình duyệt hiện tại.");
  }
}

// ===== 3. DANH SÁCH 6 CHIÊU TRÒ + TÌM KIẾM =====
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

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderScams(keyword = "") {
  if (!scamListEl) return;
  const kw = keyword.trim().toLowerCase();
  const filtered = scams.filter(
    (s) =>
      s.title.toLowerCase().includes(kw) ||
      s.tag.toLowerCase().includes(kw) ||
      s.signs.toLowerCase().includes(kw) ||
      s.prevent.toLowerCase().includes(kw)
  );

  if (filtered.length === 0) {
    scamListEl.innerHTML = `<p class="muted">Không tìm thấy chiêu trò nào khớp với từ khóa "${escapeHtml(keyword)}".</p>`;
    return;
  }

  scamListEl.innerHTML = filtered
    .map(
      (s) => `
      <div class="scam-card">
        <span class="scam-badge">${escapeHtml(s.tag)}</span>
        <h3>${escapeHtml(s.title)}</h3>
        <p><strong>Dấu hiệu:</strong> ${escapeHtml(s.signs)}</p>
        <p><strong>Phòng tránh:</strong> ${escapeHtml(s.prevent)}</p>
      </div>
    `
    )
    .join("");
}

if (scamListEl) renderScams();
if (searchScamEl) {
  searchScamEl.addEventListener("input", (e) => renderScams(e.target.value));
}

// ===== 4. SCAM TRIAGE ENGINE (PHÂN TÍCH URL + LEVENSHTEIN + PUNYCODE) =====
const TRUSTED_DOMAINS = [
  "moet.gov.vn",
  "chinhphu.vn",
  "dichvucong.gov.vn",
  "facebook.com",
  "zalo.me",
  "youtube.com",
  "google.com",
  "tiktok.com"
];

const BRAND_ROOTS = [
  { label: "facebook.com", root: "facebook" },
  { label: "google.com", root: "google" },
  { label: "zalo.me", root: "zalo" },
  { label: "tiktok.com", root: "tiktok" },
  { label: "vietcombank.com.vn", root: "vietcombank" },
  { label: "momo.vn", root: "momo" }
];

const BAD_TLDS = [".xyz", ".top", ".click", ".tk", ".ml", ".vip", ".icu", ".buzz", ".shop"];
const SHORTENERS = ["bit.ly", "tinyurl.com", "shorturl.at", "t.co", "is.gd", "rb.gy"];
const LURE_KEYWORDS = [
  "nhan-qua",
  "trung-thuong",
  "khoa-tai-khoan",
  "otp",
  "xac-minh",
  "kim-cuong",
  "dang-nhap",
  "free-gift"
];

function levenshtein(a = "", b = "") {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function normalizeLeet(str = "") {
  return str
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/7/g, "t")
    .replace(/[^a-z0-9.-]/g, "");
}

function parseUrlSafe(rawInput) {
  const trimmed = rawInput.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  try {
    return new URL(withScheme);
  } catch (_) {
    return null;
  }
}

const urlInput = document.getElementById("url-input");
const scanBtn = document.getElementById("scan-btn");
const scanResult = document.getElementById("scan-result");

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (urlInput) {
      urlInput.value = chip.dataset.sample || "";
      analyzeUrl();
    }
  });
});

function analyzeUrl() {
  if (!urlInput || !scanResult) return;
  const raw = urlInput.value.trim();
  if (!raw) {
    scanResult.className = "scan-result scan-warn";
    scanResult.innerHTML = "<strong>Vui lòng nhập hoặc dán một đường link để kiểm tra.</strong>";
    scanResult.classList.remove("hidden");
    return;
  }

  const parsed = parseUrlSafe(raw);
  if (!parsed || !parsed.hostname) {
    scanResult.className = "scan-result scan-warn";
    scanResult.innerHTML = "<strong>Định dạng đường link chưa hợp lệ.</strong>";
    scanResult.classList.remove("hidden");
    return;
  }

  const host = parsed.hostname.toLowerCase();
  const fullLower = parsed.href.toLowerCase();
  const isTrustedHost = TRUSTED_DOMAINS.some(
    (d) => host === d || host.endsWith(`.${d}`)
  );

  let riskScore = 0;
  const factors = [];

  if (parsed.protocol !== "https:") {
    riskScore += 18;
    factors.push({ label: "Không dùng HTTPS", pts: "+18", detail: "Giao thức HTTP thiếu mã hóa kênh truyền." });
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    riskScore += 35;
    factors.push({ label: "Dùng địa chỉ IP trực tiếp", pts: "+35", detail: "Ít gặp ở cổng thông tin chính thức." });
  }

  if (host.split(".").some((label) => label.startsWith("xn--"))) {
    riskScore += 30;
    factors.push({ label: "Punycode / IDN", pts: "+30", detail: "Có thể là tên miền giả dạng ký tự Unicode." });
  }

  if (!isTrustedHost && BAD_TLDS.some((tld) => host.endsWith(tld))) {
    riskScore += 25;
    factors.push({ label: "TLD rủi ro cao", pts: "+25", detail: "Đuôi tên miền thường xuất hiện ở chiến dịch ngắn hạn." });
  }

  if (SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`))) {
    riskScore += 16;
    factors.push({ label: "Link rút gọn", pts: "+16", detail: "Che giấu đích đến thực sự trước khi mở." });
  }

  const labels = host.split(".");
  const mainLabel = labels.length >= 2 ? labels[labels.length - 2] : host;
  const normLabel = normalizeLeet(mainLabel);

  if (!isTrustedHost) {
    const matchedBrand = BRAND_ROOTS.find((b) => {
      if (mainLabel === b.root) return false;
      const dist = levenshtein(normLabel, b.root);
      return (normLabel.includes(b.root) && mainLabel !== b.root) || (dist > 0 && dist <= 2);
    });
    if (matchedBrand) {
      riskScore += 32;
      factors.push({
        label: `Giống thương hiệu ${matchedBrand.label}`,
        pts: "+32",
        detail: `Tên miền "${host}" có dấu hiệu giả mạo hoặc thay ký tự/số.`
      });
    }
  }

  const hitKeywords = LURE_KEYWORDS.filter((k) => fullLower.includes(k));
  if (hitKeywords.length > 0 && !isTrustedHost) {
    const kwPts = Math.min(20, hitKeywords.length * 10);
    riskScore += kwPts;
    factors.push({
      label: "Từ khóa mồi nhử",
      pts: `+${kwPts}`,
      detail: `Phát hiện: ${hitKeywords.join(", ")}.`
    });
  }

  if (labels.length >= 4 && !isTrustedHost) {
    riskScore += 12;
    factors.push({
      label: "Nhiều tầng tên miền phụ",
      pts: "+12",
      detail: `Host có ${labels.length} thành phần.`
    });
  }

  riskScore = Math.min(100, riskScore);

  let levelClass = "scan-safe";
  let levelTitle = `✅ Rủi ro thấp (${riskScore}/100) — Chưa thấy dấu hiệu giả mạo rõ ràng`;
  let barColor = "#16a34a";

  if (riskScore >= 55) {
    levelClass = "scan-danger";
    levelTitle = `🚨 NGUY CƠ CAO (${riskScore}/100) — Tuyệt đối không bấm hoặc nhập thông tin`;
    barColor = "#b91c1c";
  } else if (riskScore >= 25) {
    levelClass = "scan-warn";
    levelTitle = `⚠️ CẦN XÁC MINH (${riskScore}/100) — Có yếu tố bất thường, kiểm tra kỹ nguồn`;
    barColor = "#b45309";
  }

  const breakdownHtml = factors.length
    ? `<div class="risk-breakdown">${factors
        .map(
          (f) => `
          <div class="risk-chip">
            <span><strong>${escapeHtml(f.label)}</strong> — ${escapeHtml(f.detail)}</span>
            <strong>${escapeHtml(f.pts)}</strong>
          </div>`
        )
        .join("")}</div>`
    : `<p style="margin-top:8px;">Dù điểm rủi ro thấp, em vẫn nên truy cập qua ứng dụng hoặc địa chỉ quen thuộc.</p>`;

  scanResult.className = `scan-result ${levelClass}`;
  scanResult.innerHTML = `
    <strong>${escapeHtml(levelTitle)}</strong>
    <div class="risk-meter"><div class="risk-meter-fill" style="width:${riskScore}%;background:${barColor};"></div></div>
    ${breakdownHtml}
  `;
  scanResult.classList.remove("hidden");

  recordTelemetry("url_scan", { host, riskScore, factorsCount: factors.length });
}

if (scanBtn) scanBtn.addEventListener("click", analyzeUrl);
if (urlInput) {
  urlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") analyzeUrl();
  });
}

// ===== 5. MINI-GAME SOI TIN NHẮN =====
const simMessages = [
  {
    sender: "Người gửi: FB-HO-TRO-2026 (Số lạ)",
    parts: [
      { text: "THÔNG BÁO: " },
      { text: "Tài khoản của bạn sẽ bị khóa sau 15 phút nữa", clue: true, note: "Thúc giục thời gian gấp gáp để người dùng hoảng sợ." },
      { text: " vì vi phạm tiêu chuẩn. Vui lòng truy cập " },
      { text: "http://xac-minh-f4cebook.xyz", clue: true, note: "Tên miền giả mạo (f4cebook, .xyz) và không dùng HTTPS." },
      { text: " và nhập " },
      { text: "mật khẩu cùng mã OTP", clue: true, note: "Không tổ chức uy tín nào yêu cầu mật khẩu hoặc OTP qua tin nhắn." },
      { text: " để mở khóa." }
    ]
  },
  {
    sender: "Người gửi: Zalo - Anh Minh (Tên giống bạn)",
    parts: [
      { text: "Ê em ơi, anh đang bận họp, " },
      { text: "chuyển gấp cho anh 500k", clue: true, note: "Yêu cầu chuyển tiền gấp qua mạng rất dễ do tài khoản bị chiếm." },
      { text: " vào tài khoản " },
      { text: "NGUYEN VAN LA (khác tên người quen)", clue: true, note: "Tên người nhận không khớp người quen." },
      { text: " nhé, " },
      { text: "đừng gọi điện anh đang tắt máy", clue: true, note: "Cố tình ngăn cản việc xác minh trực tiếp." },
      { text: "!" }
    ]
  }
];

let simIdx = 0;
let foundSet = new Set();
let simFalseClicks = 0;
let simStartTime = Date.now();

const simSender = document.getElementById("sim-sender");
const simBody = document.getElementById("sim-body");
const simProgress = document.getElementById("sim-progress");
const simFound = document.getElementById("sim-found");
const simFeedback = document.getElementById("sim-feedback");
const simNext = document.getElementById("sim-next");

function renderSim() {
  if (!simSender || !simBody || !simProgress || !simFound || !simFeedback || !simNext) return;
  foundSet = new Set();
  simFalseClicks = 0;
  simStartTime = Date.now();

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
        simFeedback.innerHTML = `<strong>🚩 Phát hiện chuẩn:</strong> ${escapeHtml(p.note)}`;
        simFeedback.classList.remove("hidden");

        if (foundSet.size === totalClues) {
          const elapsedSec = Math.round((Date.now() - simStartTime) / 1000);
          simFeedback.innerHTML += `<br/><strong>🎉 Xuất sắc! Hoàn thành sau ${elapsedSec}s (bấm nhầm: ${simFalseClicks}).</strong>`;
          simNext.classList.remove("hidden");
          simNext.textContent =
            simIdx < simMessages.length - 1
              ? "Chuyển sang tin nhắn tiếp theo →"
              : "Chơi lại từ Mẫu 1 ↻";
          recordTelemetry("sim_completed", {
            sampleIndex: simIdx,
            elapsedSec,
            falseClicks: simFalseClicks
          });
        }
      });
    } else {
      span.addEventListener("click", () => {
        simFalseClicks++;
        simFeedback.innerHTML = `<strong>💡 Gợi ý:</strong> Đoạn này chưa phải dấu hiệu lừa đảo chính. Hãy tìm cụm từ thúc giục, link lạ hoặc yêu cầu bí mật.`;
        simFeedback.classList.remove("hidden");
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

// ===== 6. TRẮC NGHIỆM 10 CÂU (CÓ TRỘN) & CHỨNG NHẬN =====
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

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

let activeQuiz = shuffleArray(quizQuestions);
let currentQ = 0;
let score = 0;
let questionStartTime = Date.now();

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
  const item = activeQuiz[currentQ];
  questionStartTime = Date.now();

  quizProgress.textContent = `Câu ${currentQ + 1} / ${activeQuiz.length}`;
  progressFill.style.width = `${((currentQ + 1) / activeQuiz.length) * 100}%`;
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
  const item = activeQuiz[currentQ];
  const allBtns = optionsList.querySelectorAll(".option-btn");
  allBtns.forEach((b) => (b.disabled = true));

  const isCorrect = idx === item.answer;
  const responseMs = Date.now() - questionStartTime;

  if (isCorrect) {
    clickedBtn.classList.add("correct");
    score++;
    if (quizScore) quizScore.textContent = score;
    explanationBox.innerHTML = `<strong>✅ Chính xác!</strong> ${escapeHtml(item.explain)}`;
  } else {
    clickedBtn.classList.add("wrong");
    if (allBtns[item.answer]) allBtns[item.answer].classList.add("correct");
    explanationBox.innerHTML = `<strong>❌ Chưa đúng rồi!</strong> ${escapeHtml(item.explain)}`;
  }

  recordTelemetry("quiz_answer", {
    questionIndex: currentQ,
    isCorrect,
    responseMs
  });

  explanationBox.classList.remove("hidden");
  nextBtn.textContent = currentQ < activeQuiz.length - 1 ? "Câu tiếp theo →" : "Xem kết quả";
  nextBtn.classList.remove("hidden");
}

if (nextBtn) {
  nextBtn.addEventListener("click", () => {
    currentQ++;
    if (currentQ < activeQuiz.length) {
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
    resultDesc.textContent = `Em đã trả lời đúng ${score} / ${activeQuiz.length} câu hỏi.`;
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

  recordTelemetry("quiz_finished", { score, total: activeQuiz.length });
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
    if (certScore) certScore.textContent = `${score}/${activeQuiz.length}`;
    if (certDate) {
      const today = new Date();
      certDate.textContent = `Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}`;
    }
    if (certificateCard) certificateCard.classList.remove("hidden");
  });
}

if (restartBtn) {
  restartBtn.addEventListener("click", () => {
    activeQuiz = shuffleArray(quizQuestions);
    currentQ = 0;
    score = 0;
    if (quizScore) quizScore.textContent = "0";
    if (quizResult) quizResult.classList.add("hidden");
    if (quizBody) quizBody.classList.remove("hidden");
    loadQuestion();
  });
}

loadQuestion();

// ===== 7. TIỆN ÍCH CHO GIÁO VIÊN / BÁO CÁO KHKT (CONSOLE / CHẾ ĐỘ HÒA NHẬP) =====
window.KHKT_TOOLS = {
  exportCsv: exportTelemetryCsv,
  toggleHighContrast: () => document.body.classList.toggle("high-contrast"),
  toggleLargeText: () => document.body.classList.toggle("large-text"),
  clearLogs: () => localStorage.removeItem(TELEMETRY_KEY)
};
document.getElementById("toggle-contrast-btn")?.addEventListener("click", () => {
  document.body.classList.toggle("high-contrast");
});
document.getElementById("toggle-text-btn")?.addEventListener("click", () => {
  document.body.classList.toggle("large-text");
});
document.getElementById("read-tab-btn")?.addEventListener("click", () => {
  const active = document.querySelector(".tab-panel.active");
  if (!active || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(active.innerText.slice(0, 1200));
  utter.lang = "vi-VN";
  window.speechSynthesis.speak(utter);
});
document.getElementById("print-cert-btn")?.addEventListener("click", () => window.print());
document.getElementById("export-csv-btn")?.addEventListener("click", exportTelemetryCsv);