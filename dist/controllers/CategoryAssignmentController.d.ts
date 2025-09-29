import { Request, Response } from 'express';
export declare class CategoryAssignmentController {
    static create: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static findAll: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static findByCategory: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static findByAttendant: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getAvailableAttendants: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getAssignedAttendants: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static delete: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static deleteByCategoryAndAttendant: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getAssignmentSummary: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=CategoryAssignmentController.d.ts.map