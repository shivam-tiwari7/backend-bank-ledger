import mongoose from "mongoose";
import { ledgerModel } from "./ledger.model.js";

const accountSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true,"user must be associated with an account"],
        index:true
    },
    status:{
        type:String,
        enum:{
            values:[ "ACTIVE", "FROZEN", "CLOSED" ],
            message:"It is manadatory"
        },
        default:"ACTIVE",
    },
    currency:{
        type:String,
        required: [ true, "Currency is required for creating an account" ],
        default: "INR"
    }
},{timestamps:true})

accountSchema.index({user:1,status:1})

accountSchema.methods.getBalance = async function () {
    const result = await ledgerModel.aggregate([
        {
            $match: { account: this._id }
        },
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "DEBIT"] },
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit: {
                    $sum: {
                        $cond: [
                            { $eq: ["$type", "CREDIT"] },
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project: {
                _id: 0,
                balance: {
                    $subtract: ["$totalCredit", "$totalDebit"]
                }
            }
        }
    ])

    if (!result.length) return 0

    return result[0].balance || 0
}

export const accountModel = mongoose.model("account",accountSchema)
