"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketController = void 0;
const Ticket_1 = require("../models/Ticket");
const TicketHistory_1 = require("../models/TicketHistory");
const NotificationService_1 = require("../services/NotificationService");
const types_1 = require("../types");
const errorHandler_1 = require("../middleware/errorHandler");
const joi_1 = __importDefault(require("joi"));
const createTicketSchema = joi_1.default.object({
    category_id: joi_1.default.number().integer().positive().required(),
    subject: joi_1.default.string().min(5).max(255).required(),
    description: joi_1.default.string().min(10).required(),
    priority: joi_1.default.string().valid('low', 'medium', 'high', 'urgent').default('medium')
});
const updateTicketSchema = joi_1.default.object({
    status: joi_1.default.string().valid('open', 'in_progress', 'pending_user', 'pending_third_party', 'resolved', 'closed'),
    attendantId: joi_1.default.number().integer().positive(),
    priority: joi_1.default.string().valid('low', 'medium', 'high', 'urgent')
});
const querySchema = joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(100).default(20),
    search: joi_1.default.string().max(255),
    status: joi_1.default.string().valid('open', 'in_progress', 'pending_user', 'pending_third_party', 'resolved', 'closed'),
    category_id: joi_1.default.number().integer().positive(),
    priority: joi_1.default.string().valid('low', 'medium', 'high', 'urgent')
});
const addMessageSchema = joi_1.default.object({
    message: joi_1.default.string().min(1).required(),
    attachment: joi_1.default.string().optional()
});
class TicketController {
}
exports.TicketController = TicketController;
_a = TicketController;
TicketController.create = (0, errorHandler_1.asyncHandler)(async (req, res) => {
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
    const ticketData = value;
    const ticket = await Ticket_1.TicketModel.create(userId, ticketData);
    res.status(201).json({
        message: 'Chamado criado com sucesso',
        data: { ticket }
    });
});
TicketController.findAll = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = querySchema.validate(req.query);
    if (error) {
        res.status(400).json({ error: 'Parâmetros inválidos', details: error.details.map(d => d.message) });
        return;
    }
    const params = value;
    let result;
    if (req.user?.role === 'admin') {
        result = await Ticket_1.TicketModel.findAll(params);
    }
    else if (req.user?.role === 'attendant') {
        result = await Ticket_1.TicketModel.findByAttendant(req.user.id, params);
    }
    else {
        result = await Ticket_1.TicketModel.findByUser(req.user.id, params);
    }
    res.json({
        message: 'Chamados obtidos com sucesso',
        data: result
    });
});
TicketController.findById = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    if (isNaN(ticketId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const ticket = await Ticket_1.TicketModel.findById(ticketId);
    if (!ticket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    if (req.user?.role === 'user' && ticket.user_id !== req.user.id) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    if (req.user?.role === 'attendant' && ticket.attendant_id !== req.user.id && ticket.attendant_id !== null) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    res.json({
        message: 'Chamado obtido com sucesso',
        data: { ticket }
    });
});
TicketController.assign = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    const { attendantId } = req.body;
    if (isNaN(ticketId) || !attendantId) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const ticket = await Ticket_1.TicketModel.assignToAttendant(ticketId, attendantId);
    if (!ticket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    res.json({
        message: 'Chamado atribuído com sucesso',
        data: { ticket }
    });
});
TicketController.close = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    if (isNaN(ticketId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const oldTicket = await Ticket_1.TicketModel.findById(ticketId);
    if (!oldTicket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    const ticket = await Ticket_1.TicketModel.close(ticketId);
    if (!ticket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    await NotificationService_1.NotificationService.notifyStatusChange(ticketId, oldTicket.status, types_1.TicketStatus.CLOSED);
    res.json({
        message: 'Chamado fechado com sucesso',
        data: { ticket }
    });
});
TicketController.reopen = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    if (isNaN(ticketId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const ticket = await Ticket_1.TicketModel.reopen(ticketId);
    if (!ticket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    await NotificationService_1.NotificationService.notifyTicketReopened(ticketId);
    res.json({
        message: 'Chamado reaberto com sucesso',
        data: { ticket }
    });
});
TicketController.addMessage = (0, errorHandler_1.asyncHandler)(async (req, res) => {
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
    const ticket = await Ticket_1.TicketModel.findById(ticketId);
    if (!ticket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    if (req.user?.role === 'user' && ticket.user_id !== userId) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    if (req.user?.role === 'attendant' && ticket.attendant_id !== userId && ticket.attendant_id !== null) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    const history = await TicketHistory_1.TicketHistoryModel.create(ticketId, userId, message, attachment);
    await NotificationService_1.NotificationService.notifyNewMessage(ticketId, userId);
    res.status(201).json({
        message: 'Mensagem adicionada com sucesso',
        data: { history }
    });
});
TicketController.getHistory = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    if (isNaN(ticketId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const ticket = await Ticket_1.TicketModel.findById(ticketId);
    if (!ticket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    if (req.user?.role === 'user' && ticket.user_id !== req.user.id) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    if (req.user?.role === 'attendant' && ticket.attendant_id !== req.user.id && ticket.attendant_id !== null) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    const history = await TicketHistory_1.TicketHistoryModel.findByTicket(ticketId);
    res.json({
        message: 'Histórico obtido com sucesso',
        data: { history }
    });
});
TicketController.getOpenTickets = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    if (req.user?.role !== 'admin' && req.user?.role !== 'attendant') {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    const tickets = await Ticket_1.TicketModel.getOpenTickets();
    res.json({
        message: 'Chamados abertos obtidos com sucesso',
        data: { tickets }
    });
});
TicketController.getSlaViolations = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    if (req.user?.role !== 'admin') {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    const tickets = await Ticket_1.TicketModel.getSlaViolations();
    res.json({
        message: 'Violações de SLA obtidas com sucesso',
        data: { tickets }
    });
});
TicketController.update = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    if (isNaN(ticketId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const existingTicket = await Ticket_1.TicketModel.findById(ticketId);
    if (!existingTicket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    const userId = req.user?.id;
    const userRole = req.user?.role;
    if (userRole === 'attendant' && existingTicket.attendant_id !== userId && existingTicket.attendant_id !== null) {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    if (userRole === 'user') {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    const updateData = req.body;
    const updatedTicket = await Ticket_1.TicketModel.update(ticketId, updateData);
    if (!updatedTicket) {
        res.status(500).json({ error: 'Erro ao atualizar chamado' });
        return;
    }
    if (updateData.status && updateData.status !== existingTicket.status) {
        await TicketHistory_1.TicketHistoryModel.create(ticketId, userId, `Status alterado de "${existingTicket.status}" para "${updateData.status}"`);
    }
    res.json({
        message: 'Chamado atualizado com sucesso',
        data: { ticket: updatedTicket }
    });
});
TicketController.delete = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const ticketId = parseInt(id);
    if (isNaN(ticketId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const ticket = await Ticket_1.TicketModel.findById(ticketId);
    if (!ticket) {
        res.status(404).json({ error: 'Chamado não encontrado' });
        return;
    }
    await Ticket_1.TicketModel.delete(ticketId);
    res.json({
        message: 'Chamado excluído com sucesso',
        data: { success: true }
    });
});
TicketController.claimTicket = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const attendantId = req.user.id;
    if (!id || isNaN(Number(id))) {
        res.status(400).json({ error: 'ID do ticket inválido' });
    }
    const ticketId = Number(id);
    try {
        const ticket = await Ticket_1.TicketModel.claimTicket(ticketId, attendantId);
        await NotificationService_1.NotificationService.createNotification(ticket.user_id, ticketId, 'status_change', 'Chamado assumido', `Seu chamado #${ticket.id} foi assumido por um técnico e está sendo atendido.`);
        res.json({
            message: 'Ticket assumido com sucesso',
            data: ticket
        });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});
//# sourceMappingURL=TicketController.js.map