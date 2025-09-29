export interface UserActivity {
    user_id: number;
    user_name: string;
    user_email: string;
    user_role: string;
    last_activity: Date;
    is_online: boolean;
    session_duration: number;
    total_sessions_today: number;
    total_sessions_this_week: number;
    total_sessions_this_month: number;
}
export interface AttendantMetrics {
    attendant_id: number;
    attendant_name: string;
    attendant_email: string;
    is_online: boolean;
    last_activity: Date;
    active_tickets: number;
    total_tickets_today: number;
    total_tickets_this_week: number;
    total_tickets_this_month: number;
    avg_resolution_time: number;
    tickets_resolved_today: number;
    tickets_resolved_this_week: number;
    tickets_resolved_this_month: number;
    response_time_avg: number;
    customer_satisfaction: number;
}
export interface SystemOverview {
    total_users: number;
    online_users: number;
    total_attendants: number;
    online_attendants: number;
    active_tickets: number;
    resolved_today: number;
    created_today: number;
    avg_resolution_time: number;
    system_uptime: number;
    peak_concurrent_users: number;
    peak_concurrent_attendants: number;
}
export declare class ActivityTrackingService {
    static trackUserActivity(userId: number, activity: string): Promise<void>;
    static getUserMetrics(): Promise<UserActivity[]>;
    static getAttendantMetrics(): Promise<AttendantMetrics[]>;
    static getSystemOverview(): Promise<SystemOverview>;
    static getUserDetailedStats(userId: number): Promise<any>;
}
//# sourceMappingURL=ActivityTrackingService.d.ts.map