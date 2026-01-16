let totalTime = 20 * 60; // 20 phút (sau này lấy từ đề)
let timerInterval;

function startTimer() {
  timerInterval = setInterval(() => {
    totalTime--;

    updateTimerDisplay();

    if (totalTime === 600) alert("⚠️ Còn 10 phút!");
    if (totalTime === 300) alert("⚠️ Còn 5 phút!");
    if (totalTime === 60) alert("⚠️ Còn 1 phút!");

    if (totalTime <= 0) {
      clearInterval(timerInterval);
      submitExam("Hết giờ");
    }
  }, 1000);
}

function updateTimerDisplay() {
  const minutes = Math.floor(totalTime / 60);
  const seconds = totalTime % 60;
  document.getElementById("timer").innerText =
    `⏱ ${minutes}:${seconds.toString().padStart(2, "0")}`;
}
