"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const Notification_1 = require("../models/Notification");
const User_1 = require("../models/User");
const Ticket_1 = require("../models/Ticket");
const database_1 = require("../config/database");
const types_1 = require("../types");
class NotificationService {
    static async createNotification(userId, ticketId, type, title, message) {
        return await Notification_1.NotificationModel.create(userId, ticketId, type, title, message);
    }
    static async notifyTicketCreated(ticketId) {
        const ticket = await Ticket_1.TicketModel.findById(ticketId);
        if (!ticket)
            return;
        const admins = await User_1.UserModel.findByRole('admin');
        for (const admin of admins) {
            await this.createNotification(admin.id, ticketId, 'new_message', 'Novo Chamado Criado', `Um novo chamado foi criado: "${ticket.subject}"`);
            if (database_1.config.email.user) {
                await this.sendEmail(admin.email, 'Novo Chamado Criado', `Um novo chamado foi criado no sistema:\n\n` +
                    `Assunto: ${ticket.subject}\n` +
                    `Categoria: ${ticket.category?.name || 'N/A'}\n` +
                    `Prioridade: ${ticket.priority}\n` +
                    `Criado por: ${ticket.user?.name}\n\n` +
                    `Acesse o sistema para visualizar o chamado.`);
            }
        }
    }
    static async notifyStatusChange(ticketId, oldStatus, newStatus) {
        const ticket = await Ticket_1.TicketModel.findById(ticketId);
        if (!ticket)
            return;
        const statusNames = {
            [types_1.TicketStatus.OPEN]: 'Aberto',
            [types_1.TicketStatus.IN_PROGRESS]: 'Em Atendimento',
            [types_1.TicketStatus.PENDING_USER]: 'Pendente Usuário',
            [types_1.TicketStatus.PENDING_THIRD_PARTY]: 'Pendente Terceiros',
            [types_1.TicketStatus.RESOLVED]: 'Resolvido',
            [types_1.TicketStatus.CLOSED]: 'Fechado',
            [types_1.TicketStatus.OVERDUE_FIRST_RESPONSE]: 'Atrasado - Primeira Resposta',
            [types_1.TicketStatus.OVERDUE_RESOLUTION]: 'Atrasado - Resolução'
        };
        await this.createNotification(ticket.user_id, ticketId, 'status_change', 'Status do Chamado Alterado', `O status do seu chamado "${ticket.subject}" foi alterado de "${statusNames[oldStatus]}" para "${statusNames[newStatus]}".`);
        if (database_1.config.email.user && ticket.user) {
            await this.sendEmail(ticket.user.email, 'Status do Chamado Alterado', `O status do seu chamado foi alterado:\n\n` +
                `Assunto: ${ticket.subject}\n` +
                `Status anterior: ${statusNames[oldStatus]}\n` +
                `Novo status: ${statusNames[newStatus]}\n\n` +
                `Acesse o sistema para mais detalhes.`);
        }
    }
    static async notifyNewMessage(ticketId, authorId) {
        const ticket = await Ticket_1.TicketModel.findById(ticketId);
        if (!ticket)
            return;
        const notifyUserId = ticket.user_id === authorId ? (ticket.attendant_id || 0) : ticket.user_id;
        if (notifyUserId === 0)
            return;
        const user = await User_1.UserModel.findById(notifyUserId);
        if (!user)
            return;
        await this.createNotification(notifyUserId, ticketId, 'new_message', 'Nova Mensagem no Chamado', `Há uma nova mensagem no chamado "${ticket.subject}".`);
        if (database_1.config.email.user) {
            await this.sendEmail(user.email, 'Nova Mensagem no Chamado', `Há uma nova mensagem no chamado:\n\n` +
                `Assunto: ${ticket.subject}\n\n` +
                `Acesse o sistema para visualizar a mensagem.`);
        }
    }
    static async notifySlaAlert(ticketId, slaType) {
        const ticket = await Ticket_1.TicketModel.findById(ticketId);
        if (!ticket)
            return;
        const alertType = slaType === 'first_response' ? 'Primeira Resposta' : 'Resolução';
        if (ticket.attendant_id) {
            await this.createNotification(ticket.attendant_id, ticketId, 'sla_alert', `Alerta de SLA - ${alertType}`, `O chamado "${ticket.subject}" está próximo de violar o SLA de ${alertType.toLowerCase()}.`);
        }
        const admins = await User_1.UserModel.findByRole('admin');
        for (const admin of admins) {
            await this.createNotification(admin.id, ticketId, 'sla_alert', `Alerta de SLA - ${alertType}`, `O chamado "${ticket.subject}" está próximo de violar o SLA de ${alertType.toLowerCase()}.`);
        }
    }
    static async notifyTicketReopened(ticketId) {
        const ticket = await Ticket_1.TicketModel.findById(ticketId);
        if (!ticket)
            return;
        if (ticket.attendant_id) {
            await this.createNotification(ticket.attendant_id, ticketId, 'ticket_reopened', 'Chamado Reaberto', `O chamado "${ticket.subject}" foi reaberto pelo usuário.`);
        }
        const admins = await User_1.UserModel.findByRole('admin');
        for (const admin of admins) {
            await this.createNotification(admin.id, ticketId, 'ticket_reopened', 'Chamado Reaberto', `O chamado "${ticket.subject}" foi reaberto pelo usuário.`);
        }
    }
    static async sendEmail(to, subject, text) {
        if (!database_1.config.email.user) {
            console.log('Email não configurado. Notificação:', { to, subject, text });
            return;
        }
        try {
            await this.transporter.sendMail({
                from: database_1.config.email.from,
                to,
                subject: `[Sistema de Chamados] ${subject}`,
                text
            });
        }
        catch (error) {
            console.error('Erro ao enviar email:', error);
        }
    }
    static async notifyAdmins(ticketId, type, title, message) {
        try {
            const admins = await User_1.UserModel.findByRole('admin');
            for (const admin of admins) {
                await this.createNotification(admin.id, ticketId, type, title, message);
            }
        }
        catch (error) {
            console.error('Erro ao notificar administradores:', error);
        }
    }
    static async checkSlaViolations() {
        const violations = await Ticket_1.TicketModel.getSlaViolations();
        for (const ticket of violations) {
            const now = new Date();
            if (ticket.status === 'open' && ticket.sla_first_response < now) {
                await this.notifySlaAlert(ticket.id, 'first_response');
            }
            if (['in_progress', 'pending_user', 'pending_third_party'].includes(ticket.status) && ticket.sla_resolution < now) {
                await this.notifySlaAlert(ticket.id, 'resolution');
            }
        }
    }
}
exports.NotificationService = NotificationService;
NotificationService.transporter = nodemailer_1.default.createTransport({
    host: database_1.config.email.host,
    port: database_1.config.email.port,
    secure: false,
    auth: {
        user: database_1.config.email.user,
        pass: database_1.config.email.pass
    }
});
//# sourceMappingURL=NotificationService.js.map