import { HfInference } from "@huggingface/inference";
import rateLimit from 'express-rate-limit';
import config from "../config/config.js";
const{HF_ACCESS_TOKEN} = config
// 3. Environment Validation (सर्वर स्टार्ट होते ही टोकन चेक करें)
if (!process.env.HF_ACCESS_TOKEN) {
  console.error("FATAL ERROR: HF_ACCESS_TOKEN is not defined in .env");
  process.exit(1); 
}

const hf = new HfInference(process.env.HF_ACCESS_TOKEN);

// 1. Rate Limiting (एक IP से 15 मिनट में सिर्फ 10 रिक्वेस्ट)
export const posterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 10,
  message: { success: false, message: "Too many requests, please try again after 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

export const generateCampaignPoster = async (req, res) => {
  try {
    // 2. Prompt Sanitization (इनपुट को क्लीन और ट्रिम करना)
    const rawPrompt = req.body.prompt;
    if (!rawPrompt || typeof rawPrompt !== 'string') {
      return res.status(400).json({ success: false, message: "Valid prompt is required" });
    }

    const cleanPrompt = rawPrompt.trim().substring(0, 500); 

    // AI मॉडल से इमेज जनरेट करना
    const response = await hf.textToImage({
      model: "stabilityai/stable-diffusion-xl-base-1.0",
      inputs: cleanPrompt,
      parameters: {
        negative_prompt: "blurry, bad quality, distorted, low resolution",
      },
    });

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = buffer.toString("base64");
    const dataUrl = `data:image/jpeg;base64,${base64Image}`;

    return res.status(200).json({
      success: true,
      imageUrl: dataUrl,
    });

  } catch (error) {
    console.error("AI Generation Error:", error);
    return res.status(500).json({
      success: false,
      message: "AI Server is busy or network issue. Please try again.",
    });
  }
};