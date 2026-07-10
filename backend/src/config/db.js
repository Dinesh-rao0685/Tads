import mongoose from "mongoose";
import config from "./config.js";
const connectdb = async () => {
  try {
    await mongoose.connect(config.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("Connected to MongoDB");
  } catch (err) {
    console.error(err);
  }
};
export default connectdb