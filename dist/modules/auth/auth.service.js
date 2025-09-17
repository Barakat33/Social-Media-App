"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const index_1 = require("../../DB/index");
const utlis_1 = require("../../utlis");
const factory_1 = require("./factory");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const email_1 = require("../../utlis/email/email");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
class AuthService {
    userRepository = new index_1.UserRepository();
    authFactoryService = new factory_1.AuthFactoryService();
    constructor() { }
    // helper لتوليد OTP
    generateOTP() {
        return (Math.floor(Math.random() * 900000) + 100000).toString(); // 6 أرقام
    }
    // helper لتوليد expiry date
    generateExpiryDate(minutes) {
        return new Date(Date.now() + minutes * 60 * 1000);
    }
    // 🟢 Register
    // register
    // 🟢 Register
    register = async (req, res, next) => {
        try {
            const registerDTO = req.body;
            const userExists = await this.userRepository.exist({
                email: registerDTO.email,
            });
            if (userExists)
                throw new utlis_1.ConflictException("User already exists");
            // create user
            const user = await this.authFactoryService.createUser(registerDTO);
            // generate OTP
            const otp = this.generateOTP();
            user.otp = otp;
            user.otpExpiry = this.generateExpiryDate(10);
            // ✅ fix typing issue
            const createdUserDoc = await this.userRepository.create(user);
            const createdUser = createdUserDoc.toObject();
            // send email
            await (0, email_1.sendEmail)(createdUser.email, "Confirm your email", `Your OTP is: ${otp}. It will expire in 10 minutes.`);
            return res.status(201).json({
                message: "User created successfully. Check your email for OTP.",
                success: true,
                data: { email: createdUser.email },
            });
        }
        catch (error) {
            next(error);
        }
    };
    // 🟢 Confirm Email
    confirmEmail = async (req, res, next) => {
        const confirmDTO = req.body;
        const user = await this.userRepository.getOne({ email: confirmDTO.email });
        if (!user)
            throw new utlis_1.BadRequestException("User not found");
        if (user.isVerified) {
            throw new utlis_1.BadRequestException("Email already verified");
        }
        if (user.otp !== confirmDTO.otp ||
            user.otpExpiry < new Date()) {
            throw new utlis_1.BadRequestException("Invalid or expired OTP");
        }
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();
        return res.status(200).json({
            message: "Email verified successfully",
            success: true,
        });
    };
    // 🟢 Login
    login = async (req, res, next) => {
        const loginDTO = req.body;
        const user = await this.userRepository.getOne({ email: loginDTO.email });
        if (!user)
            throw new utlis_1.BadRequestException("User not found");
        if (!user.isVerified) {
            throw new utlis_1.BadRequestException("Please verify your email first");
        }
        const isMatch = await bcryptjs_1.default.compare(loginDTO.password, user.password);
        if (!isMatch)
            throw new utlis_1.BadRequestException("Invalid credentials");
        const token = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
        return res.status(200).json({
            message: "Login successful",
            success: true,
            token,
        });
    };
}
exports.AuthService = AuthService;
