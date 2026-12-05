import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required() {
                return !this.googleId && !this.githubId && !this.linkedinId;
            },
            minlength: 6
        },

        googleId: {
            type: String,
            unique: true,
            sparse: true,
            select: false
        },

        githubId: {
            type: String,
            unique: true,
            sparse: true,
            select: false
        },

        linkedinId: {
            type: String,
            unique: true,
            sparse: true,
            select: false
        },

        resetPasswordToken: {
            type: String,
            default: null,
            select: false
        },

        resetPasswordExpires: {
            type: Date,
            default: null,
            select: false
        },

        oauthExchangeToken: {
            type: String,
            default: null,
            select: false
        },

        oauthExchangeExpiresAt: {
            type: Date,
            default: null,
            select: false
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;