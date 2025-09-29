import { Request, Response } from 'express';
export declare class TicketController {
    static create: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static findAll: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static findById: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static assign: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static close: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static reopen: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static addMessage: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getHistory: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getOpenTickets: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static getSlaViolations: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static update: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static delete: (req: Request, res: Response, next: import("express").NextFunction) => void;
    static claimTicket: (req: Request, res: Response, next: import("express").NextFunction) => void;
}
//# sourceMappingURL=TicketController.d.ts.map