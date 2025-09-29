"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusUpdateService = void 0;
const Ticket_1 = require("../models/Ticket");
const NotificationService_1 = require("./NotificationService");
class StatusUpdateService {
    static async updateTicketStatuses() {
        try {
            console.log('Iniciando verificação de status de chamados...');
            const openTickets = await Ticket_1.TicketModel.getOpenTickets();
            const inProgressTickets = await Ticket_1.TicketModel.findAll({
                page: 1,
                limit: 1000,
                status: 'in_progress'
            });
            const allTickets = [...openTickets, ...inProgressTickets.data];
            const now = new Date();
            for (const ticket of allTickets) {
                await this.checkAndUpdateTicketStatus(ticket, now);
            }
            console.log(`Verificação de status concluída. ${allTickets.length} chamados verificados.`);
        }
        catch (error) {
            console.error('Erro ao atualizar status dos chamados:', error);
        }
    }
    static async checkAndUpdateTicketStatus(ticket, now) {
        try {
            let newStatus = ticket.status;
            let shouldNotify = false;
            if (ticket.status === 'open') {
                const slaFirstResponse = new Date(ticket.sla_first_response);
                if (now > slaFirstResponse) {
                    newStatus = 'overdue_first_response';
                    shouldNotify = true;
                    console.log(`Chamado ${ticket.id} atrasado na primeira resposta`);
                }
            }
            if (['in_progress', 'pending_user', 'pending_third_party'].includes(ticket.status)) {
                const slaResolution = new Date(ticket.sla_resolution);
                if (now > slaResolution) {
                    newStatus = 'overdue_resolution';
                    shouldNotify = true;
                    console.log(`Chamado ${ticket.id} atrasado na resolução`);
                }
            }
            if (newStatus !== ticket.status) {
                await this.updateTicketStatus(ticket.id, newStatus);
                if (shouldNotify) {
                    await this.notifySlaViolation(ticket, newStatus);
                }
            }
        }
        catch (error) {
            console.error(`Erro ao verificar chamado ${ticket.id}:`, error);
        }
    }
    static async updateTicketStatus(ticketId, newStatus) {
        try {
            await Ticket_1.TicketModel.update(ticketId, { status: newStatus });
            await Ticket_1.TicketModel.addHistoryEntry(ticketId, 0, `Status alterado automaticamente para: ${this.getStatusName(newStatus)}`);
            console.log(`Chamado ${ticketId} atualizado para status: ${newStatus}`);
        }
        catch (error) {
            console.error(`Erro ao atualizar status do chamado ${ticketId}:`, error);
        }
    }
    static async notifySlaViolation(ticket, newStatus) {
        try {
            const statusName = this.getStatusName(newStatus);
            const message = `Chamado "${ticket.subject}" está atrasado: ${statusName}`;
            await NotificationService_1.NotificationService.notifyAdmins(ticket.id, 'sla_violation', 'SLA Violado', message);
            if (ticket.attendant_id) {
                await NotificationService_1.NotificationService.createNotification(ticket.attendant_id, ticket.id, 'sla_alert', 'SLA Violado', message);
            }
        }
        catch (error) {
            console.error(`Erro ao notificar violação de SLA para chamado ${ticket.id}:`, error);
        }
    }
    static getStatusName(status) {
        const statusNames = {
            'overdue_first_response': 'Atrasado - Primeira Resposta',
            'overdue_resolution': 'Atrasado - Resolução',
            'open': 'Aberto',
            'in_progress': 'Em Andamento',
            'pending_user': 'Aguardando Usuário',
            'pending_third_party': 'Aguardando Terceiros',
            'resolved': 'Resolvido',
            'closed': 'Fechado'
        };
        return statusNames[status] || status;
    }
    static startAutoUpdate() {
        setInterval(() => {
            this.updateTicketStatuses();
        }, 5 * 60 * 1000);
        console.log('Serviço de atualização automática de status iniciado');
    }
}
exports.StatusUpdateService = StatusUpdateService;
//# sourceMappingURL=StatusUpdateService.js.map