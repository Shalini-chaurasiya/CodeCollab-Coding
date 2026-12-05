import express from "express";

import authController from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import oauthController from "../controllers/oauthController.js";

const router = express.Router();

router.post("/signup", authController.signup);

router.post("/login", authController.login);

router.post("/forgot-password", authController.forgotPassword);

router.post("/reset-password", authController.resetPassword);

router.get("/oauth/:provider", oauthController.start);

router.get("/oauth/:provider/callback", oauthController.callback);

router.post("/oauth/exchange", oauthController.exchange);

router.get("/me", authMiddleware, authController.getMe);

export default router;