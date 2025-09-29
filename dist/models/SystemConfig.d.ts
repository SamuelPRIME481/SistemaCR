import { SystemConfig } from '../types';
export declare class SystemConfigModel {
    static getSystemConfig(): Promise<SystemConfig>;
    static updateSystemConfig(updates: Partial<SystemConfig>): Promise<SystemConfig>;
    static getSystemStats(): Promise<any>;
}
//# sourceMappingURL=SystemConfig.d.ts.map