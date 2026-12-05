import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import generateToken from "../utils/generateToken.js";
import {
    isEmailConfigured,
    sendPasswordResetEmail
} from "../utils/sendPasswordResetEmail.js";

const PASSWORD_RESET_TTL_MS = 15 * 60 * 1000;

// SIGNUP
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check if user already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        // Generate token
        const token = generateToken(user._id);

        return res.status(201).json({
            message: "Signup successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            message: "Server error during signup"
        });
    }
};


// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter email and password"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user || !user.password) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate token
        const token = generateToken(user._id);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error during login"
        });
    }
};

// REQUEST PASSWORD RESET
const forgotPassword = async (req, res) => {
    const { email } = req.body || {};

    if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
            message: "Please enter your email address"
        });
    }

    if (!isEmailConfigured()) {
        return res.status(503).json({
            message: "Password reset email is not configured on the server"
        });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail })
            .select("+resetPasswordToken +resetPasswordExpires");

        if (!user) {
            return res.status(200).json({
                message: "If an account exists for this email, reset instructions will be sent."
            });
        }

        const resetToken = randomBytes(32).toString("hex");
        user.resetPasswordToken = createHash("sha256")
            .update(resetToken)
            .digest("hex");
        user.resetPasswordExpires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
        await user.save();

        try {
            await sendPasswordResetEmail(user.email, resetToken);
        } catch (error) {
            user.resetPasswordToken = null;
            user.resetPasswordExpires = null;
            await user.save();
            console.error("Password reset email delivery failed:", error.message);
            return res.status(503).json({
                message: "Unable to send a password reset email right now. Please try again later."
            });
        }

        return res.status(200).json({
            message: "If an account exists for this email, reset instructions will be sent."
        });
    } catch (error) {
        console.error("Password reset request failed:", error.message);
        return res.status(500).json({
            message: "Unable to process the password reset request"
        });
    }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
    const { token, password } = req.body || {};

    if (typeof token !== "string" || !token.trim() ||
        typeof password !== "string" || password.length < 6) {
        return res.status(400).json({
            message: "A reset token and a password of at least 6 characters are required"
        });
    }

    try {
        const hashedToken = createHash("sha256")
            .update(token.trim())
            .digest("hex");
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() }
        }).select("+resetPasswordToken +resetPasswordExpires");

        if (!user) {
            return res.status(400).json({
                message: "This password reset link is invalid or has expired"
            });
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();

        return res.status(200).json({
            message: "Password reset successful. You can now sign in."
        });
    } catch (error) {
        console.error("Password reset failed:", error.message);
        return res.status(500).json({
            message: "Unable to reset the password"
        });
    }
};


// GET LOGGED-IN USER
const getMe = async (req, res) => {
    try {
        return res.status(200).json({
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch user details"
        });
    }
};


export default {
    signup,
    login,
    forgotPassword,
    resetPassword,
    getMe
};