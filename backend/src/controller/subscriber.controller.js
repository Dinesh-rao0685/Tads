import Subscriber from "../model/subscriber.model.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const subscribeNewsletter = async (req, res) => {
  try {
    const rawEmail = req.body?.email;
    if (!rawEmail || typeof rawEmail !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const email = rawEmail.trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const existing = await Subscriber.findOne({ email }).lean();
    if (existing) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: "You're already subscribed to TransitAds updates.",
      });
    }

    await Subscriber.create({ email });

    return res.status(201).json({
      success: true,
      alreadySubscribed: false,
      message: "Subscribed to TransitAds updates!",
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: "You're already subscribed to TransitAds updates.",
      });
    }
    console.error("Newsletter subscribe error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not complete subscription. Please try again.",
    });
  }
};
