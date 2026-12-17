import rateLimit from "express-rate-limit";
import config from "../config/config.js";
import { cloudinary } from "../config/cloudinary.config.js";

const getCloudflareCredentials = () => ({
  accountId: (
    config.CLOUDFLARE_ACCOUNT_ID ||
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    ""
  ).trim(),
  apiToken: (
    config.CLOUDFLARE_API_TOKEN ||
    process.env.CLOUDFLARE_API_TOKEN ||
    ""
  ).trim(),
  apiKey: (
    config.CLOUDFLARE_API_KEY ||
    process.env.CLOUDFLARE_API_KEY ||
    ""
  ).trim(),
  email: (
    config.CLOUDFLARE_EMAIL ||
    process.env.CLOUDFLARE_EMAIL ||
    ""
  ).trim(),
});

const initCreds = getCloudflareCredentials();

if (
  initCreds.accountId &&
  (initCreds.apiToken || (initCreds.apiKey && initCreds.email))
) {
  console.log(
    "Poster generator ready: Cloudflare Workers AI (flux-1-schnell) configured.",
  );
} else {
  console.warn(
    "WARNING: Cloudflare credentials are incomplete in .env; poster generation requires CLOUDFLARE_ACCOUNT_ID and either CLOUDFLARE_API_TOKEN or CLOUDFLARE_EMAIL + CLOUDFLARE_API_KEY.",
  );
}

const VEHICLE_POSTER_SPECS = {
  cab: {
    width: 1200,
    height: 900,
    layoutPrompt:
      "4:3 rectangular horizontal poster layout, clean balanced medium-large headline typography and clear readable product visuals",
  },
  auto: {
    width: 1024,
    height: 1024,
    layoutPrompt:
      "1:1 square poster layout, bold large centered headline typography readable from a distance",
  },
  bus: {
    width: 1600,
    height: 900,
    layoutPrompt:
      "16:9 wide horizontal panoramic banner poster layout, large high-impact display headline and wide balanced composition",
  },
  truck: {
    width: 1800,
    height: 900,
    layoutPrompt:
      "2:1 extra-wide billboard poster layout, massive oversized display headline typography and clean minimal focal imagery",
  },
};

const VISUAL_STYLE_SPECS = {
  minimal:
    "clean minimalist commercial poster design, generous clean negative space, crisp medium-weight sans-serif typography, refined harmonious color palette",
  bold:
    "bold vibrant commercial poster design, high-contrast saturated colors, heavy oversized display typography",
  dark:
    "luxury dark editorial commercial poster design, deep charcoal and black tones with subtle gold metallic accents, refined typography",
  eco:
    "fresh bright modern commercial poster design, airy natural tones, crisp modern typography and vibrant accents",
};

const buildPosterPrompt = (brandPrompt, vehicleFormat, stylePreset) => {
  const formatSpec = VEHICLE_POSTER_SPECS[vehicleFormat] || VEHICLE_POSTER_SPECS.cab;
  const styleSpec = VISUAL_STYLE_SPECS[stylePreset] || VISUAL_STYLE_SPECS.minimal;
  return {
    formatSpec,
    composedPrompt: [
      `Flat 2D printable commercial brand advertisement poster artwork only for: ${brandPrompt}.`,
      `Poster proportions and text sizing: ${formatSpec.layoutPrompt}.`,
      `Visual style: ${styleSpec}.`,
      "Pure flat 2D print-ready graphic advertisement artwork only, full-bleed edge-to-edge canvas, isolated product and brand layout.",
    ].join(" "),
  };
};

// 1. Rate Limiting (एक IP से 15 मिनट में सिर्फ 10 रिक्वेस्ट)
export const posterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many requests, please try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

async function callCloudflareModel(url, headers, prompt) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      steps: 4,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    let parsedMessage = "";
    try {
      const parsed = JSON.parse(errorBody);
      parsedMessage =
        parsed?.errors?.[0]?.message || parsed?.messages?.[0]?.message || "";
    } catch {
      parsedMessage = "";
    }
    const error = new Error(
      parsedMessage
        ? `Cloudflare API error (${response.status}): ${parsedMessage}`
        : `Cloudflare API error (${response.status}): ${errorBody.slice(0, 220)}`,
    );
    error.statusCode = response.status;
    throw error;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.startsWith("image/")) {
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    return `data:${contentType.split(";")[0]};base64,${base64}`;
  }

  const result = await response.json();
  if (!result?.success || !result?.result?.image) {
    throw new Error("Cloudflare returned no generated image.");
  }

  return `data:image/jpeg;base64,${result.result.image}`;
}

async function generatePosterWithCloudflare(prompt) {
  const { accountId, apiToken, apiKey, email } = getCloudflareCredentials();

  if (!accountId || (!apiToken && !(apiKey && email))) {
    const err = new Error("Cloudflare credentials are missing.");
    err.statusCode = 500;
    throw err;
  }

  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;

  // Prefer Global API Key + Email if both are set, or Bearer API Token when configured
  const authAttempts = [];
  if (apiToken) {
    authAttempts.push({
      mode: "Bearer Token",
      headers: { Authorization: `Bearer ${apiToken}` },
    });
  }
  if (apiKey && email) {
    authAttempts.push({
      mode: "Global API Key",
      headers: { "X-Auth-Email": email, "X-Auth-Key": apiKey },
    });
  }

  let lastError = null;
  for (const attempt of authAttempts) {
    try {
      return await callCloudflareModel(url, attempt.headers, prompt);
    } catch (err) {
      lastError = err;
      console.error(`Cloudflare ${attempt.mode} failed:`, err?.message);
      if (err?.statusCode !== 401 && err?.statusCode !== 403) {
        throw err;
      }
    }
  }

  throw lastError || new Error("Cloudflare authentication failed.");
}

export const generateCampaignPoster = async (req, res) => {
  try {
    // 2. Prompt Sanitization (इनपुट को क्लीन और ट्रिम करना)
    const rawPrompt = req.body.prompt;
    if (!rawPrompt || typeof rawPrompt !== "string") {
      return res
        .status(400)
        .json({ success: false, message: "Valid prompt is required" });
    }

    const cleanPrompt = rawPrompt.trim().substring(0, 500);
    const vehicleFormat = String(req.body.vehicleFormat || "cab").toLowerCase();
    const stylePreset = String(req.body.stylePreset || "minimal").toLowerCase();

    const { formatSpec, composedPrompt } = buildPosterPrompt(
      cleanPrompt,
      vehicleFormat,
      stylePreset,
    );

    const dataUrl = await generatePosterWithCloudflare(composedPrompt);

    let finalImageUrl = dataUrl;
    if (
      config.CLOUDINARY_CLOUD_NAME &&
      config.CLOUDINARY_API_KEY &&
      config.CLOUDINARY_API_SECRET
    ) {
      try {
        const uploaded = await cloudinary.uploader.upload(dataUrl, {
          folder: "transit_marketplace/ai_posters",
          resource_type: "image",
          transformation: [
            {
              width: formatSpec.width,
              height: formatSpec.height,
              crop: "fill",
              gravity: "auto",
            },
          ],
        });
        if (uploaded?.secure_url) {
          finalImageUrl = uploaded.secure_url;
        }
      } catch (uploadErr) {
        console.error(
          "Cloudinary poster upload failed, falling back to dataUrl:",
          uploadErr?.message,
        );
      }
    }

    return res.status(200).json({
      success: true,
      imageUrl: finalImageUrl,
    });
  } catch (error) {
    const status =
      error?.statusCode >= 400 && error?.statusCode < 500
        ? error.statusCode
        : 500;
    console.error("AI Generation Error:", status, error?.message || error);

    const message =
      status === 401 || status === 403
        ? "Cloudflare 401 Authentication error: grant 'Account > Workers AI > Read/Edit' to your API Token or add CLOUDFLARE_EMAIL for your Global API Key."
        : status === 429
        ? "Cloudflare Workers AI rate limit exceeded. Please try again shortly."
        : error?.message || "AI Server is busy or network issue. Please try again.";

    return res.status(status).json({
      success: false,
      message,
    });
  }
};
