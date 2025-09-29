"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const errorHandler_1 = require("../middleware/errorHandler");
const Ticket_1 = require("../models/Ticket");
const User_1 = require("../models/User");
const Notification_1 = require("../models/Notification");
const types_1 = require("../types");
class DashboardController {
}
exports.DashboardController = DashboardController;
_a = DashboardController;
DashboardController.getStats = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    try {
        const totalTickets = await Ticket_1.TicketModel.count();
        const statusCounts = await Ticket_1.TicketModel.countByStatus();
        const openTickets = statusCounts[types_1.TicketStatus.OPEN];
        const inProgressTickets = statusCounts[types_1.TicketStatus.IN_PROGRESS];
        const resolvedTickets = statusCounts[types_1.TicketStatus.RESOLVED];
        const closedTickets = statusCounts[types_1.TicketStatus.CLOSED];
        const pendingUserTickets = statusCounts[types_1.TicketStatus.PENDING_USER];
        const pendingThirdPartyTickets = statusCounts[types_1.TicketStatus.PENDING_THIRD_PARTY];
        const overdueFirstResponseTickets = statusCounts[types_1.TicketStatus.OVERDUE_FIRST_RESPONSE];
        const overdueResolutionTickets = statusCounts[types_1.TicketStatus.OVERDUE_RESOLUTION];
        const avgResolutionTime = await Ticket_1.TicketModel.getAverageResolutionTime();
        const slaViolations = overdueFirstResponseTickets + overdueResolutionTickets;
        const totalUsers = await User_1.UserModel.count();
        const activeUsers = await User_1.UserModel.countActive();
        let unreadNotifications = 0;
        try {
            unreadNotifications = await Notification_1.NotificationModel.countUnread();
        }
        catch (error) {
            console.log('⚠️ Erro ao buscar notificações, usando valor padrão:', error);
        }
        let ticketsByCategory = [];
        try {
            ticketsByCategory = await Ticket_1.TicketModel.countByCategory();
        }
        catch (error) {
            console.log('⚠️ Erro ao buscar categorias, usando valor padrão:', error);
        }
        let ticketsByPriority = {};
        try {
            ticketsByPriority = await Ticket_1.TicketModel.countByPriority();
        }
        catch (error) {
            console.log('⚠️ Erro ao buscar prioridades, usando valor padrão:', error);
        }
        const totalResolvedTickets = resolvedTickets + closedTickets;
        const slaFirstResponseRate = totalTickets > 0 ?
            Math.round(((totalTickets - overdueFirstResponseTickets) / totalTickets) * 100) : 0;
        const slaResolutionRate = totalResolvedTickets > 0 ?
            Math.round(((totalResolvedTickets - overdueResolutionTickets) / totalResolvedTickets) * 100) : 0;
        const stats = {
            total_tickets: totalTickets,
            open_tickets: openTickets,
            in_progress_tickets: inProgressTickets,
            resolved_tickets: resolvedTickets,
            closed_tickets: closedTickets,
            pending_user_tickets: pendingUserTickets,
            pending_third_party_tickets: pendingThirdPartyTickets,
            overdue_first_response_tickets: overdueFirstResponseTickets,
            overdue_resolution_tickets: overdueResolutionTickets,
            avg_resolution_time: Math.round(avgResolutionTime || 0),
            sla_violations: slaViolations,
            sla_first_response_rate: slaFirstResponseRate,
            sla_resolution_rate: slaResolutionRate,
            total_users: totalUsers,
            active_users: activeUsers,
            unread_notifications: unreadNotifications,
            tickets_by_category: ticketsByCategory,
            tickets_by_priority: ticketsByPriority
        };
        res.json({
            message: 'Estatísticas obtidas com sucesso',
            data: stats
        });
    }
    catch (error) {
        console.error('Erro ao obter estatísticas:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});
DashboardController.getRecentActivity = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    try {
        const activities = await Ticket_1.TicketModel.getRecentActivity();
        res.json({
            message: 'Atividades recentes obtidas com sucesso',
            data: { activities }
        });
    }
    catch (error) {
        console.error('Erro ao obter atividades recentes:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});
//# sourceMappingURL=DashboardController.js.map