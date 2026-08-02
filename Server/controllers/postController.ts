// generate post

import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import { GoogleGenAI } from "@google/genai";
import cloudinary from "../config/cloudinary.js";
import { generation } from "../models/Generation.js";
import { Post } from "../models/Post.js";

//genrate post
//post /api/post/genrate
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

// POST /api/post/generate
export const generatePost = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { prompt, tone, generateImage } = req.body;

    if (!prompt) {
      res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: `
You are a professional social media content creator.

Generate a social media post.

Topic: ${prompt}
Tone: ${tone || "Professional"}

Return ONLY valid JSON in this format:

{
  "content":"",
  "hashtags":"",
  "imagePrompt":""
}
`,
    });

    const rawText = response.text || "";

    let data;

    try {
      data = JSON.parse(rawText);
    } catch {
      const match = rawText.match(/\{[\s\S]*\}/);

      if (!match) {
        throw new Error("Invalid JSON returned by Gemini.");
      }

      data = JSON.parse(match[0]);
    }

    let imageUrl = "";
    let uploadedImage = "";

    


    





    try {
   if (generateImage) {
      imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        data.imagePrompt
      )}`;

      

      const uploadResult = await cloudinary.uploader.upload(imageUrl, {
        folder: "social-scheduler",
      });

      uploadedImage = uploadResult.secure_url;
    }

    const response = await fetch(generateImage);

    if (!response.ok) {
        throw new Error(`Pollinations returned ${response.status}`);
    }

    console.log("Image generated");
} catch (err) {
    console.error("Image generation failed:", err);
}

    const newGeneration = await generation.create({
      user: req.user?._id,
      prompt,
      content: data.content,
      tone,
      mediaUrl: uploadedImage,
      mediaType: generateImage ? "image" : undefined,
    });
    res.status(200).json({
      success: true,
      data: {
        content: data.content,
        hashtags: data.hashtags,
        imagePrompt: data.imagePrompt,
        imageUrl,
      },
    });



  } catch (error: any) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};


//get genrations
// get/api/posts/generations
export const getGenerations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const genrations = await generation.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json(genrations)
  }
  catch (error: any) {
    res.status(500).json({ message: error?.message || "server error" })
  }
}



//get post
// post/api/posts/

export const getPosts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const posts = await Post.find({ user: req.user._id });
    res.json(posts)
  }
  catch (error: any) {
    res.status(500).json({ message: error?.message || "Server error" })
  }
}


// DELETE /api/posts/generations/:id
export const deleteGeneration = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const generationId = req.params.id;

    const deletedGeneration = await generation.findOneAndDelete({
      _id: generationId,
      user: req.user?._id,
    });

    if (!deletedGeneration) {
      res.status(404).json({
        success: false,
        message: "Generation not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Generation deleted successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Server Error",
    });
  }
};

//schedule post 
//post /api/posts
export const schedulePost = async (req: AuthRequest, res: Response) => {
  try {
    console.log("===== schedulePost called =====");
    console.log("Body:", req.body);
    console.log("User:", req.user);
    console.log("File:", req.file);
 
    const { content, platforms, scheduledFor, status } = req.body
    let parsedPlatforms = platforms
    if (typeof platforms === "string") {
      try {
        parsedPlatforms = JSON.parse(platforms)
      } catch (e) {
        parsedPlatforms = platforms.split(",")
      }
    }

    let mediaUrl: string | undefined = req.body.mediaUrl
    let mediaType: "image" | "video" | undefined = req.body.mediaType;
    if (req.file) {
      const result = await new Promise<any>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({
          resource_type: "auto",
          folder: "social-scheduler"
        }, (error, result) => {
          if (error) reject(error);
          else resolve(result)
        }
        )

        stream.end(req.file!.buffer)
      })
      mediaUrl = result.secure_url;
      mediaType = result.resource_type === "video" ? "video" : "image"
    }

    const post = await Post.create({
      user: req.user._id,
      content,
      platforms: parsedPlatforms,
      mediaType,
      mediaUrl,
      scheduledFor,
      status
    })

    res.status(202).json(post)

  } catch (error: any) {
  console.error(error);

  res.status(500).json({
    success: false,
    message: error.message,
    stack: error.stack
  });
}
}
