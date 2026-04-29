import e from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { createInitialFunds, createTransaction } from "../controller/transaction.controller.js";

const router = e.Router();

//create transaction

router.post('/',authMiddleware,createTransaction)

//get initial funds
router.post('/systemfund',authMiddleware,createInitialFunds)

export default router