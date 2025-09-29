import { Request, Response } from 'express';
export declare class UserController {
    static create: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static findAll: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static findById: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static update: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static delete: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static resetPassword: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static generatePassword: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getStats: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=UserController.d.ts.map