import dotenv from "dotenv";
dotenv.config();

import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

export { cloudinary };

export const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "wonderlust_images",
    allowedFormats: ["png", "jpg", "jpeg"],
  },
});