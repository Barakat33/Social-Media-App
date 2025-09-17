"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.confirmEmailSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
const enum_1 = require("../../utlis/common/enum");
// Register Validation
exports.registerSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(2).max(20),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6), // على الأقل 6 حروف
    phoneNumber: zod_1.z.string().optional(),
    gender: zod_1.z.nativeEnum(enum_1.GENDER),
});
// Login Validation
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
});
// Confirm Email Validation
exports.confirmEmailSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    otp: zod_1.z.string().length(6), // OTP 6 أرقام
});
