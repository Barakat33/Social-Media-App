"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRepository = void 0;
const abstract_repository_1 = require("../../abstract.repository");
const user_model_1 = require("./user.model");
class UserRepository extends abstract_repository_1.AbstractRepostory {
    constructor() {
        super(user_model_1.User);
    }
    async getSpecificUser(filter, projection, options) {
        return await this.getOne(filter, projection, options);
    }
}
exports.UserRepository = UserRepository;
