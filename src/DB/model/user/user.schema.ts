import bcrypt from "bcryptjs";
import { Schema } from "mongoose";
import { IUser } from "../../../utlis/common/interface";
import { GENDER, SYS_ROLE, USER_AGENT } from "../../../utlis/common/enum";

export const userSchema = new Schema<IUser>(
  {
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
        return (this as any).userAgent !== USER_AGENT.google;
      },
    },
    credentialsUpdatedAt: { type: Date },
    phoneNumber: { type: String },
    role: {
      type: String,
      enum: Object.values(SYS_ROLE),
      default: SYS_ROLE.user,
    },
    gender: {
      type: String,
      enum: Object.values(GENDER),
      default: GENDER.male,
    },
    userAgent: {
      type: String,
      enum: Object.values(USER_AGENT),
      default: USER_AGENT.local,
    },
    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpiry: { type: Date },

    // 🆕 صورة البروفايل (من جوجل أو من اليوزر)
    profilePicture: { type: String },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual fullName
userSchema
  .virtual("fullName")
  .get(function (this: any) {
    return `${this.firstName} ${this.lastName}`;
  })
  .set(function (this: any, value: string) {
    const [fName, lName] = value.split(" ");
    this.firstName = fName;
    this.lastName = lName;
  });

// 🆕 hash password قبل ما يتسيف
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // لو الباسورد متغيرش متعملش hash تاني
  if (this.password) {
    this.password = await bcrypt.hash(this.password, 10); // saltRounds = 10
  }
  next();
});

// 🆕 method للمقارنة
userSchema.methods.comparePassword = async function (enteredPassword: string) {
  return await bcrypt.compare(enteredPassword, this.password);
};
