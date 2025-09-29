import { Ticket, TicketStatus, CreateTicketRequest, UpdateTicketRequest, PaginationParams, PaginatedResponse } from '../types';
export declare class TicketModel {
    static create(userId: number, ticketData: CreateTicketRequest): Promise<Ticket>;
    static findById(id: number): Promise<Ticket | null>;
    static findByUser(userId: number, params: PaginationParams): Promise<PaginatedResponse<Ticket>>;
    static findByAttendant(attendantId: number, params: PaginationParams): Promise<PaginatedResponse<Ticket>>;
    static findAll(params: PaginationParams): Promise<PaginatedResponse<Ticket>>;
    static assignToAttendant(id: number, attendantId: number): Promise<Ticket | null>;
    static close(id: number): Promise<Ticket | null>;
    static reopen(id: number): Promise<Ticket | null>;
    static getOpenTickets(): Promise<Ticket[]>;
    static getSlaViolations(): Promise<Ticket[]>;
    static countByStatus(): Promise<Record<TicketStatus, number>>;
    static countByCategory(): Promise<Array<{
        category_id: number;
        category_name: string;
        count: number;
    }>>;
    static countByPriority(): Promise<Record<string, number>>;
    static getAverageResolutionTime(): Promise<number>;
    static count(): Promise<number>;
    static delete(id: number): Promise<void>;
    static update(id: number, data: Partial<UpdateTicketRequest>): Promise<Ticket | null>;
    static addHistoryEntry(ticketId: number, authorId: number, message: string): Promise<void>;
    static claimTicket(ticketId: number, attendantId: number): Promise<Ticket>;
    static getRecentActivity(): Promise<Array<{
        id: number;
        type: 'ticket_created' | 'ticket_updated' | 'ticket_resolved' | 'ticket_reopened' | 'ticket_closed';
        title: string;
        description: string;
        timestamp: Date;
        user_name: string;
        ticket_id: number;
        ticket_subject: string;
    }>>;
}
//# sourceMappingURL=Ticket.d.ts.map