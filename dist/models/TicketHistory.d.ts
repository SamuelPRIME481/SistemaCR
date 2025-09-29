import { TicketHistory } from '../types';
export declare class TicketHistoryModel {
    static create(ticketId: number, authorId: number, message: string, attachment?: string): Promise<TicketHistory>;
    static findById(id: number): Promise<TicketHistory | null>;
    static findByTicket(ticketId: number): Promise<TicketHistory[]>;
    static getLastMessage(ticketId: number): Promise<TicketHistory | null>;
}
//# sourceMappingURL=TicketHistory.d.ts.map