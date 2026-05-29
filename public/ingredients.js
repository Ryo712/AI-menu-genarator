document.addEventListener("DOMContentLoaded", () => {
  console.log("AI Menu Generator JS Loaded successfully!");

  const listContainer = document.getElementById("ingredients-list");
  const addButton = document.getElementById("add-ingredient-btn");
  const submitButton = document.getElementById("submit-recipe-btn");
  const counter = document.getElementById("ingredients-counter");

  if (!listContainer || !addButton || !submitButton || !counter) {
    console.error("Required DOM elements not found!");
    return;
  }

  // 初期状態のバリデーションを実行
  validateInputs();

  // 食材入力フィールドを追加する関数
  addButton.addEventListener("click", (e) => {
    e.preventDefault();

    const fields = listContainer.querySelectorAll(".ingredient-field");
    const newIndex = fields.length;

    const fieldHtml = `
      <div class="ingredient-field group flex items-center gap-3 animate-slide-in" data-index="${newIndex}">
        <div class="flex-1 relative">
          <input type="text"
                 name="ingredients[]"
                 placeholder="例：にんじん、じゃがいも..."
                 class="ingredient-input w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-transparent backdrop-blur-sm transition-all duration-300"
                 autocomplete="off" />
        </div>
        <button type="button"
                class="remove-ingredient-btn p-2 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                title="削除">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    `;

    listContainer.insertAdjacentHTML("beforeend", fieldHtml);

    // 追加したフィールドの要素を取得して処理を設定
    const newField = listContainer.lastElementChild;
    const newInput = newField.querySelector(".ingredient-input");
    const removeBtn = newField.querySelector(".remove-ingredient-btn");

    // フォーカス
    if (newInput) {
      newInput.focus();
      newInput.addEventListener("input", validateInputs);
    }

    // 削除ボタンイベント
    if (removeBtn) {
      removeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        newField.remove();
        validateInputs();
      });
    }

    validateInputs();
  });

  // 最初のインプットへのイベント登録
  const firstInput = listContainer.querySelector(".ingredient-input");
  if (firstInput) {
    firstInput.addEventListener("input", validateInputs);
  }

  // リアルタイムバリデーション
  function validateInputs() {
    const inputs = listContainer.querySelectorAll(".ingredient-input");
    const filledCount = Array.from(inputs).filter(input => input && input.value.trim() !== "").length;

    // カウンターの更新
    if (counter) {
      counter.textContent = filledCount.toString();
      if (filledCount >= 3) {
        counter.className = "text-amber-400 font-semibold";
      } else {
        counter.className = "text-white/40";
      }
    }

    // 送信ボタンの制御
    if (submitButton) {
      if (filledCount >= 3) {
        submitButton.removeAttribute("disabled");
        submitButton.className = "w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/25 cursor-pointer";
      } else {
        submitButton.setAttribute("disabled", "disabled");
        submitButton.className = "w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg transition-all duration-300 opacity-40 cursor-not-allowed";
      }
    }
  }
});
