import { Request, Response } from 'express';
export declare class ReportController {
    static createReport(req: Request, res: Response): Promise<void>;
    static getReports(req: Request, res: Response): Promise<void>;
    static getReportById(req: Request, res: Response): Promise<void>;
    static updateReport(req: Request, res: Response): Promise<void>;
    static deleteReport(req: Request, res: Response): Promise<void>;
    static executeReport(req: Request, res: Response): Promise<void>;
    static getExecutionStatus(req: Request, res: Response): Promise<void>;
    static getExecutionResult(req: Request, res: Response): Promise<void>;
    static createSchedule(req: Request, res: Response): Promise<void>;
    static getSchedules(req: Request, res: Response): Promise<void>;
    static deleteSchedule(req: Request, res: Response): Promise<void>;
    static processScheduledReports(): Promise<void>;
    static getAvailableFields(req: Request, res: Response): Promise<void>;
    static createCustomReport(req: Request, res: Response): Promise<void>;
    static executeCustomReport(req: Request, res: Response): Promise<void>;
    static deleteExecution(req: Request, res: Response): Promise<void>;
    static exportReport(req: Request, res: Response): Promise<void>;
    private static formatReportForCSV;
    private static formatReportForJSON;
    private static detectReportType;
    private static generateSummary;
}
//# sourceMappingURL=ReportController.d.ts.map