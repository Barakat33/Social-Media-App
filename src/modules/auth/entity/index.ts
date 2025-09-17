import { Document } from "mongoose";
import { GENDER, SYS_ROLE, USER_AGENT } from "../../../utlis/common/enum";

export interface IUser extends Document {
  fullName: string; 
  email: string;
  password: string;
  credentialsUpdatedAt: Date;
  phoneNumber?: string;
  role: SYS_ROLE;
  gender: GENDER;
  userAgent: USER_AGENT;
  otp: string;
  otpExpiry: Date;
}
