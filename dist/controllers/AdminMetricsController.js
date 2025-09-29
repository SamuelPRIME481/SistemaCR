"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminMetricsController = void 0;
const ActivityTrackingService_1 = require("../services/ActivityTrackingService");
const TokenCacheService_1 = require("../services/TokenCacheService");
const logger_1 = require("../utils/logger");
class AdminMetricsController {
    static async getSystemOverview(req, res) {
        try {
            const onlineStats = TokenCacheService_1.tokenCacheService.getOnlineStats();
            const dbOverview = await ActivityTrackingService_1.ActivityTrackingService.getSystemOverview();
            const overview = {
                ...dbOverview,
                online_users: onlineStats.total,
                online_attendants: onlineStats.byRole.attendant || 0,
                online_admins: onlineStats.byRole.admin || 0,
                online_regular_users: onlineStats.byRole.user || 0,
                peak_concurrent_users: Math.max(dbOverview.peak_concurrent_users, onlineStats.total),
                peak_concurrent_attendants: Math.max(dbOverview.peak_concurrent_attendants, onlineStats.byRole.attendant || 0)
            };
            res.json({
                success: true,
                data: overview
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter visão geral do sistema:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getUserMetrics(req, res) {
        try {
            const onlineUsers = TokenCacheService_1.tokenCacheService.getOnlineUsers();
            const dbUserMetrics = await ActivityTrackingService_1.ActivityTrackingService.getUserMetrics();
            const userMetrics = dbUserMetrics.map(user => {
                const onlineUser = onlineUsers.find(online => online.userId === user.user_id);
                return {
                    ...user,
                    is_online: !!onlineUser,
                    last_activity: onlineUser ? onlineUser.lastSeen : user.last_activity
                };
            });
            res.json({
                success: true,
                data: userMetrics
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter métricas de usuários:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getAttendantMetrics(req, res) {
        try {
            const onlineAttendants = TokenCacheService_1.tokenCacheService.getOnlineUsersByRole('attendant');
            const dbAttendantMetrics = await ActivityTrackingService_1.ActivityTrackingService.getAttendantMetrics();
            const attendantMetrics = dbAttendantMetrics.map(attendant => {
                const onlineAttendant = onlineAttendants.find(online => online.userId === attendant.attendant_id);
                return {
                    ...attendant,
                    is_online: !!onlineAttendant,
                    last_activity: onlineAttendant ? onlineAttendant.lastSeen : attendant.last_activity
                };
            });
            res.json({
                success: true,
                data: attendantMetrics
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter métricas de atendentes:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getUserDetailedStats(req, res) {
        try {
            const { userId } = req.params;
            if (!userId || isNaN(Number(userId))) {
                res.status(400).json({
                    success: false,
                    message: 'ID do usuário inválido'
                });
                return;
            }
            const userStats = await ActivityTrackingService_1.ActivityTrackingService.getUserDetailedStats(Number(userId));
            if (!userStats) {
                res.status(404).json({
                    success: false,
                    message: 'Usuário não encontrado'
                });
                return;
            }
            res.json({
                success: true,
                data: userStats
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter estatísticas detalhadas do usuário:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async trackActivity(req, res) {
        try {
            const { userId, activity } = req.body;
            if (!userId || !activity) {
                res.status(400).json({
                    success: false,
                    message: 'userId e activity são obrigatórios'
                });
                return;
            }
            await ActivityTrackingService_1.ActivityTrackingService.trackUserActivity(userId, activity);
            res.json({
                success: true,
                message: 'Atividade rastreada com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao rastrear atividade:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getAttendantPerformanceReport(req, res) {
        try {
            const { startDate, endDate } = req.query;
            const attendantMetrics = await ActivityTrackingService_1.ActivityTrackingService.getAttendantMetrics();
            let filteredMetrics = attendantMetrics;
            if (startDate && endDate) {
                const start = new Date(startDate);
                const end = new Date(endDate);
                filteredMetrics = attendantMetrics.filter(metric => {
                    const lastActivity = new Date(metric.last_activity);
                    return lastActivity >= start && lastActivity <= end;
                });
            }
            const sortedByTickets = [...filteredMetrics].sort((a, b) => b.total_tickets_this_month - a.total_tickets_this_month);
            const sortedByResolution = [...filteredMetrics].sort((a, b) => a.avg_resolution_time - b.avg_resolution_time);
            const sortedBySatisfaction = [...filteredMetrics].sort((a, b) => b.customer_satisfaction - a.customer_satisfaction);
            const report = {
                summary: {
                    total_attendants: filteredMetrics.length,
                    online_attendants: filteredMetrics.filter(a => a.is_online).length,
                    total_tickets_this_month: filteredMetrics.reduce((sum, a) => sum + a.total_tickets_this_month, 0),
                    avg_resolution_time: Math.round(filteredMetrics.reduce((sum, a) => sum + a.avg_resolution_time, 0) / filteredMetrics.length || 0),
                    avg_satisfaction: Math.round(filteredMetrics.reduce((sum, a) => sum + a.customer_satisfaction, 0) / filteredMetrics.length || 0)
                },
                rankings: {
                    most_tickets: sortedByTickets.slice(0, 5),
                    fastest_resolution: sortedByResolution.slice(0, 5),
                    highest_satisfaction: sortedBySatisfaction.slice(0, 5)
                },
                detailed_metrics: filteredMetrics
            };
            res.json({
                success: true,
                data: report
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter relatório de performance:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getUserActivityReport(req, res) {
        try {
            const { startDate, endDate } = req.query;
            const userMetrics = await ActivityTrackingService_1.ActivityTrackingService.getUserMetrics();
            let filteredMetrics = userMetrics;
            if (startDate && endDate) {
                const start = new Date(startDate);
                const end = new Date(endDate);
                filteredMetrics = userMetrics.filter(metric => {
                    const lastActivity = new Date(metric.last_activity);
                    return lastActivity >= start && lastActivity <= end;
                });
            }
            const report = {
                summary: {
                    total_users: filteredMetrics.length,
                    online_users: filteredMetrics.filter(u => u.is_online).length,
                    avg_session_duration: Math.round(filteredMetrics.reduce((sum, u) => sum + u.session_duration, 0) / filteredMetrics.length || 0),
                    most_active_users: filteredMetrics
                        .sort((a, b) => b.total_sessions_this_month - a.total_sessions_this_month)
                        .slice(0, 10)
                },
                user_breakdown: {
                    by_role: filteredMetrics.reduce((acc, user) => {
                        acc[user.user_role] = (acc[user.user_role] || 0) + 1;
                        return acc;
                    }, {}),
                    online_by_role: filteredMetrics
                        .filter(u => u.is_online)
                        .reduce((acc, user) => {
                        acc[user.user_role] = (acc[user.user_role] || 0) + 1;
                        return acc;
                    }, {})
                },
                detailed_metrics: filteredMetrics
            };
            res.json({
                success: true,
                data: report
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter relatório de atividade de usuários:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
}
exports.AdminMetricsController = AdminMetricsController;
//# sourceMappingURL=AdminMetricsController.js.map