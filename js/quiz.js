let quizData = JSON.parse(localStorage.getItem("currentExam")) || [];
let current = 0;
let score = 0;
let violation = "";

function startExam() {
  const hoTen = document.getElementById("hoTen").value.trim();
  const lop = document.getElementById("lop").value.trim();
  const inputPass = document.getElementById("examPasswordInput").value;

  if (!hoTen || !lop) {
    alert("Vui lòng nhập đầy đủ Họ tên và Lớp!");
    return;
  }

  const config = JSON.parse(localStorage.getItem("examConfig")) || {};

  // Kiểm tra mật khẩu
  if (config.matKhau && inputPass !== config.matKhau) {
    alert("Sai mật khẩu đề!");
    return;
  }

  // Kiểm tra thời gian
  const now = new Date();
  if (config.startTime && now < new Date(config.startTime)) {
    alert("Đề thi chưa mở!");
    return;
  }
  if (config.endTime && now > new Date(config.endTime)) {
    alert("Đề thi đã đóng!");
    return;
  }

  localStorage.setItem("studentInfo", JSON.stringify({ hoTen, lop }));

  document.getElementById("studentForm").style.display = "none";
  document.getElementById("examArea").style.display = "block";
  document.getElementById("timer").style.display = "inline";

  enterFullscreen();
  loadQuestion();
  startTimer();
}


// ❗ KIỂM TRA DỮ LIỆU
if (!quizData.length) {
  alert("Không có dữ liệu đề thi. Vui lòng tạo đề lại!");
  window.location.href = "admin.html";
}

// ===== HIỂN THỊ CÂU HỎI =====
function loadQuestion() {
  const q = quizData[current];
  if (!q) return;

  document.getElementById("question").innerText =
    `Câu ${current + 1}: ${q.Question_VN}`;

  let options = [
    { key: "A", text: q.A },
    { key: "B", text: q.B },
    { key: "C", text: q.C },
    { key: "D", text: q.D }
  ];

  // Random đáp án
  options = options.sort(() => Math.random() - 0.5);

  const optionsDiv = document.getElementById("options");
  optionsDiv.innerHTML = "";

  options.forEach(opt => {
    optionsDiv.innerHTML += `
      <div>
        <label>
          <input type="radio" name="answer" value="${opt.key}"
            ${q.selected === opt.key ? "checked" : ""}>
          ${opt.key}. ${opt.text}
        </label>
      </div>
    `;
  });
}

// ===== LƯU ĐÁP ÁN =====
function saveAnswer() {
  const checked = document.querySelector('input[name="answer"]:checked');
  if (checked) {
    quizData[current].selected = checked.value;
  }
}

// ===== CÂU TIẾP =====
function nextQuestion() {
  saveAnswer();
  if (current < quizData.length - 1) {
    current++;
    loadQuestion();
  } else {
    submitExam("Hoàn thành bài");
  }
}

// ===== NỘP BÀI =====
function submitExam(reason) {
  saveAnswer();

  score = 0;
  quizData.forEach(q => {
    if (q.selected === q.CorrectAnswer) score++;
  });

  const pointPerQuestion = 10 / quizData.length;
  const totalScore = (score * pointPerQuestion).toFixed(2);

  const studentInfo = JSON.parse(localStorage.getItem("studentInfo")) || {
    hoTen: "Chưa nhập",
    lop: "Chưa nhập"
  };

  const payload = {
    hoTen: studentInfo.hoTen,
    lop: studentInfo.lop,
    tenDe: quizData[0].TenDe || "",
    diem: totalScore,
    soCauDung: score + "/" + quizData.length,
    viPham: reason
  };

  fetch("https://script.google.com/macros/s/AKfycby1pTIifhwrHBAQpsAWkwNRt4xssxi8fFsE8yI_pyl3VevBEar4rAGmrtOxNISU0SZ-og/exec", {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  alert(
    `Bài thi đã nộp!\n` +
    `Điểm: ${totalScore}\n` +
    `Đúng: ${score}/${quizData.length}`
  );

  localStorage.removeItem("currentExam");
  window.location.href = "index.html";
}


/* ===== ANTI-CHEAT ===== */

function enterFullscreen() {
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  enterFullscreen();
  loadQuestion();
});

document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement) {
    submitExam("Thoát fullscreen");
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    submitExam("Thoát tab");
  }
});

document.addEventListener("contextmenu", e => e.preventDefault());

document.addEventListener("keydown", e => {
  if (
    e.key === "F12" ||
    (e.ctrlKey && e.key.toLowerCase() === "c") ||
    (e.ctrlKey && e.key.toLowerCase() === "u")
  ) {
    e.preventDefault();
  }
});
