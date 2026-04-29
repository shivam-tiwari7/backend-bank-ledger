import mongoose from "mongoose";
import bcrypt from "bcrypt"

const userSchema= new mongoose.Schema({
    email:{type:String,required:[true,"Email is required to proceed further"],trim:true,lowercase:true,unique:[true,"email already exust"],match:[/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,"email format is wrong"]},
    password:{
        type:String,
        required:[true , "Password is required to proceed further"],
        minLength:[8,"please createa strong password with length greather than 8"],
    },
    name:{
        type:String,
        required:[true,"please provide a name to proceed further"]
    },
    systemUser: {
        type: Boolean,
        default: false,
        immutable: true,
        select: false
    }

},{timestamps:true})

userSchema.pre("save",async function(){
    if(!this.isModified("password")){
        return
    }

    const hashPas = await  bcrypt.hash(this.password,10)
    this.password = hashPas;
    return
})

userSchema.methods.comparePassword = async function(password){
    
    const compare = await bcrypt.compare(this.password,password)
    return compare
}

export const userModel = mongoose.model("user",userSchema)
