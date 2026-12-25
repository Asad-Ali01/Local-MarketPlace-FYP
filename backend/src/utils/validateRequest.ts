
import { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodType } from "zod";
import { ApiError } from "./ApiError";


const validateRequest = (schema: ZodType): RequestHandler => {
    return (req: Request, _res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
           

            return next(result.error);
        }

        req.body = result.data;

        next();
    };
};

export default validateRequest;
