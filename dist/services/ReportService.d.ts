import { ReportParameters, SlaPerformanceData, TicketVolumeData, AttendantPerformanceData, CategoryAnalysisData, TicketsByAttendantData, GeneralTicketsData, ReportType } from '../types';
export declare class ReportService {
    static generateSlaPerformanceReport(params: ReportParameters): Promise<SlaPerformanceData>;
    static generateTicketVolumeReport(params: ReportParameters): Promise<TicketVolumeData>;
    static generateAttendantPerformanceReport(params: ReportParameters): Promise<AttendantPerformanceData>;
    static generateCategoryAnalysisReport(params: ReportParameters): Promise<CategoryAnalysisData>;
    static generateTicketsByAttendantReport(params: ReportParameters): Promise<TicketsByAttendantData>;
    static generateGeneralTicketsReport(params: ReportParameters): Promise<GeneralTicketsData>;
    static generateReport(type: ReportType, params: ReportParameters): Promise<any>;
}
//# sourceMappingURL=ReportService.d.ts.map