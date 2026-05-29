class RecipesController < ApplicationController
  def index
  end

  def generate
    # 空文字列を除去して食材リストを作成
    @ingredients = params[:ingredients]&.reject(&:blank?) || []

    if @ingredients.length < 3
      flash[:alert] = "食材を3つ以上入力してください。"
      redirect_to root_path and return
    end

    service = GeminiService.new
    @recipe = service.generate_recipe(@ingredients)
    @image_data = service.generate_image(@recipe[:dish_name])

    render :result
  rescue StandardError => e
    Rails.logger.error("RecipesController#generate error: #{e.message}")
    flash[:alert] = "レシピの生成中にエラーが発生しました。もう一度お試しください。"
    redirect_to root_path
  end
end
