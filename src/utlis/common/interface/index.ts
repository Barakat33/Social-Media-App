import { Document } from "mongoose";
import { GENDER, SYS_ROLE, USER_AGENT } from "../../../utlis/common/enum";

export interface IUser {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  password?: string; // خليها optional علشان Google users
  credentialsUpdatedAt?: Date;
  phoneNumber?: string;
  role: SYS_ROLE;
  gender: GENDER;
  userAgent: USER_AGENT;
  otp?: string;
  otpExpiry?: Date;
  isVerified: boolean;
  profilePicture?: string;
  createdAt?: Date;
  updatedAt?: Date;

}

export interface IUserDocument extends IUser, Document {
  comparePassword(enteredPassword: string): Promise<boolean>;
}
