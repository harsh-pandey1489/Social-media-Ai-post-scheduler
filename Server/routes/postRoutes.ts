import express from "express";
import { generatePost, getGenerations, getPosts, schedulePost } from "../controllers/postController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { upload } from "../config/multer.js";
console.log("✅ postRoutes loaded");
const Postrouter = express.Router();

Postrouter.get("/",protect, getPosts);
Postrouter.get("/generations",protect, getGenerations);
Postrouter.post("/",protect,upload.single("media") ,schedulePost);
Postrouter.post("/generate", protect, generatePost);
export default Postrouter;