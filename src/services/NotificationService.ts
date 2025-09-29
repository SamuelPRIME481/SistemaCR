import nodemailer from 'nodemailer';
import { NotificationModel } from '../models/Notification';
import { UserModel } from '../models/User';
import { TicketModel } from '../models/Ticket';
import { config } from '../config/database';
import { Notification, TicketStatus } from '../types';

export class NotificationService {
  private static transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: false,
    auth: {
      user: config.email.user,
      pass: config.email.pass
    }
  });

  static async createNotification(
    userId: number,
    ticketId: number,
    type: 'status_change' | 'new_message' | 'sla_alert' | 'ticket_reopened',
    title: string,
    message: string
  ): Promise<Notification> {
    return await NotificationModel.create(userId, ticketId, type, title, message);
  }

  static async notifyTicketCreated(ticketId: number): Promise<void> {
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) return;

    // Notificar administradores
    const admins = await UserModel.findByRole('admin' as any);
    
    for (const admin of admins) {
      await this.createNotification(
        admin.id,
        ticketId,
        'new_message',
        'Novo Chamado Criado',
        `Um novo chamado foi criado: "${ticket.subject}"`
      );

      // Enviar email se configurado
      if (config.email.user) {
        await this.sendEmail(
          admin.email,
          'Novo Chamado Criado',
          `Um novo chamado foi criado no sistema:\n\n` +
          `Assunto: ${ticket.subject}\n` +
          `Categoria: ${ticket.category?.name || 'N/A'}\n` +
          `Prioridade: ${ticket.priority}\n` +
          `Criado por: ${ticket.user?.name}\n\n` +
          `Acesse o sistema para visualizar o chamado.`
        );
      }
    }
  }

  static async notifyStatusChange(ticketId: number, oldStatus: TicketStatus, newStatus: TicketStatus): Promise<void> {
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) return;

    const statusNames: Record<TicketStatus, string> = {
      [TicketStatus.OPEN]: 'Aberto',
      [TicketStatus.IN_PROGRESS]: 'Em Atendimento',
      [TicketStatus.PENDING_USER]: 'Pendente Usuário',
      [TicketStatus.PENDING_THIRD_PARTY]: 'Pendente Terceiros',
      [TicketStatus.RESOLVED]: 'Resolvido',
      [TicketStatus.CLOSED]: 'Fechado',
      [TicketStatus.OVERDUE_FIRST_RESPONSE]: 'Atrasado - Primeira Resposta',
      [TicketStatus.OVERDUE_RESOLUTION]: 'Atrasado - Resolução'
    };

    // Notificar o usuário do chamado
    await this.createNotification(
      ticket.user_id,
      ticketId,
      'status_change',
      'Status do Chamado Alterado',
      `O status do seu chamado "${ticket.subject}" foi alterado de "${statusNames[oldStatus]}" para "${statusNames[newStatus]}".`
    );

    // Enviar email se configurado
    if (config.email.user && ticket.user) {
      await this.sendEmail(
        ticket.user.email,
        'Status do Chamado Alterado',
        `O status do seu chamado foi alterado:\n\n` +
        `Assunto: ${ticket.subject}\n` +
        `Status anterior: ${statusNames[oldStatus]}\n` +
        `Novo status: ${statusNames[newStatus]}\n\n` +
        `Acesse o sistema para mais detalhes.`
      );
    }
  }

  static async notifyNewMessage(ticketId: number, authorId: number): Promise<void> {
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) return;

    // Determinar quem deve ser notificado
    const notifyUserId = ticket.user_id === authorId ? (ticket.attendant_id || 0) : ticket.user_id;
    
    if (notifyUserId === 0) return;

    const user = await UserModel.findById(notifyUserId);
    if (!user) return;

    await this.createNotification(
      notifyUserId,
      ticketId,
      'new_message',
      'Nova Mensagem no Chamado',
      `Há uma nova mensagem no chamado "${ticket.subject}".`
    );

    // Enviar email se configurado
    if (config.email.user) {
      await this.sendEmail(
        user.email,
        'Nova Mensagem no Chamado',
        `Há uma nova mensagem no chamado:\n\n` +
        `Assunto: ${ticket.subject}\n\n` +
        `Acesse o sistema para visualizar a mensagem.`
      );
    }
  }

  static async notifySlaAlert(ticketId: number, slaType: 'first_response' | 'resolution'): Promise<void> {
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) return;

    const alertType = slaType === 'first_response' ? 'Primeira Resposta' : 'Resolução';
    
    // Notificar atendente se atribuído
    if (ticket.attendant_id) {
      await this.createNotification(
        ticket.attendant_id,
        ticketId,
        'sla_alert',
        `Alerta de SLA - ${alertType}`,
        `O chamado "${ticket.subject}" está próximo de violar o SLA de ${alertType.toLowerCase()}.`
      );
    }

    // Notificar administradores
    const admins = await UserModel.findByRole('admin' as any);
    
    for (const admin of admins) {
      await this.createNotification(
        admin.id,
        ticketId,
        'sla_alert',
        `Alerta de SLA - ${alertType}`,
        `O chamado "${ticket.subject}" está próximo de violar o SLA de ${alertType.toLowerCase()}.`
      );
    }
  }

  static async notifyTicketReopened(ticketId: number): Promise<void> {
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) return;

    // Notificar atendente se atribuído
    if (ticket.attendant_id) {
      await this.createNotification(
        ticket.attendant_id,
        ticketId,
        'ticket_reopened',
        'Chamado Reaberto',
        `O chamado "${ticket.subject}" foi reaberto pelo usuário.`
      );
    }

    // Notificar administradores
    const admins = await UserModel.findByRole('admin' as any);
    
    for (const admin of admins) {
      await this.createNotification(
        admin.id,
        ticketId,
        'ticket_reopened',
        'Chamado Reaberto',
        `O chamado "${ticket.subject}" foi reaberto pelo usuário.`
      );
    }
  }

  static async sendEmail(to: string, subject: string, text: string): Promise<void> {
    if (!config.email.user) {
      console.log('Email não configurado. Notificação:', { to, subject, text });
      return;
    }

    try {
      await this.transporter.sendMail({
        from: config.email.from,
        to,
        subject: `[Sistema de Chamados] ${subject}`,
        text
      });
    } catch (error) {
      console.error('Erro ao enviar email:', error);
    }
  }

  static async notifyAdmins(ticketId: number, type: string, title: string, message: string): Promise<void> {
    try {
      const admins = await UserModel.findByRole('admin' as any);
      
      for (const admin of admins) {
        await this.createNotification(
          admin.id,
          ticketId,
          type as any,
          title,
          message
        );
      }
    } catch (error) {
      console.error('Erro ao notificar administradores:', error);
    }
  }

  static async checkSlaViolations(): Promise<void> {
    const violations = await TicketModel.getSlaViolations();
    
    for (const ticket of violations) {
      const now = new Date();
      
      // Verificar SLA de primeira resposta
      if (ticket.status === 'open' && ticket.sla_first_response < now) {
        await this.notifySlaAlert(ticket.id, 'first_response');
      }
      
      // Verificar SLA de resolução
      if (['in_progress', 'pending_user', 'pending_third_party'].includes(ticket.status) && ticket.sla_resolution < now) {
        await this.notifySlaAlert(ticket.id, 'resolution');
      }
    }
  }

}
