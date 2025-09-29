import { Notification, TicketStatus } from '../types';
export declare class NotificationService {
    private static transporter;
    static createNotification(userId: number, ticketId: number, type: 'status_change' | 'new_message' | 'sla_alert' | 'ticket_reopened', title: string, message: string): Promise<Notification>;
    static notifyTicketCreated(ticketId: number): Promise<void>;
    static notifyStatusChange(ticketId: number, oldStatus: TicketStatus, newStatus: TicketStatus): Promise<void>;
    static notifyNewMessage(ticketId: number, authorId: number): Promise<void>;
    static notifySlaAlert(ticketId: number, slaType: 'first_response' | 'resolution'): Promise<void>;
    static notifyTicketReopened(ticketId: number): Promise<void>;
    static sendEmail(to: string, subject: string, text: string): Promise<void>;
    static notifyAdmins(ticketId: number, type: string, title: string, message: string): Promise<void>;
    static checkSlaViolations(): Promise<void>;
}
//# sourceMappingURL=NotificationService.d.ts.map