import config from './config.js';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

// Cloudinary को कॉन्फ़िगर करें
cloudinary.config({
  cloud_name: config.CLOUDINARY_CLOUD_NAME,
  api_key: config.CLOUDINARY_API_KEY,
  api_secret: config.CLOUDINARY_API_SECRET,
});

// स्टोरेज सेटिंग्स बनाएं (यह तय करेगा कि फाइल क्लाउड पर कहाँ और किस फॉर्मेट में जाएगी)
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'transit_marketplace', // क्लाउड पर इस नाम का फोल्डर बनेगा
    allowed_formats: ['jpg', 'png', 'jpeg'], // सिर्फ इमेजेस अलाउड हैं
    transformation: [{ width: 800, height: 600, crop: 'limit' }] // इमेज को ऑटो-ऑप्टिमाइज़ करने के लिए
  },
});

export { cloudinary };
export const upload = multer({ storage: storage });