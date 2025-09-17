import { NextFunction,Request,Response } from "express"
import { BadRequestException } from "../utlis"
import { ZodType } from "zod"

export const isvalid = (schema:ZodType) => {
    return (req: Request, res: Response, next: NextFunction) => {
              //schema valiidate body
            let data ={...req.body,...req.params,...req.query}
            const result= schema.safeParse(data);
            console.log(result);
            if(result.success==false){
                let errMessages = result.error.issues.map((issue)=>({
                    path:issue.path[0] as string,
                    message:issue.message,
                }));
                console.log(errMessages);
                throw new BadRequestException("validation failed",errMessages);
            }
    }   
}
