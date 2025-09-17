"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const UserRepository_1 = require("../DB/model/user/UserRepository");
class UserService {
    userRepository = new UserRepository_1.UserRepository();
    constructor() { }
    getProfile = async (req, res, next) => {
        let user = await this.userRepository.getOne({ _id: req.params.id });
        return res.status(200).json({
            message: "User profile retrieved successfully",
            success: true,
            data: { user }
        });
    };
}
exports.default = new UserService();
