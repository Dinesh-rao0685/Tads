import dotenv from "dotenv"
dotenv.config()

    if(!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not defined in env file");    
    }
    if(!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined in env file");    
    }

const config ={

MONGO_URI:process.env.MONGO_URI,
JWT_SECRET:process.env.JWT_SECRET,
// GOOGLE_CLIENT_ID:process.env.GOOGLE_CLIENT_ID,
// GOOGLE_CLIENT_SECRET:process.env.GOOGLE_CLIENT_SECRET,
// GOOGLE_REFRESH_TOKEN:process.env.GOOGLE_REFRESH_TOKEN,
// GOOGLE_USER_ID:process.env.GOOGLE_USER_ID,
CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
HF_ACCESS_TOKEN: process.env.HF_ACCESS_TOKEN
}
export default config