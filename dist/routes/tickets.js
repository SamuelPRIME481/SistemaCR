"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TicketController_1 = require("../controllers/TicketController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const ticket_1 = require("../schemas/ticket");
const types_1 = require("../types");
const joi_1 = __importDefault(require("joi"));
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const paramsSchema = joi_1.default.object({
    id: joi_1.default.number().integer().positive().required()
});
router.post('/', (0, validation_1.validate)(ticket_1.createTicketSchema), TicketController_1.TicketController.create);
router.get('/', (0, validation_1.validateQuery)(ticket_1.ticketQuerySchema), TicketController_1.TicketController.findAll);
router.get('/:id', (0, validation_1.validateParams)(paramsSchema), TicketController_1.TicketController.findById);
router.post('/:id/messages', (0, validation_1.validateParams)(paramsSchema), (0, validation_1.validate)(ticket_1.addMessageSchema), TicketController_1.TicketController.addMessage);
router.get('/:id/history', (0, validation_1.validateParams)(paramsSchema), TicketController_1.TicketController.getHistory);
router.post('/:id/reopen', (0, validation_1.validateParams)(paramsSchema), TicketController_1.TicketController.reopen);
router.use((0, auth_1.authorize)(types_1.UserRole.ATTENDANT, types_1.UserRole.ADMIN));
router.put('/:id', (0, validation_1.validateParams)(paramsSchema), (0, validation_1.validate)(ticket_1.updateTicketSchema), TicketController_1.TicketController.update);
router.post('/:id/assign', (0, validation_1.validateParams)(paramsSchema), (0, validation_1.validate)(ticket_1.assignTicketSchema), TicketController_1.TicketController.assign);
router.post('/:id/claim', (0, validation_1.validateParams)(paramsSchema), TicketController_1.TicketController.claimTicket);
router.post('/:id/close', (0, validation_1.validateParams)(paramsSchema), TicketController_1.TicketController.close);
router.get('/open/list', TicketController_1.TicketController.getOpenTickets);
router.use((0, auth_1.authorize)(types_1.UserRole.ADMIN));
router.delete('/:id', (0, validation_1.validateParams)(paramsSchema), TicketController_1.TicketController.delete);
router.get('/sla/violations', TicketController_1.TicketController.getSlaViolations);
exports.default = router;
//# sourceMappingURL=tickets.js.map