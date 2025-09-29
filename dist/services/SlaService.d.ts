export declare class SlaService {
    private static intervalId;
    static startMonitoring(): void;
    static stopMonitoring(): void;
    static checkSlaViolations(): Promise<void>;
    static checkSlaWarnings(): Promise<void>;
    static calculateSlaDates(createdAt: Date): {
        firstResponse: Date;
        resolution: Date;
    };
    static isSlaViolated(ticket: any): {
        firstResponse: boolean;
        resolution: boolean;
    };
    static getSlaStatus(ticket: any): 'ok' | 'warning' | 'violated';
}
//# sourceMappingURL=SlaService.d.ts.map