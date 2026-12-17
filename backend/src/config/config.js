import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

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
CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
CLOUDFLARE_API_KEY: process.env.CLOUDFLARE_API_KEY,
CLOUDFLARE_EMAIL: process.env.CLOUDFLARE_EMAIL
}
export default config