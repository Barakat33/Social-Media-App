"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isvalid = void 0;
const utlis_1 = require("../utlis");
const isvalid = (schema) => {
    return (req, res, next) => {
        //schema valiidate body
        let data = { ...req.body, ...req.params, ...req.query };
        const result = schema.safeParse(data);
        console.log(result);
        if (result.success == false) {
            let errMessages = result.error.issues.map((issue) => ({
                path: issue.path[0],
                message: issue.message,
            }));
            console.log(errMessages);
            throw new utlis_1.BadRequestException("validation failed", errMessages);
        }
    };
};
exports.isvalid = isvalid;
