import mongoose from "mongoose";

const tokenBlackListSchema = new mongoose.Schema({
    token:{
        type:String,
        required:[true,"it is required to proceed further"],
        unique:[true,"it is required to proceed further"]
    }
},{timestamps:true})

tokenBlackListSchema.index({createdAt:1},{
    expireAfterSeconds: 60 * 60 * 24 * 3 
})

export const tokenBlackListModel = mongoose.model("blacklist",tokenBlackListSchema)
