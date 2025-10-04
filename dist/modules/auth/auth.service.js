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
const google_auth_library_1 = require("google-auth-library");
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
    client = new google_auth_library_1.OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    loginWithGoogle = async (req, res, next) => {
        const { idToken } = req.body;
        const ticket = await this.client.verifyIdToken({
            idToken,
            audience: process.env.WEB_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload)
            throw new utlis_1.BadRequestException("Invalid Google token");
        const { email, name, picture, email_verified } = payload;
        // اتأكد من الإيميل
        if (!email)
            throw new utlis_1.BadRequestException("Google account has no email");
        let user = await this.userRepository.getOne({ email });
        if (!user) {
            const newUser = {
                email,
                fullName: name ?? "Google User",
                isVerified: email_verified ?? true, // لو جوجل verified
                userAgent: utlis_1.USER_AGENT.google,
                password: "", // مش محتاجه
                // لو عندك في schema حقل للصورة ضيفه كده:
                // profilePicture: picture,
            };
            const user = await this.userRepository.getOne({ email }); // خلاص هو Lean من الريبو نفسه
        }
        // اعمل التوكن
        const jwtToken = jsonwebtoken_1.default.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
        return res.status(200).json({
            message: "Google login successful",
            success: true,
            token: jwtToken,
        });
    };
    getProfile = async (req, res, next) => {
        // لازم تكون ضايف Middleware بيحقّق في الـ JWT (authMiddleware)
        const userId = req.user.id; // جاي من decoded token
        const user = await this.userRepository.getById(userId);
        if (!user)
            throw new utlis_1.BadRequestException("User not found");
        return res.status(200).json({
            success: true,
            data: {
                id: user._id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                createdAt: user.createdAt,
            },
        });
    };
}
exports.AuthService = AuthService;
