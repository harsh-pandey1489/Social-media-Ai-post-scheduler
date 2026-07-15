import express from "express";
import { generatePost } from "../controllers/postController.js";
import { protect } from "../middlewares/authMiddleware.js";
console.log("✅ postRoutes loaded");
const Postrouter = express.Router();

Postrouter.post("/generate", generatePost);
Postrouter.get("/test", (req, res) => {
  res.send("Post route working");
});
export default Postrouter;