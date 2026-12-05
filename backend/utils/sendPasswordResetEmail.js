import nodemailer from "nodemailer";

const getSmtpConfig = () => {
    const port = Number(process.env.SMTP_PORT);
    const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
    const from = process.env.SMTP_FROM || SMTP_USER;

    if (
        !SMTP_HOST ||
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535 ||
        !SMTP_USER ||
        !SMTP_PASS
    ) {
        return null;
    }

    return {
        host: SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE
            ? process.env.SMTP_SECURE.toLowerCase() === "true"
            : port === 465,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS
        },
        from
    };
};

export const isEmailConfigured = () => Boolean(getSmtpConfig());

export const sendPasswordResetEmail = async (email, token) => {
    const smtpConfig = getSmtpConfig();
    if (!smtpConfig) {
        throw new Error("SMTP settings are missing or invalid");
    }

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = new URL("/", frontendUrl);
    resetUrl.searchParams.set("resetToken", token);

    const transporter = nodemailer.createTransport({
        host: smtpConfig.host,
        port: smtpConfig.port,
        secure: smtpConfig.secure,
        auth: smtpConfig.auth
    });

    await transporter.sendMail({
        from: smtpConfig.from,
        to: email,
        subject: "Reset your CodeCollab password",
        text: `Use this link to reset your password. It expires in 15 minutes:\n\n${resetUrl.toString()}`,
        html: `<p>We received a request to reset your CodeCollab password.</p><p><a href="${resetUrl.toString()}">Reset your password</a></p><p>This link expires in 15 minutes. If you did not request a reset, you can ignore this email.</p>`
    });
};
