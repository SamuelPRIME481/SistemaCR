import { Notification } from '../types';
export declare class NotificationModel {
    static create(userId: number, ticketId: number, type: 'status_change' | 'new_message' | 'sla_alert' | 'ticket_reopened', title: string, message: string): Promise<Notification>;
    static findById(id: number): Promise<Notification | null>;
    static findByUser(userId: number, params: {
        page: number;
        limit: number;
    }): Promise<Notification[]>;
    static markAsRead(id: number, userId: number): Promise<void>;
    static markAllAsRead(userId: number): Promise<void>;
    static getUnreadCount(userId: number): Promise<number>;
    static countUnread(): Promise<number>;
    static countByUser(userId: number): Promise<number>;
    static delete(id: number): Promise<void>;
    static deleteByTicket(ticketId: number): Promise<void>;
    static deleteOld(olderThanDays?: number): Promise<void>;
}
//# sourceMappingURL=Notification.d.ts.map