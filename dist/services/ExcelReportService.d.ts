import { SlaPerformanceData, TicketVolumeData, GeneralTicketsData, ReportType } from '../types';
export declare class ExcelReportService {
    private workbook;
    private worksheet;
    constructor();
    private getStyles;
    private createHeader;
    private createMetricsSection;
    private createDataTable;
    generateSlaPerformanceReport(data: SlaPerformanceData, executionId: number): Promise<Buffer>;
    generateTicketVolumeReport(data: TicketVolumeData, executionId: number): Promise<Buffer>;
    generateGeneralTicketsReport(data: GeneralTicketsData, executionId: number): Promise<Buffer>;
    generateCustomReport(data: any[], executionId: number): Promise<Buffer>;
    generateReport(type: ReportType, data: any, executionId: number): Promise<Buffer>;
}
//# sourceMappingURL=ExcelReportService.d.ts.map