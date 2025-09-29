export interface CustomField {
    name: string;
    label: string;
    type: 'string' | 'number' | 'date' | 'boolean';
    table: string;
    column: string;
    aggregation?: 'count' | 'sum' | 'avg' | 'min' | 'max';
    groupBy?: boolean;
    orderBy?: 'asc' | 'desc';
}
export interface CustomReportConfig {
    fields: CustomField[];
    filters: {
        table: string;
        column: string;
        operator: '=' | '!=' | '>' | '<' | '>=' | '<=' | 'LIKE' | 'IN' | 'BETWEEN';
        value: any;
    }[];
    groupBy: string[];
    orderBy: {
        column: string;
        direction: 'ASC' | 'DESC';
    }[];
    limit?: number;
}
export declare class CustomReportService {
    static generateQuery(config: CustomReportConfig): string;
    static executeCustomReport(config: CustomReportConfig): Promise<any[]>;
    static getAvailableFields(): CustomField[];
    static getAvailableTables(): string[];
    static validateConfig(config: CustomReportConfig): {
        valid: boolean;
        errors: string[];
    };
}
//# sourceMappingURL=CustomReportService.d.ts.map