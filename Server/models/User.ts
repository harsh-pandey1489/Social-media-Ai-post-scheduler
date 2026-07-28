import mongoose from "mongoose";

const userSchema=new mongoose.Schema({
    email:{type:String, required:true,unique:true},
    password:{type:String, default: null,},
   
    name:{type:String , required:true},
     googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
       avatar: String,
    zernioProfileId:{type:String}
},

{timestamps:true})

export const User=mongoose.model('user' , userSchema)