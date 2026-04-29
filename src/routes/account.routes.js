import express from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { createAccountController, getAllAccounts, getBalance } from "../controller/account.controller.js";

const router = express.Router()
//create account

router.post('/create',authMiddleware,createAccountController)

router.get('/account',authMiddleware,getAllAccounts)

router.get('/:accountId',authMiddleware,getBalance)

export default router
