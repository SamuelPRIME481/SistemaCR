import { Request, Response } from 'express';
export declare class AdminMetricsController {
    static getSystemOverview(req: Request, res: Response): Promise<void>;
    static getUserMetrics(req: Request, res: Response): Promise<void>;
    static getAttendantMetrics(req: Request, res: Response): Promise<void>;
    static getUserDetailedStats(req: Request, res: Response): Promise<void>;
    static trackActivity(req: Request, res: Response): Promise<void>;
    static getAttendantPerformanceReport(req: Request, res: Response): Promise<void>;
    static getUserActivityReport(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=AdminMetricsController.d.ts.map