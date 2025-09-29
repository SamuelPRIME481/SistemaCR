"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlaService = void 0;
const Ticket_1 = require("../models/Ticket");
const NotificationService_1 = require("./NotificationService");
const database_1 = require("../config/database");
class SlaService {
    static startMonitoring() {
        if (this.intervalId) {
            console.log('Monitoramento de SLA já está ativo');
            return;
        }
        console.log('Iniciando monitoramento de SLA...');
        this.intervalId = setInterval(async () => {
            try {
                await this.checkSlaViolations();
            }
            catch (error) {
                console.error('Erro ao verificar violações de SLA:', error);
            }
        }, 5 * 60 * 1000);
        this.checkSlaViolations();
    }
    static stopMonitoring() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
            console.log('Monitoramento de SLA parado');
        }
    }
    static async checkSlaViolations() {
        const violations = await Ticket_1.TicketModel.getSlaViolations();
        if (violations.length === 0) {
            return;
        }
        console.log(`Encontradas ${violations.length} violações de SLA`);
        for (const ticket of violations) {
            const now = new Date();
            if (ticket.status === 'open' && ticket.sla_first_response < now) {
                console.log(`SLA de primeira resposta violado para ticket ${ticket.id}`);
                await NotificationService_1.NotificationService.notifySlaAlert(ticket.id, 'first_response');
            }
            if (['in_progress', 'pending_user', 'pending_third_party'].includes(ticket.status) && ticket.sla_resolution < now) {
                console.log(`SLA de resolução violado para ticket ${ticket.id}`);
                await NotificationService_1.NotificationService.notifySlaAlert(ticket.id, 'resolution');
            }
        }
    }
    static async checkSlaWarnings() {
        const tickets = await Ticket_1.TicketModel.findAll({
            page: 1,
            limit: 1000
        });
        const now = new Date();
        const warningTime = 1 * 60 * 60 * 1000;
        for (const ticket of tickets.data) {
            if (ticket.status === 'open') {
                const timeToSla = new Date(ticket.sla_first_response).getTime() - now.getTime();
                if (timeToSla > 0 && timeToSla <= warningTime) {
                    console.log(`Aviso: SLA de primeira resposta próximo para ticket ${ticket.id}`);
                    await NotificationService_1.NotificationService.notifySlaAlert(ticket.id, 'first_response');
                }
            }
            if (['in_progress', 'pending_user', 'pending_third_party'].includes(ticket.status)) {
                const timeToSla = new Date(ticket.sla_resolution).getTime() - now.getTime();
                if (timeToSla > 0 && timeToSla <= warningTime) {
                    console.log(`Aviso: SLA de resolução próximo para ticket ${ticket.id}`);
                    await NotificationService_1.NotificationService.notifySlaAlert(ticket.id, 'resolution');
                }
            }
        }
    }
    static calculateSlaDates(createdAt) {
        const firstResponse = new Date(createdAt.getTime() + (database_1.config.sla.firstResponseHours * 60 * 60 * 1000));
        const resolution = new Date(createdAt.getTime() + (database_1.config.sla.resolutionHours * 60 * 60 * 1000));
        return { firstResponse, resolution };
    }
    static isSlaViolated(ticket) {
        const now = new Date();
        return {
            firstResponse: ticket.status === 'open' && ticket.sla_first_response < now,
            resolution: ['in_progress', 'pending_user', 'pending_third_party'].includes(ticket.status) && ticket.sla_resolution < now
        };
    }
    static getSlaStatus(ticket) {
        const now = new Date();
        const warningTime = 1 * 60 * 60 * 1000;
        const violations = this.isSlaViolated(ticket);
        if (violations.firstResponse || violations.resolution) {
            return 'violated';
        }
        let timeToSla = 0;
        if (ticket.status === 'open') {
            timeToSla = ticket.sla_first_response.getTime() - now.getTime();
        }
        else if (['in_progress', 'pending_user', 'pending_third_party'].includes(ticket.status)) {
            timeToSla = ticket.sla_resolution.getTime() - now.getTime();
        }
        if (timeToSla > 0 && timeToSla <= warningTime) {
            return 'warning';
        }
        return 'ok';
    }
}
exports.SlaService = SlaService;
SlaService.intervalId = null;
//# sourceMappingURL=SlaService.js.map