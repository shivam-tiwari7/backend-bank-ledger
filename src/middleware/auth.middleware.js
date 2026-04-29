import jwt from "jsonwebtoken"
import { tokenBlackListModel } from "../models/blackList.model.js"
import { userModel } from "../models/user.model.js"

export const authMiddleware = async (req, res, next) => {
    try {
        const token =
            req.cookies.token ||
            req.headers.authorization?.split(" ")[1]

        if (!token) {
            return res.status(401).json({ message: "Token not provided" })
        }

        const isBlacklisted = await tokenBlackListModel.findOne({ token })

        if (isBlacklisted) {
            return res.status(401).json({
                message: "Unauthorized: token is blacklisted"
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel
            .findById(decoded.userId)
            .select("-password")

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists"
            })
        }

        req.user = user
        next()
    } catch (error) {
        console.error(error)
        return res.status(401).json({
            message: "Unauthorized: invalid token"
        })
    }
}