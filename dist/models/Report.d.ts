import { Report, ReportExecution, ReportSchedule, CreateReportRequest, UpdateReportRequest, CreateReportScheduleRequest, ReportStatus, PaginationParams, PaginatedResponse } from '../types';
export declare class ReportModel {
    static create(userId: number, reportData: CreateReportRequest): Promise<Report>;
    static findById(id: number): Promise<Report | null>;
    static findAll(params: PaginationParams): Promise<PaginatedResponse<Report>>;
    static update(id: number, reportData: UpdateReportRequest): Promise<Report | null>;
    static delete(id: number): Promise<void>;
    static createExecution(executionData: {
        report_id: number;
        executed_by: number;
        parameters: Record<string, any>;
    }): Promise<ReportExecution>;
    static updateExecution(id: number, updateData: {
        status: ReportStatus;
        result_data?: string;
        file_path?: string;
        error_message?: string;
    }): Promise<void>;
    static findExecutionsByReport(reportId: number, limit?: number): Promise<ReportExecution[]>;
    static findExecutionById(id: number): Promise<ReportExecution | null>;
    static deleteExecution(id: number): Promise<void>;
    static createSchedule(scheduleData: CreateReportScheduleRequest): Promise<ReportSchedule>;
    static findSchedulesByReport(reportId: number): Promise<ReportSchedule[]>;
    static findDueSchedules(): Promise<ReportSchedule[]>;
    static updateScheduleNextExecution(id: number): Promise<void>;
    static deleteSchedule(id: number): Promise<void>;
    private static calculateNextExecution;
}
//# sourceMappingURL=Report.d.ts.map