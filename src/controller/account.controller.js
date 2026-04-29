import { accountModel } from "../models/account.model.js"



export const createAccountController = async(req,res)=>{
    const user = req.user
    const account = await accountModel.create({user:user._id})
    res.status(201).json({
        account
    })
}

export const getAllAccounts = async(req,res)=>{
    const account = await accountModel.find({user:req.user._id})
    return res.status(200).json({account})
}

import mongoose from "mongoose"

export const getBalance = async (req, res) => {
    const { accountId } = req.params

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(accountId)) {
        return res.status(400).json({ message: "Invalid account ID" })
    }

    
    
    const account = await accountModel.findOne({
        _id: accountId,
        user: req.user._id
    })

    if (!account) {
        return res.status(404).json({ message: "Account not found" })
    }
   

    const balance = await account.getBalance()

    return res.status(200).json({
        accountId: account._id,
        balance
    })
}