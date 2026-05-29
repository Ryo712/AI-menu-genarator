import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["list", "submitButton", "counter"]

  connect() {
    console.log("IngredientsController connected successfully!")
    this.validate()
  }

  add(event) {
    if (event) event.preventDefault()
    
    // リストのターゲットが存在するか確認
    if (!this.hasListTarget) return

    const newIndex = this.listTarget.querySelectorAll(".ingredient-field").length

    const fieldHtml = `
      <div class="ingredient-field group flex items-center gap-3" data-index="${newIndex}">
        <div class="flex-1 relative">
          <input type="text"
                 name="ingredients[]"
                 placeholder="例：にんじん、じゃがいも..."
                 class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-amber-400/60 focus:border-transparent backdrop-blur-sm transition-all duration-300"
                 data-action="input->ingredients#validate"
                 autocomplete="off" />
        </div>
        <button type="button"
                data-action="click->ingredients#remove"
                class="p-2 text-white/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                title="削除">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    `

    this.listTarget.insertAdjacentHTML("beforeend", fieldHtml)
    
    // 追加したインプットにフォーカス
    const inputs = this.listTarget.querySelectorAll(".ingredient-field input")
    if (inputs.length > 0) {
      inputs[inputs.length - 1].focus()
    }
    
    this.validate()
  }

  remove(event) {
    if (event) event.preventDefault()
    
    const button = event.currentTarget
    const field = button.closest(".ingredient-field")
    if (field) {
      field.remove()
      this.validate()
    }
  }

  validate() {
    if (!this.hasListTarget) return

    const inputs = this.listTarget.querySelectorAll(".ingredient-field input")
    const filledCount = Array.from(inputs).filter(input => input && input.value.trim() !== "").length

    // カウンターの更新
    if (this.hasCounterTarget) {
      this.counterTarget.textContent = `${filledCount}`
      if (filledCount >= 3) {
        this.counterTarget.className = "text-amber-400 font-semibold"
      } else {
        this.counterTarget.className = "text-white/40"
      }
    }

    // 送信ボタンの制御
    if (this.hasSubmitButtonTarget) {
      if (filledCount >= 3) {
        this.submitButtonTarget.disabled = false
        this.submitButtonTarget.className = "w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-amber-500/25 cursor-pointer"
      } else {
        this.submitButtonTarget.disabled = true
        this.submitButtonTarget.className = "w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg transition-all duration-300 opacity-40 cursor-not-allowed"
      }
    }
  }
}
