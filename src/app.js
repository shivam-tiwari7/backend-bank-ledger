import express from "express"
import cookieParser from "cookie-parser"
import authRouter from "./routes/auth.routes.js"
import router from "./routes/account.routes.js"
import transactionRouter from './routes/transaction.routes.js'

export const app = express()
app.use(express.json())
app.use(cookieParser())

app.use('/api/auth',authRouter)
app.use('/api/account',router)
app.use('/api/t',transactionRouter)
app.get("/",(req,res)=>{
    res.send("hello world")
})