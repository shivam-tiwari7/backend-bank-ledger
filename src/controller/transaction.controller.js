

/**
 * - Create a new transaction
 * THE 10-STEP TRANSFER FLOW:
     * 1. Validate request
     * 2. Validate idempotency key
     * 3. Check account status
     * 4. Derive sender balance from ledger
     * 5. Create transaction (PENDING)
     * 6. Create DEBIT ledger entry
     * 7. Create CREDIT ledger entry
     * 8. Mark transaction COMPLETED
     * 9. Commit MongoDB session
     * 10. Send email notification
 */
import mongoose from "mongoose"
import { accountModel } from "../models/account.model.js"
import { ledgerModel } from "../models/ledger.model.js"
import { transactionModel } from "../models/transaction.model.js"
import { userModel } from "../models/user.model.js"

// ==========================
// CREATE TRANSACTION
// ==========================
export const createTransaction = async (req, res) => {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body

    // 1. Validate request
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({ message: "Invalid input" })
    }

    if (amount <= 0) {
        return res.status(400).json({ message: "Amount must be positive" })
    }

    if (fromAccount === toAccount) {
        return res.status(400).json({ message: "Cannot transfer to same account" })
    }

    // 2. Idempotency check
    const existing = await transactionModel.findOne({ idempotencyKey })
    if (existing) {
        return res.status(200).json({
            message: "Transaction already processed",
            transaction: existing
        })
    }

    const session = await mongoose.startSession()

    try {
        session.startTransaction()

        // 3. Check accounts
        const fromUserAccount = await accountModel.findById(fromAccount).session(session)
        const toUserAccount = await accountModel.findById(toAccount).session(session)

        if (!fromUserAccount || !toUserAccount) {
            throw new Error("Invalid accounts")
        }

        if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
            throw new Error("Account inactive")
        }

        // 4. Check balance
        const balance = await fromUserAccount.getBalance()
        if (amount > balance) {
            throw new Error("Insufficient funds")
        }

        // 5. Create transaction
        const transaction = (await transactionModel.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        }], { session }))[0]

        // 6 & 7. Ledger entries
        await ledgerModel.create([
            {
                account: fromAccount,
                amount,
                transaction: transaction._id,
                type: "DEBIT"
            },
            {
                account: toAccount,
                amount,
                transaction: transaction._id,
                type: "CREDIT"
            }
        ], { session,ordered: true })

        // 8. Mark completed
        await transactionModel.updateOne(
            { _id: transaction._id, status: "PENDING" },
            { status: "COMPLETED" },
            { session }
        )

        // 9. Commit
        await session.commitTransaction()
        session.endSession()

        // optional: update object before returning
        transaction.status = "COMPLETED"

        return res.status(201).json({
            message: "Transaction successful",
            transaction
        })

    } catch (error) {
        await session.abortTransaction()
        session.endSession()

        return res.status(500).json({
            message: error.message || "Transaction failed"
        })
    }
}


// ==========================
// CREATE INITIAL FUNDS
// ==========================
export const createInitialFunds = async (req, res) => {
    const { toAccount, amount, idempotencyKey } = req.body

    // 1. Validation
    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({ message: "Invalid input" })
    }

    if (amount <= 0) {
        return res.status(400).json({ message: "Amount must be positive" })
    }

    // 2. Idempotency
    const existing = await transactionModel.findOne({ idempotencyKey })
    if (existing) {
        return res.status(200).json({
            message: "Already processed",
            transaction: existing
        })
    }

    // 3. Fetch accounts
    const toUserAccount = await accountModel.findById(toAccount)
    if (!toUserAccount) {
        return res.status(400).json({ message: "To account not found" })
    }

    const fromUserAccount = await accountModel.findOne({ user: req.user._id })
    if (!fromUserAccount) {
        return res.status(400).json({ message: "From account not found" })
    }

    const session = await mongoose.startSession()

    try {
        session.startTransaction()

        // 4. Create transaction
        const transaction = (await transactionModel.create([{
            fromAccount: fromUserAccount._id,
            toAccount: toUserAccount._id,
            amount,
            idempotencyKey,
            status: "PENDING"
        }], { session }))[0]

        // 5. Ledger entries
        await ledgerModel.create([
            {
                account: fromUserAccount._id,
                amount,
                transaction: transaction._id,
                type: "DEBIT"
            },
            {
                account: toUserAccount._id,
                amount,
                transaction: transaction._id,
                type: "CREDIT"
            }
        ], { session ,ordered: true})

        // 6. Mark completed
        await transactionModel.updateOne(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session }
        )

        // 7. Commit
        await session.commitTransaction()
        session.endSession()

        transaction.status = "COMPLETED"

        return res.status(200).json({
            message: "Funds added successfully",
            transaction
        })

    } catch (error) {
        await session.abortTransaction()
        session.endSession()

        return res.status(500).json({
            message: error.message || "Failed to add funds"
        })
    }
}