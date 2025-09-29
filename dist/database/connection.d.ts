import sqlite3 from 'sqlite3';
declare const db: sqlite3.Database;
export declare const dbRun: (sql: string, params?: any[]) => Promise<{
    lastID: number;
    changes: number;
}>;
export declare const dbGet: (sql: string, params?: any[]) => Promise<any>;
export declare const dbAll: (sql: string, params?: any[]) => Promise<any[]>;
export { db };
export declare const executeSchema: () => Promise<void>;
export declare const closeDatabase: () => Promise<void>;
export default db;
//# sourceMappingURL=connection.d.ts.map