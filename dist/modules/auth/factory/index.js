"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthFactoryService = void 0;
const enum_1 = require("../../../utlis/common/enum");
const hash_1 = require("../../../utlis/hash");
const OTP_1 = require("../../../utlis/OTP");
const user_model_1 = require("../../../DB/model/user/user.model");
class AuthFactoryService {
    async createUser(registerDTO) {
        const user = new user_model_1.User();
        user.fullName = registerDTO.fullName;
        user.email = registerDTO.email;
        user.password = await (0, hash_1.generateHash)(registerDTO.password);
        user.phoneNumber = registerDTO.phoneNumber; // encrpt phone number
        user.otp = (0, OTP_1.generateOTP)();
        user.otpExpiry = (0, OTP_1.generateExpiryDate)(5 * 60 * 60 * 1000);
        user.credentialsUpdatedAt = new Date();
        user.role = enum_1.SYS_ROLE.user;
        user.gender = registerDTO.gender;
        user.userAgent = enum_1.USER_AGENT.local;
        return user;
    }
}
exports.AuthFactoryService = AuthFactoryService;
