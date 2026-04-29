import { userModel } from "../models/user.model.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import { tokenBlackListModel } from "../models/blackList.model.js"

export const registerController = async(req,res,next)=>{
    try {
        const {email , password, name} = req.body
    const isExist = await userModel.findOne({email:email})
    if(isExist){
        return res.status(400).json({message:"User already registered"})
    }

    const user = await userModel.create({email,password,name})
    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET)
    res.cookie("token",token)
    return res.status(200).json({message:"User registered successfully"})
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Internal server error" })
    }
}

export const loginController = async(req,res)=>{
    const {email,password} = req.body

    if(!email|| !password){
        return res.status(400).json({message:"Email or password is not provided"})
    }
    const user = await userModel.findOne({email})

    if(!user){
        return res.status(400).json({message:"User does'nt exist"})
    }
    const isValidPassword = await bcrypt.compare(password,user.password)

    if(!isValidPassword){
        return res.status(400).json({message:"password is not valid"})
    }
    const token = jwt.sign({userId:user._id},process.env.JWT_SECRET)

    res.cookie("token",token)

    return res.status(200).json({message:"login successfully",user})

}

export const userLogoutController = async(req,res)=>{
    const token  = req.cookies.token
    if (!token) {
        return res.status(200).json({
            message: "User logged out successfully"
        })
    }
    await tokenBlackListModel.create({token:token})

    res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })

}