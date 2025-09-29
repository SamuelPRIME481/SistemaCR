import { dbRun, dbGet, dbAll } from '../database/connection';
import { TicketHistory } from '../types';

export class TicketHistoryModel {
  static async create(ticketId: number, authorId: number, message: string, attachment?: string): Promise<TicketHistory> {
    await dbRun(
      'INSERT INTO ticket_history (ticket_id, author_id, message, attachment) VALUES (?, ?, ?, ?)',
      [ticketId, authorId, message, attachment || null]
    );

    // Buscar o último histórico inserido
    const lastHistory = await dbGet(
      `SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.ticket_id = ? AND th.author_id = ? AND th.message = ?
       ORDER BY th.id DESC
       LIMIT 1`,
      [ticketId, authorId, message]
    ) as any;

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
        role: 'user' as any,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } : undefined
    };
  }

  static async findById(id: number): Promise<TicketHistory | null> {
    const history = await dbGet(
      `SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.id = ?`,
      [id]
    ) as any;

    if (!history) return null;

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
        role: 'user' as any,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } : undefined
    };
  }

  static async findByTicket(ticketId: number): Promise<TicketHistory[]> {
    const histories = await dbAll(
      `SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.ticket_id = ?
       ORDER BY th.created_at ASC`,
      [ticketId]
    ) as any[];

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
        role: 'user' as any,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } : undefined
    }));
  }

  static async getLastMessage(ticketId: number): Promise<TicketHistory | null> {
    const history = await dbGet(
      `SELECT th.*, u.name as author_name, u.email as author_email
       FROM ticket_history th
       LEFT JOIN users u ON th.author_id = u.id
       WHERE th.ticket_id = ?
       ORDER BY th.created_at DESC
       LIMIT 1`,
      [ticketId]
    ) as any;

    if (!history) return null;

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
        role: 'user' as any,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } : undefined
    };
  }
}
