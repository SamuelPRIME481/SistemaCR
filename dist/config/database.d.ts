export declare const config: {
    port: string | number;
    nodeEnv: string;
    database: {
        path: string;
    };
    jwt: {
        secret: string;
        expiresIn: string;
    };
    email: {
        host: string;
        port: number;
        user: string;
        pass: string;
        from: string;
    };
    upload: {
        path: string;
        maxFileSize: number;
        allowedTypes: string[];
    };
    sla: {
        firstResponseHours: number;
        resolutionHours: number;
        reopenDays: number;
    };
};
//# sourceMappingURL=database.d.ts.map