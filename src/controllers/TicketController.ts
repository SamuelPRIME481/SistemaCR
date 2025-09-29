import { Request, Response } from 'express';
import { TicketModel } from '../models/Ticket';
import { TicketHistoryModel } from '../models/TicketHistory';
import { NotificationService } from '../services/NotificationService';
import { CreateTicketRequest, UpdateTicketRequest, TicketStatus } from '../types';
import { asyncHandler } from '../middleware/errorHandler';
import Joi from 'joi';

const createTicketSchema = Joi.object({
  category_id: Joi.number().integer().positive().required(),
  subject: Joi.string().min(5).max(255).required(),
  description: Joi.string().min(10).required(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent').default('medium')
});

const updateTicketSchema = Joi.object({
  status: Joi.string().valid('open', 'in_progress', 'pending_user', 'pending_third_party', 'resolved', 'closed'),
  attendantId: Joi.number().integer().positive(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent')
});

const querySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().max(255),
  status: Joi.string().valid('open', 'in_progress', 'pending_user', 'pending_third_party', 'resolved', 'closed'),
  category_id: Joi.number().integer().positive(),
  priority: Joi.string().valid('low', 'medium', 'high', 'urgent')
});

const addMessageSchema = Joi.object({
  message: Joi.string().min(1).required(),
  attachment: Joi.string().optional()
});

export class TicketController {
  static create = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Usuário não autenticado' });
      return;
    }

    console.log('🔍 DEBUG CREATE TICKET - Body recebido:', req.body);
    console.log('🔍 DEBUG CREATE TICKET - User ID:', userId);

    const { error, value } = createTicketSchema.validate(req.body);
    if (error) {
      console.log('❌ ERRO DE VALIDAÇÃO:', error.details);
      res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
      return;
    }

    console.log('✅ Dados validados:', value);

    const ticketData = value as CreateTicketRequest;
    const ticket = await TicketModel.create(userId, ticketData);

    // Notificar sobre novo chamado
    // await NotificationService.notifyTicketCreated(ticket.id);
    
    res.status(201).json({
      message: 'Chamado criado com sucesso',
      data: { ticket }
    });
  });

  static findAll = asyncHandler(async (req: Request, res: Response) => {
    const { error, value } = querySchema.validate(req.query);
    if (error) {
      res.status(400).json({ error: 'Parâmetros inválidos', details: error.details.map(d => d.message) });
      return;
    }

    const params = value;
    let result;

    // Determinar qual método usar baseado no role do usuário
    if (req.user?.role === 'admin') {
      result = await TicketModel.findAll(params);
    } else if (req.user?.role === 'attendant') {
      result = await TicketModel.findByAttendant(req.user.id, params);
    } else {
      result = await TicketModel.findByUser(req.user!.id, params);
    }

    res.json({
      message: 'Chamados obtidos com sucesso',
      data: result
    });
  });

  static findById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);

    if (isNaN(ticketId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    // Verificar permissões
    if (req.user?.role === 'user' && ticket.user_id !== req.user.id) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    // Atendentes podem ver chamados atribuídos a eles ou sem atendente (para poderem se atribuir)
    if (req.user?.role === 'attendant' && ticket.attendant_id !== req.user.id && ticket.attendant_id !== null) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    res.json({
      message: 'Chamado obtido com sucesso',
      data: { ticket }
    });
  });


  static assign = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    const { attendantId } = req.body;

    if (isNaN(ticketId) || !attendantId) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const ticket = await TicketModel.assignToAttendant(ticketId, attendantId);
    if (!ticket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    res.json({
      message: 'Chamado atribuído com sucesso',
      data: { ticket }
    });
  });

  static close = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);

    if (isNaN(ticketId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const oldTicket = await TicketModel.findById(ticketId);
    if (!oldTicket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    const ticket = await TicketModel.close(ticketId);
    if (!ticket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    // Notificar sobre fechamento
    await NotificationService.notifyStatusChange(ticketId, oldTicket.status, TicketStatus.CLOSED);

    res.json({
      message: 'Chamado fechado com sucesso',
      data: { ticket }
    });
  });

  static reopen = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);

    if (isNaN(ticketId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const ticket = await TicketModel.reopen(ticketId);
    if (!ticket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    // Notificar sobre reabertura
    await NotificationService.notifyTicketReopened(ticketId);

    res.json({
      message: 'Chamado reaberto com sucesso',
      data: { ticket }
    });
  });

  static addMessage = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    const userId = req.user?.id;

    if (isNaN(ticketId) || !userId) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const { error, value } = addMessageSchema.validate(req.body);
    if (error) {
      res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
      return;
    }

    const { message, attachment } = value;

    // Verificar se o chamado existe e se o usuário tem permissão
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    if (req.user?.role === 'user' && ticket.user_id !== userId) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    // Atendentes podem adicionar mensagens em chamados atribuídos a eles ou sem atendente
    if (req.user?.role === 'attendant' && ticket.attendant_id !== userId && ticket.attendant_id !== null) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const history = await TicketHistoryModel.create(ticketId, userId, message, attachment);

    // Notificar sobre nova mensagem
    await NotificationService.notifyNewMessage(ticketId, userId);

    res.status(201).json({
      message: 'Mensagem adicionada com sucesso',
      data: { history }
    });
  });

  static getHistory = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);

    if (isNaN(ticketId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    // Verificar se o chamado existe e se o usuário tem permissão
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    if (req.user?.role === 'user' && ticket.user_id !== req.user.id) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    // Atendentes podem ver histórico de chamados atribuídos a eles ou sem atendente
    if (req.user?.role === 'attendant' && ticket.attendant_id !== req.user.id && ticket.attendant_id !== null) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const history = await TicketHistoryModel.findByTicket(ticketId);

    res.json({
      message: 'Histórico obtido com sucesso',
      data: { history }
    });
  });

  static getOpenTickets = asyncHandler(async (req: Request, res: Response) => {
    if (req.user?.role !== 'admin' && req.user?.role !== 'attendant') {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const tickets = await TicketModel.getOpenTickets();

    res.json({
      message: 'Chamados abertos obtidos com sucesso',
      data: { tickets }
    });
  });

  static getSlaViolations = asyncHandler(async (req: Request, res: Response) => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const tickets = await TicketModel.getSlaViolations();

    res.json({
      message: 'Violações de SLA obtidas com sucesso',
      data: { tickets }
    });
  });

  static update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);

    if (isNaN(ticketId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    // Verificar se o chamado existe
    const existingTicket = await TicketModel.findById(ticketId);
    if (!existingTicket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    // Verificar permissões
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Atendentes só podem atualizar chamados atribuídos a eles ou sem atendente
    if (userRole === 'attendant' && existingTicket.attendant_id !== userId && existingTicket.attendant_id !== null) {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    // Usuários comuns não podem atualizar chamados
    if (userRole === 'user') {
      res.status(403).json({ error: 'Acesso negado' });
      return;
    }

    const updateData = req.body as UpdateTicketRequest;
    const updatedTicket = await TicketModel.update(ticketId, updateData);

    if (!updatedTicket) {
      res.status(500).json({ error: 'Erro ao atualizar chamado' });
      return;
    }

    // Adicionar entrada no histórico se o status mudou
    if (updateData.status && updateData.status !== existingTicket.status) {
      await TicketHistoryModel.create(ticketId, userId!, `Status alterado de "${existingTicket.status}" para "${updateData.status}"`);
    }

    res.json({
      message: 'Chamado atualizado com sucesso',
      data: { ticket: updatedTicket }
    });
  });

  static delete = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const ticketId = parseInt(id);

    if (isNaN(ticketId)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    // Verificar se o chamado existe
    const ticket = await TicketModel.findById(ticketId);
    if (!ticket) {
      res.status(404).json({ error: 'Chamado não encontrado' });
      return;
    }

    // Deletar o chamado
    await TicketModel.delete(ticketId);

    res.json({
      message: 'Chamado excluído com sucesso',
      data: { success: true }
    });
  });

  // Assumir ticket (para técnicos)
  static claimTicket = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const attendantId = (req as any).user.id;

    if (!id || isNaN(Number(id))) {
      res.status(400).json({ error: 'ID do ticket inválido' });
    }

    const ticketId = Number(id);

    try {
      const ticket = await TicketModel.claimTicket(ticketId, attendantId);

      // Enviar notificação para o usuário
      await NotificationService.createNotification(
        ticket.user_id,
        ticketId,
        'status_change',
        'Chamado assumido',
        `Seu chamado #${ticket.id} foi assumido por um técnico e está sendo atendido.`
      );

      res.json({
        message: 'Ticket assumido com sucesso',
        data: ticket
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
}
