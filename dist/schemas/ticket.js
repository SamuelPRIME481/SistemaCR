"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ticketQuerySchema = exports.addMessageSchema = exports.assignTicketSchema = exports.updateTicketSchema = exports.createTicketSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.createTicketSchema = joi_1.default.object({
    category_id: joi_1.default.number().integer().positive().required(),
    subject: joi_1.default.string().min(5).max(255).required(),
    description: joi_1.default.string().min(10).required(),
    priority: joi_1.default.string().valid('low', 'medium', 'high', 'urgent').default('medium')
});
exports.updateTicketSchema = joi_1.default.object({
    status: joi_1.default.string().valid('open', 'in_progress', 'pending_user', 'pending_third_party', 'resolved', 'closed', 'overdue_first_response', 'overdue_resolution').optional(),
    priority: joi_1.default.string().valid('low', 'medium', 'high', 'urgent').optional(),
    attendantId: joi_1.default.number().integer().positive().optional()
}).min(1).unknown(false).messages({
    'object.min': 'Pelo menos um campo deve ser fornecido para atualização',
    'object.unknown': 'Campo não permitido: {{#label}}'
});
exports.assignTicketSchema = joi_1.default.object({
    attendantId: joi_1.default.number().integer().positive().required()
});
exports.addMessageSchema = joi_1.default.object({
    message: joi_1.default.string().min(1).required(),
    attachment: joi_1.default.string().optional()
});
exports.ticketQuerySchema = joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(100).default(20),
    search: joi_1.default.string().max(255),
    status: joi_1.default.string().valid('open', 'in_progress', 'pending_user', 'pending_third_party', 'resolved', 'closed'),
    category_id: joi_1.default.number().integer().positive(),
    priority: joi_1.default.string().valid('low', 'medium', 'high', 'urgent')
});
//# sourceMappingURL=ticket.js.map