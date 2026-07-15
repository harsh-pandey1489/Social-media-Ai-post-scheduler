// generate post

import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import { GoogleGenAI } from "@google/genai";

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
    const { prompt, tone } = req.body;

    if (!prompt) {
      res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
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

    res.status(200).json({
      success: true,
      data: {
        content: data.content,
        hashtags: data.hashtags,
        imagePrompt: data.imagePrompt,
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
export const getGenerations=async(req:AuthRequest,res:Response):Promise<void>=>{

}



//get post
// post/api/posts/

export const getPosts= async(req:AuthRequest, res:Response):Promise<void>=>{

}


//schedule post 
//post /api/posts
export const schedulePost= async(req:AuthRequest, res:Response):Promise<void>=>{

}
