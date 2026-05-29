class GeminiService
  GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta".freeze

  def initialize
    @api_key = ENV["GEMINI_API_KEY"]
  end

  # 食材リストからレシピを生成
  # @param ingredients [Array<String>] 食材の配列
  # @return [Hash] { dish_name:, materials:, steps: }
  def generate_recipe(ingredients)
    if @api_key.blank?
      Rails.logger.warn("GEMINI_API_KEY is not set. Returning stub data.")
      return stub_recipe(ingredients)
    end

    prompt = build_recipe_prompt(ingredients)

    conn = Faraday.new(url: GEMINI_API_BASE) do |f|
      f.request :json
      f.response :json
      f.adapter Faraday.default_adapter
    end

    response = conn.post("models/gemini-2.0-flash:generateContent?key=#{@api_key}") do |req|
      req.body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              dish_name: { type: "STRING", description: "料理名" },
              materials: {
                type: "ARRAY",
                items: { type: "STRING" },
                description: "材料リスト（分量付き）"
              },
              steps: {
                type: "ARRAY",
                items: { type: "STRING" },
                description: "作り方の手順"
              }
            },
            required: %w[dish_name materials steps]
          }
        }
      }
    end

    if response.success?
      # APIキーのエラーがJSON内に含まれている場合も考慮
      if response.body.is_a?(Hash) && response.body.key?("error")
        Rails.logger.error("Gemini API returned error body: #{response.body}")
        return stub_recipe(ingredients)
      end

      result_text = response.body.dig("candidates", 0, "content", "parts", 0, "text")
      if result_text.present?
        JSON.parse(result_text, symbolize_names: true)
      else
        stub_recipe(ingredients)
      end
    else
      Rails.logger.error("Gemini API error: #{response.status} - #{response.body}")
      stub_recipe(ingredients)
    end
  rescue StandardError => e
    Rails.logger.error("GeminiService#generate_recipe error: #{e.message}")
    stub_recipe(ingredients)
  end

  # 料理名から完成イラストを生成
  # @param dish_name [String] 料理名
  # @return [String] Base64エンコードされた画像データ
  def generate_image(dish_name)
    if @api_key.blank?
      Rails.logger.warn("GEMINI_API_KEY is not set. Returning nil for image.")
      return nil
    end

    conn = Faraday.new(url: GEMINI_API_BASE) do |f|
      f.request :json
      f.response :json
      f.adapter Faraday.default_adapter
      f.options.timeout = 60
    end

    # Google AI StudioのImagen 3用エンドポイント: generateImages
    response = conn.post("models/imagen-3.0-generate-002:generateImages?key=#{@api_key}") do |req|
      req.body = {
        prompt: "A beautiful, appetizing, premium food illustration of #{dish_name}, Japanese home cooking style, on a white clean plate, top-down view, warm lighting, dynamic colorful design, highly detailed recipe art",
        numberOfImages: 1,
        outputMimeType: "image/jpeg",
        aspectRatio: "1:1"
      }
    end

    if response.success?
      # generateImages のレスポンスは generatedImages[0].image.imageBytes に Base64データが入っています
      img_bytes = response.body.dig("generatedImages", 0, "image", "imageBytes")
      if img_bytes.present?
        img_bytes
      else
        Rails.logger.error("Imagen API returned success but no imageBytes found in: #{response.body}")
        nil
      end
    else
      Rails.logger.error("Imagen API error: #{response.status} - #{response.body}")
      nil
    end
  rescue StandardError => e
    Rails.logger.error("GeminiService#generate_image error: #{e.message}")
    nil
  end

  private

  def build_recipe_prompt(ingredients)
    <<~PROMPT
      あなたはプロの料理人です。
      以下の食材をすべて使った、家庭で簡単に作れるおすすめ料理のレシピを1つ考えてください。

      【食材】
      #{ingredients.join("、")}

      以下の形式でJSON出力してください：
      - dish_name: 料理名（日本語）
      - materials: 材料リスト（分量付き、配列）
      - steps: 作り方の手順（番号付きで、配列）
    PROMPT
  end

  def stub_recipe(ingredients)
    {
      dish_name: "#{ingredients.first}と#{ingredients[1]}の特製炒め",
      materials: ingredients.map { |i| "#{i} … 適量" } + [ "塩 … 少々", "こしょう … 少々", "サラダ油 … 大さじ1" ],
      steps: [
        "食材をそれぞれ一口大に切る。",
        "フライパンにサラダ油を熱し、火の通りにくい食材から順に炒める。",
        "全体に火が通ったら、塩・こしょうで味を調える。",
        "お皿に盛り付けて完成。"
      ]
    }
  end
end
