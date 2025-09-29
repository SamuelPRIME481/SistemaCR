"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationModel = void 0;
const connection_1 = require("../database/connection");
class NotificationModel {
    static async create(userId, ticketId, type, title, message) {
        const result = await (0, connection_1.dbRun)('INSERT INTO notifications (user_id, ticket_id, type, title, message) VALUES (?, ?, ?, ?, ?)', [userId, ticketId, type, title, message]);
        const lastNotification = await (0, connection_1.dbGet)(`SELECT n.*, u.name as user_name, u.email as user_email
       FROM notifications n
       LEFT JOIN users u ON n.user_id = u.id
       WHERE n.user_id = ? AND n.ticket_id = ? AND n.type = ?
       ORDER BY n.id DESC
       LIMIT 1`, [userId, ticketId, type]);
        if (!lastNotification) {
            throw new Error('Erro ao buscar notificação criada');
        }
        return {
            id: lastNotification.id,
            user_id: lastNotification.user_id,
            ticket_id: lastNotification.ticket_id,
            type: lastNotification.type,
            title: lastNotification.title,
            message: lastNotification.message,
            is_read: lastNotification.is_read === 1,
            created_at: new Date(lastNotification.created_at),
            user: lastNotification.user_name ? {
                id: lastNotification.user_id,
                name: lastNotification.user_name,
                email: lastNotification.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        };
    }
    static async findById(id) {
        const notification = await (0, connection_1.dbGet)(`SELECT n.*, u.name as user_name, u.email as user_email,
              t.subject as ticket_subject
       FROM notifications n
       LEFT JOIN users u ON n.user_id = u.id
       LEFT JOIN tickets t ON n.ticket_id = t.id
       WHERE n.id = ?`, [id]);
        if (!notification)
            return null;
        return {
            id: notification.id,
            user_id: notification.user_id,
            ticket_id: notification.ticket_id,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            is_read: Boolean(notification.is_read),
            created_at: new Date(notification.created_at),
            user: notification.user_name ? {
                id: notification.user_id,
                name: notification.user_name,
                email: notification.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            ticket: notification.ticket_subject ? {
                id: notification.ticket_id,
                user_id: 0,
                category_id: 0,
                category: 'other',
                subject: notification.ticket_subject,
                description: '',
                status: 'open',
                priority: 'medium',
                sla_first_response: new Date(),
                sla_resolution: new Date(),
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        };
    }
    static async findByUser(userId, params) {
        const offset = (params.page - 1) * params.limit;
        const notifications = await (0, connection_1.dbAll)(`SELECT n.*, u.name as user_name, u.email as user_email,
              t.subject as ticket_subject
       FROM notifications n
       LEFT JOIN users u ON n.user_id = u.id
       LEFT JOIN tickets t ON n.ticket_id = t.id
       WHERE n.user_id = ?
       ORDER BY n.created_at DESC
       LIMIT ? OFFSET ?`, [userId, params.limit, offset]);
        return notifications.map(notification => ({
            id: notification.id,
            user_id: notification.user_id,
            ticket_id: notification.ticket_id,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            is_read: Boolean(notification.is_read),
            created_at: new Date(notification.created_at),
            user: notification.user_name ? {
                id: notification.user_id,
                name: notification.user_name,
                email: notification.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            ticket: notification.ticket_subject ? {
                id: notification.ticket_id,
                user_id: 0,
                category_id: 0,
                category: 'other',
                subject: notification.ticket_subject,
                description: '',
                status: 'open',
                priority: 'medium',
                sla_first_response: new Date(),
                sla_resolution: new Date(),
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        }));
    }
    static async markAsRead(id, userId) {
        await (0, connection_1.dbRun)('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, userId]);
    }
    static async markAllAsRead(userId) {
        await (0, connection_1.dbRun)('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [userId]);
    }
    static async getUnreadCount(userId) {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0', [userId]);
        return result.count;
    }
    static async countUnread() {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0', []);
        return result.count;
    }
    static async countByUser(userId) {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM notifications WHERE user_id = ?', [userId]);
        return result.count;
    }
    static async delete(id) {
        await (0, connection_1.dbRun)('DELETE FROM notifications WHERE id = ?', [id]);
    }
    static async deleteByTicket(ticketId) {
        await (0, connection_1.dbRun)('DELETE FROM notifications WHERE ticket_id = ?', [ticketId]);
    }
    static async deleteOld(olderThanDays = 30) {
        await (0, connection_1.dbRun)('DELETE FROM notifications WHERE created_at < datetime("now", "-" || ? || " days")', [olderThanDays]);
    }
}
exports.NotificationModel = NotificationModel;
//# sourceMappingURL=Notification.js.map