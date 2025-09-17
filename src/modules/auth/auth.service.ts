import { NextFunction, Request, Response } from "express";
import { UserRepository } from "../../DB/index";
import { ConflictException, BadRequestException, IUser } from "../../utlis";
import { RegisterDTO, LoginDTO, ConfirmEmailDTO } from "./auth.dto";
import { AuthFactoryService } from "./factory";
import bcrypt from "bcryptjs";
import { sendEmail } from "../../utlis/email/email";
import jwt from "jsonwebtoken";

export class AuthService {
  private userRepository = new UserRepository();
  private authFactoryService = new AuthFactoryService();

  constructor() {}

  // helper لتوليد OTP
  private generateOTP(): string {
    return (Math.floor(Math.random() * 900000) + 100000).toString(); // 6 أرقام
  }

  // helper لتوليد expiry date
  private generateExpiryDate(minutes: number): Date {
    return new Date(Date.now() + minutes * 60 * 1000);
  }

  // 🟢 Register
  // register
// 🟢 Register
register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const registerDTO: RegisterDTO = req.body;

    const userExists = await this.userRepository.exist({
      email: registerDTO.email,
    });
    if (userExists) throw new ConflictException("User already exists");

    // create user
    const user = await this.authFactoryService.createUser(registerDTO);

    // generate OTP
    const otp = this.generateOTP();
    user.otp = otp;
    user.otpExpiry = this.generateExpiryDate(10);

    // ✅ fix typing issue
    const createdUserDoc = await this.userRepository.create(user);
    const createdUser = createdUserDoc.toObject() as IUser;

    // send email
    await sendEmail(
      createdUser.email,
      "Confirm your email",
      `Your OTP is: ${otp}. It will expire in 10 minutes.`
    );

    return res.status(201).json({
      message: "User created successfully. Check your email for OTP.",
      success: true,
      data: { email: createdUser.email },
    });
  } catch (error) {
    next(error);
  }
};



  // 🟢 Confirm Email
  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {
    const confirmDTO: ConfirmEmailDTO = req.body;

    const user = await this.userRepository.getOne({ email: confirmDTO.email });
    if (!user) throw new BadRequestException("User not found");

    if ((user as any).isVerified) {
      throw new BadRequestException("Email already verified");
    }

    if (
      (user as any).otp !== confirmDTO.otp ||
      (user as any).otpExpiry < new Date()
    ) {
      throw new BadRequestException("Invalid or expired OTP");
    }

    (user as any).isVerified = true;
    (user as any).otp = undefined;
    (user as any).otpExpiry = undefined;
    await (user as any).save();

    return res.status(200).json({
      message: "Email verified successfully",
      success: true,
    });
  };

  // 🟢 Login
  login = async (req: Request, res: Response, next: NextFunction) => {
    const loginDTO: LoginDTO = req.body;

    const user = await this.userRepository.getOne({ email: loginDTO.email });
    if (!user) throw new BadRequestException("User not found");

    if (!(user as any).isVerified) {
      throw new BadRequestException("Please verify your email first");
    }

    const isMatch = await bcrypt.compare(
      loginDTO.password,
      (user as any).password
    );
    if (!isMatch) throw new BadRequestException("Invalid credentials");

    const token = jwt.sign(
      { id: (user as any)._id, role: (user as any).role },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "Login successful",
      success: true,
      token,
    });
  };
}
