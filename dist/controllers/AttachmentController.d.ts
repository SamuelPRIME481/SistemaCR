import { Request, Response } from 'express';
export declare class AttachmentController {
    static upload: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getByTicket: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getByMessage: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static download: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static delete: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getStats: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=AttachmentController.d.ts.map