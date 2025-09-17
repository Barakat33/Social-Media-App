"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const sendEmail = async (to, subject, html) => {
    try {
        const transporter = nodemailer_1.default.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });
        await transporter.sendMail({
            from: `"Social App" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });
        console.log("📩 Email sent successfully");
    }
    catch (err) {
        console.error("❌ Email sending failed:", err);
    }
};
exports.sendEmail = sendEmail;
