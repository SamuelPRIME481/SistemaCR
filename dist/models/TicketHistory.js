"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketHistoryModel = void 0;
const connection_1 = require("../database/connection");
class TicketHistoryModel {
    static async create(ticketId, authorId, message, attachment) {
        await (0, connection_1.dbRun)('INSERT INTO ticket_history (ticket_id, author_id, message, attachment) VALUES (?, ?, ?, ?)', [ticketId, authorId, message, attachment || null]);
        const lastHistory = await (0, connection_1.dbGet)(`SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.ticket_id = ? AND th.author_id = ? AND th.message = ?
       ORDER BY th.id DESC
       LIMIT 1`, [ticketId, authorId, message]);
        if (!lastHistory) {
            throw new Error('Erro ao buscar histórico criado');
        }
        return {
            id: lastHistory.id,
            ticket_id: lastHistory.ticket_id,
            author_id: lastHistory.author_id,
            message: lastHistory.message,
            attachment: lastHistory.attachment,
            created_at: new Date(lastHistory.created_at).toISOString(),
            author: lastHistory.author_name ? {
                id: lastHistory.author_id,
                name: lastHistory.author_name,
                email: lastHistory.author_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        };
    }
    static async findById(id) {
        const history = await (0, connection_1.dbGet)(`SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.id = ?`, [id]);
        if (!history)
            return null;
        return {
            id: history.id,
            ticket_id: history.ticket_id,
            author_id: history.author_id,
            message: history.message,
            attachment: history.attachment,
            created_at: new Date(history.created_at).toISOString(),
            author: history.author_name ? {
                id: history.author_id,
                name: history.author_name,
                email: history.author_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        };
    }
    static async findByTicket(ticketId) {
        const histories = await (0, connection_1.dbAll)(`SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.ticket_id = ?
       ORDER BY th.created_at ASC`, [ticketId]);
        return histories.map(history => ({
            id: history.id,
            ticket_id: history.ticket_id,
            author_id: history.author_id,
            message: history.message,
            attachment: history.attachment,
            created_at: new Date(history.created_at).toISOString(),
            author: history.author_name ? {
                id: history.author_id,
                name: history.author_name,
                email: history.author_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        }));
    }
    static async getLastMessage(ticketId) {
        const history = await (0, connection_1.dbGet)(`SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.ticket_id = ?
       ORDER BY th.created_at DESC
       LIMIT 1`, [ticketId]);
        if (!history)
            return null;
        return {
            id: history.id,
            ticket_id: history.ticket_id,
            author_id: history.author_id,
            message: history.message,
            attachment: history.attachment,
            created_at: new Date(history.created_at).toISOString(),
            author: history.author_name ? {
                id: history.author_id,
                name: history.author_name,
                email: history.author_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        };
    }
}
exports.TicketHistoryModel = TicketHistoryModel;
//# sourceMappingURL=TicketHistory.js.map