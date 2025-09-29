"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AttachmentController_1 = require("../controllers/AttachmentController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const upload_1 = require("../middleware/upload");
const joi_1 = __importDefault(require("joi"));
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
const paramsSchema = joi_1.default.object({
    attachmentId: joi_1.default.number().integer().positive().required()
});
const ticketParamsSchema = joi_1.default.object({
    ticketId: joi_1.default.number().integer().positive().required()
});
const messageParamsSchema = joi_1.default.object({
    messageId: joi_1.default.number().integer().positive().required()
});
router.post('/upload', upload_1.uploadMultiple, AttachmentController_1.AttachmentController.upload);
router.get('/ticket/:ticketId', (0, validation_1.validateParams)(ticketParamsSchema), AttachmentController_1.AttachmentController.getByTicket);
router.get('/message/:messageId', (0, validation_1.validateParams)(messageParamsSchema), AttachmentController_1.AttachmentController.getByMessage);
router.get('/:attachmentId/download', (0, validation_1.validateParams)(paramsSchema), AttachmentController_1.AttachmentController.download);
router.get('/ticket/:ticketId/stats', (0, validation_1.validateParams)(ticketParamsSchema), AttachmentController_1.AttachmentController.getStats);
router.delete('/:attachmentId', (0, validation_1.validateParams)(paramsSchema), AttachmentController_1.AttachmentController.delete);
exports.default = router;
//# sourceMappingURL=attachments.js.map