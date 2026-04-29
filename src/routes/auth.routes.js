import express from "express";
import { loginController, registerController, userLogoutController } from "../controller/auth.controller.js";

const router = express.Router()

router.post('/register',registerController)
router.post('/login',loginController)
router.post('/logout',userLogoutController)



export default router