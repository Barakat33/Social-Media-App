"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userSchema = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const mongoose_1 = require("mongoose");
const enum_1 = require("../../../utlis/common/enum");
exports.userSchema = new mongoose_1.Schema({
    firstName: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 20,
        trim: true,
    },
    lastName: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 20,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
    },
    password: {
        type: String,
        required: function () {
            return this.userAgent !== enum_1.USER_AGENT.google;
        },
    },
    credentialsUpdatedAt: { type: Date },
    phoneNumber: { type: String },
    role: {
        type: String,
        enum: Object.values(enum_1.SYS_ROLE),
        default: enum_1.SYS_ROLE.user,
    },
    gender: {
        type: String,
        enum: Object.values(enum_1.GENDER),
        default: enum_1.GENDER.male,
    },
    userAgent: {
        type: String,
        enum: Object.values(enum_1.USER_AGENT),
        default: enum_1.USER_AGENT.local,
    },
    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpiry: { type: Date },
    // 🆕 صورة البروفايل (من جوجل أو من اليوزر)
    profilePicture: { type: String },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
// Virtual fullName
exports.userSchema
    .virtual("fullName")
    .get(function () {
    return `${this.firstName} ${this.lastName}`;
})
    .set(function (value) {
    const [fName, lName] = value.split(" ");
    this.firstName = fName;
    this.lastName = lName;
});
// 🆕 hash password قبل ما يتسيف
exports.userSchema.pre("save", async function (next) {
    if (!this.isModified("password"))
        return next(); // لو الباسورد متغيرش متعملش hash تاني
    if (this.password) {
        this.password = await bcryptjs_1.default.hash(this.password, 10); // saltRounds = 10
    }
    next();
});
// 🆕 method للمقارنة
exports.userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcryptjs_1.default.compare(enteredPassword, this.password);
};
