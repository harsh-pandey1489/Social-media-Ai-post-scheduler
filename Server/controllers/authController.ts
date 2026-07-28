//Register User
//POST /api/auth/register

import { Response, Request } from "express"
import { OAuth2Client } from "google-auth-library";
import bcrypt from 'bcrypt'
import jwt  from "jsonwebtoken";
import { User } from "../models/user.js";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);



const generateToken=(id:string)=>{
  return jwt.sign({id},process.env.JWT_SECRET||"fallback_secret",{expiresIn:'30d'})
}
export const registerUser = async (req: Request, res: Response): Promise<void> => {
    try {
        
        const { name, email, password } = req.body;
        const userExists = await User.findOne({ email })
        if (userExists) {
            res.status(404).json({ message: "User already exists" })
            return
        }

        const salt=await bcrypt.genSalt(10);
        const hashedPassword=await bcrypt.hash(password,salt)

        const user=await User.create({name,email,password:hashedPassword});

  if(user){
    res.status(201).json({_id:user._id,name:user.name, email:user.email, token:generateToken(user._id.toString())})

  }
  else{
    res.status(400).json({message:"invalid user data"})
  }
    }
    catch (error) {
     res.status(500).json({message:"Inavlid user data"})
    }
}


//google login

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        message: "Google token is required",
      });
    }

    // Verify Google token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload) {
      return res.status(401).json({
        message: "Invalid Google token",
      });
    }

    const {
      email,
      name,
      picture,
      sub,
    } = payload;

    // Check if user already exists
    let user = await User.findOne({ email });

    // Create new user if not found
    if (!user) {
  user = await User.create({
    name,
    email,
    googleId: sub,
    avatar: picture,
  });
} else if (!user.googleId) {
  user.googleId = sub;
  user.avatar = picture;
  await user.save();
}

    // Create JWT
    const jwtToken = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET!,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      token: jwtToken,
      user,
    });

  } catch (error: any) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};


//user login 
//post /api/auth/login


export const loginUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email })

        if (user&&(await bcrypt.compare(password, user.password))) {
            res.json({_id:user._id,name:user.name, email:user.email, token:generateToken(user._id.toString())})
        }

        else{
           res.status(401).json({message:"invalid email and password"})
        }}

       
    catch (error) {
     res.status(500).json({message:"Inavlid user data"})
    }
}