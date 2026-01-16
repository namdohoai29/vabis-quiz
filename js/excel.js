let allQuestions = [];

function processExcel() {
  const file = document.getElementById("excelFile").files[0];
  const examName = document.getElementById("examName").value;
  const count = parseInt(document.getElementById("questionCount").value);

  if (!file || !examName) {
    alert("Vui lòng chọn file và nhập tên đề");
    return;
  }

  const reader = new FileReader();
  reader.onload = e => {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });
    const sheet = workbook.Sheets["QUESTION_BANK"];
    const json = XLSX.utils.sheet_to_json(sheet);

    // Lọc theo tên đề
    const filtered = json.filter(q =>
  q.TenDe && q.TenDe.trim().toUpperCase() === examName.trim().toUpperCase()
);


    if (filtered.length < count) {
      alert("Không đủ số câu hỏi cho đề này!");
      return;
    }

    // Random câu hỏi
    const selected = shuffle(filtered).slice(0, count);

    // Lưu đề vào localStorage
    localStorage.setItem("currentExam", JSON.stringify(selected));

    alert("Tạo đề thành công!");
    window.location.href = "exam.html";
  };

  reader.readAsArrayBuffer(file);
}

function shuffle(arr) {
  return arr.sort(() => Math.random() - 0.5);
}
