"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityTrackingService = void 0;
const connection_1 = require("../database/connection");
const logger_1 = require("../utils/logger");
class ActivityTrackingService {
    static async trackUserActivity(userId, activity) {
        try {
            const now = new Date();
            await (0, connection_1.dbRun)(`
        INSERT OR REPLACE INTO user_activity_tracking 
        (user_id, activity, timestamp, session_id) 
        VALUES (?, ?, ?, ?)
      `, [userId, activity, now.toISOString(), `session_${userId}_${Date.now()}`]);
            await (0, connection_1.dbRun)(`
        UPDATE users 
        SET last_activity = ?, updated_at = ? 
        WHERE id = ?
      `, [now.toISOString(), now.toISOString(), userId]);
            logger_1.logger.info(`Atividade rastreada para usuário ${userId}: ${activity}`);
        }
        catch (error) {
            logger_1.logger.error('Erro ao rastrear atividade do usuário:', error);
        }
    }
    static async getUserMetrics() {
        try {
            const query = `
        SELECT 
          u.id as user_id,
          u.name as user_name,
          u.email as user_email,
          u.role as user_role,
          u.last_activity,
          CASE 
            WHEN u.last_activity > datetime('now', '-5 minutes') THEN 1 
            ELSE 0 
          END as is_online,
          COALESCE(session_stats.session_duration, 0) as session_duration,
          COALESCE(session_stats.total_sessions_today, 0) as total_sessions_today,
          COALESCE(session_stats.total_sessions_this_week, 0) as total_sessions_this_week,
          COALESCE(session_stats.total_sessions_this_month, 0) as total_sessions_this_month
        FROM users u
        LEFT JOIN (
          SELECT 
            user_id,
            AVG(session_duration) as session_duration,
            COUNT(CASE WHEN DATE(timestamp) = DATE('now') THEN 1 END) as total_sessions_today,
            COUNT(CASE WHEN timestamp >= datetime('now', '-7 days') THEN 1 END) as total_sessions_this_week,
            COUNT(CASE WHEN timestamp >= datetime('now', '-30 days') THEN 1 END) as total_sessions_this_month
          FROM user_activity_tracking 
          WHERE activity = 'login'
          GROUP BY user_id
        ) session_stats ON u.id = session_stats.user_id
        WHERE u.is_active = 1
        ORDER BY u.last_activity DESC
      `;
            const results = await (0, connection_1.dbAll)(query);
            return results.map(row => ({
                user_id: row.user_id,
                user_name: row.user_name,
                user_email: row.user_email,
                user_role: row.user_role,
                last_activity: new Date(row.last_activity || 0),
                is_online: Boolean(row.is_online),
                session_duration: row.session_duration || 0,
                total_sessions_today: row.total_sessions_today || 0,
                total_sessions_this_week: row.total_sessions_this_week || 0,
                total_sessions_this_month: row.total_sessions_this_month || 0
            }));
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter métricas de usuários:', error);
            return [];
        }
    }
    static async getAttendantMetrics() {
        try {
            const query = `
        SELECT 
          u.id as attendant_id,
          u.name as attendant_name,
          u.email as attendant_email,
          CASE 
            WHEN u.last_activity > datetime('now', '-5 minutes') THEN 1 
            ELSE 0 
          END as is_online,
          u.last_activity,
          COALESCE(ticket_stats.active_tickets, 0) as active_tickets,
          COALESCE(ticket_stats.total_tickets_today, 0) as total_tickets_today,
          COALESCE(ticket_stats.total_tickets_this_week, 0) as total_tickets_this_week,
          COALESCE(ticket_stats.total_tickets_this_month, 0) as total_tickets_this_month,
          COALESCE(ticket_stats.avg_resolution_time, 0) as avg_resolution_time,
          COALESCE(ticket_stats.tickets_resolved_today, 0) as tickets_resolved_today,
          COALESCE(ticket_stats.tickets_resolved_this_week, 0) as tickets_resolved_this_week,
          COALESCE(ticket_stats.tickets_resolved_this_month, 0) as tickets_resolved_this_month,
          COALESCE(ticket_stats.response_time_avg, 0) as response_time_avg,
          COALESCE(ticket_stats.customer_satisfaction, 0) as customer_satisfaction
        FROM users u
        LEFT JOIN (
          SELECT 
            t.attendant_id,
            COUNT(CASE WHEN t.status IN ('open', 'in_progress') THEN 1 END) as active_tickets,
            COUNT(CASE WHEN DATE(t.created_at) = DATE('now') THEN 1 END) as total_tickets_today,
            COUNT(CASE WHEN t.created_at >= datetime('now', '-7 days') THEN 1 END) as total_tickets_this_week,
            COUNT(CASE WHEN t.created_at >= datetime('now', '-30 days') THEN 1 END) as total_tickets_this_month,
            AVG(CASE 
              WHEN t.status = 'resolved' AND t.closed_at IS NOT NULL 
              THEN (julianday(t.closed_at) - julianday(t.created_at)) * 24 * 60 
              ELSE NULL 
            END) as avg_resolution_time,
            COUNT(CASE WHEN t.status = 'resolved' AND DATE(t.closed_at) = DATE('now') THEN 1 END) as tickets_resolved_today,
            COUNT(CASE WHEN t.status = 'resolved' AND t.closed_at >= datetime('now', '-7 days') THEN 1 END) as tickets_resolved_this_week,
            COUNT(CASE WHEN t.status = 'resolved' AND t.closed_at >= datetime('now', '-30 days') THEN 1 END) as tickets_resolved_this_month,
            AVG(CASE 
              WHEN tm.created_at IS NOT NULL 
              THEN (julianday(tm.created_at) - julianday(t.created_at)) * 24 * 60 
              ELSE NULL 
            END) as response_time_avg,
            CASE 
              WHEN AVG(CASE 
                WHEN t.status = 'resolved' AND t.closed_at IS NOT NULL 
                THEN (julianday(t.closed_at) - julianday(t.created_at)) * 24 * 60 
                ELSE NULL 
              END) < 60 THEN 95
              WHEN AVG(CASE 
                WHEN t.status = 'resolved' AND t.closed_at IS NOT NULL 
                THEN (julianday(t.closed_at) - julianday(t.created_at)) * 24 * 60 
                ELSE NULL 
              END) < 240 THEN 85
              WHEN AVG(CASE 
                WHEN t.status = 'resolved' AND t.closed_at IS NOT NULL 
                THEN (julianday(t.closed_at) - julianday(t.created_at)) * 24 * 60 
                ELSE NULL 
              END) < 480 THEN 70
              ELSE 50
            END as customer_satisfaction
          FROM tickets t
          LEFT JOIN ticket_messages tm ON t.id = tm.ticket_id AND tm.user_id = t.attendant_id
          WHERE t.attendant_id IS NOT NULL
          GROUP BY t.attendant_id
        ) ticket_stats ON u.id = ticket_stats.attendant_id
        WHERE u.role = 'attendant' AND u.is_active = 1
        ORDER BY u.last_activity DESC
      `;
            const results = await (0, connection_1.dbAll)(query);
            return results.map(row => ({
                attendant_id: row.attendant_id,
                attendant_name: row.attendant_name,
                attendant_email: row.attendant_email,
                is_online: Boolean(row.is_online),
                last_activity: new Date(row.last_activity || 0),
                active_tickets: row.active_tickets || 0,
                total_tickets_today: row.total_tickets_today || 0,
                total_tickets_this_week: row.total_tickets_this_week || 0,
                total_tickets_this_month: row.total_tickets_this_month || 0,
                avg_resolution_time: Math.round(row.avg_resolution_time || 0),
                tickets_resolved_today: row.tickets_resolved_today || 0,
                tickets_resolved_this_week: row.tickets_resolved_this_week || 0,
                tickets_resolved_this_month: row.tickets_resolved_this_month || 0,
                response_time_avg: Math.round(row.response_time_avg || 0),
                customer_satisfaction: row.customer_satisfaction || 0
            }));
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter métricas de atendentes:', error);
            return [];
        }
    }
    static async getSystemOverview() {
        try {
            const queries = {
                total_users: `SELECT COUNT(*) as count FROM users WHERE is_active = 1`,
                online_users: `SELECT COUNT(*) as count FROM users WHERE is_active = 1 AND last_activity > datetime('now', '-5 minutes')`,
                total_attendants: `SELECT COUNT(*) as count FROM users WHERE role = 'attendant' AND is_active = 1`,
                online_attendants: `SELECT COUNT(*) as count FROM users WHERE role = 'attendant' AND is_active = 1 AND last_activity > datetime('now', '-5 minutes')`,
                active_tickets: `SELECT COUNT(*) as count FROM tickets WHERE status IN ('open', 'in_progress')`,
                resolved_today: `SELECT COUNT(*) as count FROM tickets WHERE status = 'resolved' AND DATE(closed_at) = DATE('now')`,
                created_today: `SELECT COUNT(*) as count FROM tickets WHERE DATE(created_at) = DATE('now')`,
                avg_resolution_time: `
          SELECT AVG((julianday(closed_at) - julianday(created_at)) * 24 * 60) as avg_time 
          FROM tickets 
          WHERE status = 'resolved' AND closed_at IS NOT NULL
        `,
                peak_concurrent_users: `SELECT MAX(concurrent_count) as peak FROM (SELECT COUNT(*) as concurrent_count FROM user_activity_tracking WHERE timestamp >= datetime('now', '-1 day') GROUP BY strftime('%H', timestamp))`,
                peak_concurrent_attendants: `SELECT MAX(concurrent_count) as peak FROM (SELECT COUNT(*) as concurrent_count FROM user_activity_tracking WHERE timestamp >= datetime('now', '-1 day') AND user_id IN (SELECT id FROM users WHERE role = 'attendant') GROUP BY strftime('%H', timestamp))`
            };
            const results = {};
            for (const [key, query] of Object.entries(queries)) {
                const result = await (0, connection_1.dbGet)(query);
                results[key] = result?.count || result?.avg_time || result?.peak || 0;
            }
            return {
                total_users: results.total_users,
                online_users: results.online_users,
                total_attendants: results.total_attendants,
                online_attendants: results.online_attendants,
                active_tickets: results.active_tickets,
                resolved_today: results.resolved_today,
                created_today: results.created_today,
                avg_resolution_time: Math.round(results.avg_resolution_time || 0),
                system_uptime: 99.9,
                peak_concurrent_users: results.peak_concurrent_users,
                peak_concurrent_attendants: results.peak_concurrent_attendants
            };
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter visão geral do sistema:', error);
            return {
                total_users: 0,
                online_users: 0,
                total_attendants: 0,
                online_attendants: 0,
                active_tickets: 0,
                resolved_today: 0,
                created_today: 0,
                avg_resolution_time: 0,
                system_uptime: 0,
                peak_concurrent_users: 0,
                peak_concurrent_attendants: 0
            };
        }
    }
    static async getUserDetailedStats(userId) {
        try {
            const queries = {
                user_info: `SELECT * FROM users WHERE id = ?`,
                tickets_created: `SELECT COUNT(*) as count FROM tickets WHERE user_id = ?`,
                tickets_created_today: `SELECT COUNT(*) as count FROM tickets WHERE user_id = ? AND DATE(created_at) = DATE('now')`,
                tickets_created_this_week: `SELECT COUNT(*) as count FROM tickets WHERE user_id = ? AND created_at >= datetime('now', '-7 days')`,
                tickets_created_this_month: `SELECT COUNT(*) as count FROM tickets WHERE user_id = ? AND created_at >= datetime('now', '-30 days')`,
                avg_tickets_per_day: `SELECT AVG(daily_count) as avg FROM (SELECT COUNT(*) as daily_count FROM tickets WHERE user_id = ? GROUP BY DATE(created_at))`,
                total_messages: `SELECT COUNT(*) as count FROM ticket_messages WHERE user_id = ?`,
                total_attachments: `SELECT COUNT(*) as count FROM attachments WHERE user_id = ?`,
                session_duration_today: `SELECT SUM(session_duration) as total FROM user_activity_tracking WHERE user_id = ? AND DATE(timestamp) = DATE('now') AND activity = 'login'`,
                last_login: `SELECT MAX(timestamp) as last_login FROM user_activity_tracking WHERE user_id = ? AND activity = 'login'`
            };
            const results = {};
            for (const [key, query] of Object.entries(queries)) {
                const result = await (0, connection_1.dbGet)(query, [userId]);
                results[key] = result?.count || result?.avg || result?.total || result?.last_login || result;
            }
            return {
                user_info: results.user_info,
                tickets_created: results.tickets_created,
                tickets_created_today: results.tickets_created_today,
                tickets_created_this_week: results.tickets_created_this_week,
                tickets_created_this_month: results.tickets_created_this_month,
                avg_tickets_per_day: Math.round(results.avg_tickets_per_day || 0),
                total_messages: results.total_messages,
                total_attachments: results.total_attachments,
                session_duration_today: results.session_duration_today || 0,
                last_login: results.last_login
            };
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter estatísticas detalhadas do usuário:', error);
            return null;
        }
    }
}
exports.ActivityTrackingService = ActivityTrackingService;
//# sourceMappingURL=ActivityTrackingService.js.map