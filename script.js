const questions = [
  {
    tag: "Tin nhắn trúng thưởng",
    text: "Bạn nhận được tin nhắn: 'Chúc mừng bạn trúng thưởng iPhone 16 Pro! Hãy bấm vào đường link dưới đây và đăng nhập Facebook để nhận quà.' Bạn sẽ làm gì?",
    options: [
      "Bấm vào link và đăng nhập ngay kẻo hết hạn.",
      "Gửi tin nhắn này cho bạn bè cùng nhận thưởng.",
      "Không bấm vào link, xóa tin nhắn và báo cho bố mẹ/thầy cô biết.",
      "Nhắn tin hỏi lại người gửi xem có thật không rồi mới đăng nhập."
    ],
    correct: 2,
    explain: "Không có chương trình trúng thưởng nào yêu cầu bạn đăng nhập mật khẩu mạng xã hội qua đường link lạ. Đây là chiêu lừa đảo đánh cắp tài khoản."
  },
  {
    tag: "Giả mạo người thân / bạn bè",
    text: "Một tài khoản Zalo có ảnh đại diện giống hệt bạn thân của bạn nhắn tin: 'Mình đang cần nạp gấp 200k thẻ điện thoại, gửi giúp mình mã thẻ nhé, mai mình trả.' Bạn nên xử lý thế nào?",
    options: [
      "Mua thẻ gửi ngay để giúp bạn lúc khó khăn.",
      "Gọi điện thoại trực tiếp qua số điện thoại thật của bạn để xác minh.",
      "Chụp ảnh màn hình và hỏi mượn thêm bạn khác.",
      "Chuyển khoản một nửa trước cho chắc ăn."
    ],
    correct: 1,
    explain: "Kẻ gian thường chiếm quyền tài khoản hoặc tạo nick giả để vay tiền. Luôn gọi điện trực tiếp hoặc gặp mặt để kiểm chứng."
  },
  {
    tag: "Bảo mật mã OTP",
    text: "Có người tự xưng là nhân viên nhà mạng gọi đến báo sim bạn sắp bị khóa và yêu cầu đọc mã OTP 6 số vừa gửi về điện thoại. Bạn sẽ làm gì?",
    options: [
      "Đọc ngay mã OTP để sim không bị khóa.",
      "Đọc 3 số đầu thôi cho an toàn.",
      "Từ chối cung cấp mã OTP và cúp máy ngay.",
      "Hỏi tên nhân viên rồi đọc mã OTP."
    ],
    correct: 2,
    explain: "Mã OTP là chìa khóa bảo mật cuối cùng cho tài khoản ngân hàng, ví điện tử và mạng xã hội. Tuyệt đối không cung cấp cho bất kỳ ai."
  },
  {
    tag: "Quà tặng trong game online",
    text: "Trong game, một người lạ nhắn: 'Vào web này nhập tài khoản và mật khẩu game để nhận miễn phí 10.000 kim cương.' Bạn chọn cách nào?",
    options: [
      "Nhập thử vì không mất tiền.",
      "Lờ đi và chặn tài khoản đó, không nhập thông tin vào web lạ.",
      "Lấy tài khoản phụ có ít đồ để nhập thử.",
      "Gửi đường link đó vào nhóm lớp."
    ],
    correct: 1,
    explain: "Các trang web hứa hẹn tặng vật phẩm game miễn phí đều nhằm mục đích đánh cắp tài khoản hoặc phát tán mã độc."
  },
  {
    tag: "Cảnh báo khóa tài khoản",
    text: "Bạn thấy email có tiêu đề: 'Tài khoản của bạn sẽ bị xóa sau 2 giờ nếu không xác minh tại đây.' Nên làm gì?",
    options: [
      "Bấm vào nút 'Xác minh ngay' trong email.",
      "Trả lời email bằng mật khẩu hiện tại của mình.",
      "Kiểm tra kỹ địa chỉ người gửi, không bấm link lạ và nhờ người lớn xem giúp.",
      "Tải tệp đính kèm trong email về máy để đọc hướng dẫn."
    ],
    correct: 2,
    explain: "Kẻ lừa đảo luôn tạo cảm giác gấp gáp (khóa sau 2 giờ) để nạn nhân hoảng loạn và bấm vội vào link giả mạo."
  }
];

let currentQuestion = 0;
let score = 0;

const questionCounter = document.getElementById("question-counter");
const scoreDisplay = document.getElementById("score-display");
const scenarioTag = document.getElementById("scenario-tag");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const feedbackBox = document.getElementById("feedback-box");
const nextBtn = document.getElementById("next-btn");
const quizBox = document.getElementById("quiz-box");
const resultBox = document.getElementById("result-box");
const finalScore = document.getElementById("final-score");
const finalComment = document.getElementById("final-comment");
const restartBtn = document.getElementById("restart-btn");

function loadQuestion() {
  const q = questions[currentQuestion];
  questionCounter.textContent = `Câu ${currentQuestion + 1} / ${questions.length}`;
  scenarioTag.textContent = q.tag;
  questionText.textContent = q.text;
  optionsContainer.innerHTML = "";
  feedbackBox.className = "feedback hidden";
  nextBtn.classList.add("hidden");

  q.options.forEach((opt, index) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.onclick = () => selectAnswer(index, btn);
    optionsContainer.appendChild(btn);
  });
}

function selectAnswer(selectedIndex, selectedBtn) {
  const q = questions[currentQuestion];
  const allButtons = document.querySelectorAll(".option-btn");
  allButtons.forEach((btn) => (btn.disabled = true));

  if (selectedIndex === q.correct) {
    score++;
    selectedBtn.classList.add("correct");
    feedbackBox.className = "feedback correct-bg";
    feedbackBox.innerHTML = `<strong>✅ Chính xác!</strong> ${q.explain}`;
  } else {
    selectedBtn.classList.add("wrong");
    allButtons[q.correct].classList.add("correct");
    feedbackBox.className = "feedback wrong-bg";
    feedbackBox.innerHTML = `<strong>❌ Chưa đúng rồi!</strong> ${q.explain}`;
  }

  scoreDisplay.textContent = `Điểm: ${score}`;
  nextBtn.classList.remove("hidden");
  nextBtn.textContent =
    currentQuestion < questions.length - 1 ? "Câu tiếp theo →" : "Xem kết quả";
}

nextBtn.onclick = () => {
  currentQuestion++;
  if (currentQuestion < questions.length) {
    loadQuestion();
  } else {
    showResult();
  }
};

function showResult() {
  quizBox.classList.add("hidden");
  resultBox.classList.remove("hidden");
  finalScore.textContent = `Bạn đã trả lời đúng ${score} / ${questions.length} câu hỏi.`;

  if (score === questions.length) {
    finalComment.textContent = "Xuất sắc! Bạn có kỹ năng nhận diện lừa đảo trên mạng rất vững vàng.";
  } else if (score >= 3) {
    finalComment.textContent = "Khá tốt! Hãy lưu ý thêm một vài tình huống bị nhầm để luôn an toàn nhé.";
  } else {
    finalComment.textContent = "Bạn cần cẩn thận hơn khi sử dụng Internet. Hãy thử làm lại để nhớ kỹ hơn nhé!";
  }
}

restartBtn.onclick = () => {
  currentQuestion = 0;
  score = 0;
  scoreDisplay.textContent = "Điểm: 0";
  resultBox.classList.add("hidden");
  quizBox.classList.remove("hidden");
  loadQuestion();
};

loadQuestion();