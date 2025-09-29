"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttachmentController = void 0;
const Attachment_1 = require("../models/Attachment");
const errorHandler_1 = require("../middleware/errorHandler");
const fs_1 = __importDefault(require("fs"));
class AttachmentController {
}
exports.AttachmentController = AttachmentController;
_a = AttachmentController;
AttachmentController.upload = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { ticketId, messageId } = req.body;
    const userId = req.user?.id;
    if (!userId) {
        res.status(401).json({ error: 'Usuário não autenticado' });
        return;
    }
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        res.status(400).json({ error: 'Nenhum arquivo enviado' });
        return;
    }
    const attachments = [];
    for (const file of req.files) {
        const attachmentData = {
            ticket_id: parseInt(ticketId),
            message_id: messageId ? parseInt(messageId) : undefined,
            user_id: userId,
            original_name: file.originalname,
            file_name: file.filename,
            file_path: file.path,
            file_size: file.size,
            mime_type: file.mimetype
        };
        const attachment = await Attachment_1.AttachmentModel.create(attachmentData);
        attachments.push(attachment);
    }
    res.json({
        message: 'Arquivos anexados com sucesso',
        data: { attachments }
    });
});
AttachmentController.getByTicket = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { ticketId } = req.params;
    const ticketIdNum = parseInt(ticketId);
    if (isNaN(ticketIdNum)) {
        res.status(400).json({ error: 'ID do ticket inválido' });
        return;
    }
    const attachments = await Attachment_1.AttachmentModel.findByTicketId(ticketIdNum);
    res.json({
        message: 'Anexos obtidos com sucesso',
        data: { attachments }
    });
});
AttachmentController.getByMessage = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { messageId } = req.params;
    const messageIdNum = parseInt(messageId);
    if (isNaN(messageIdNum)) {
        res.status(400).json({ error: 'ID da mensagem inválido' });
        return;
    }
    const attachments = await Attachment_1.AttachmentModel.findByMessageId(messageIdNum);
    res.json({
        message: 'Anexos obtidos com sucesso',
        data: { attachments }
    });
});
AttachmentController.download = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { attachmentId } = req.params;
    const attachmentIdNum = parseInt(attachmentId);
    if (isNaN(attachmentIdNum)) {
        res.status(400).json({ error: 'ID do anexo inválido' });
        return;
    }
    const attachment = await Attachment_1.AttachmentModel.findById(attachmentIdNum);
    if (!attachment) {
        res.status(404).json({ error: 'Anexo não encontrado' });
        return;
    }
    const filePath = attachment.file_path;
    if (!fs_1.default.existsSync(filePath)) {
        res.status(404).json({ error: 'Arquivo não encontrado no servidor' });
        return;
    }
    res.setHeader('Content-Disposition', `attachment; filename="${attachment.original_name}"`);
    res.setHeader('Content-Type', attachment.mime_type);
    res.setHeader('Content-Length', attachment.file_size);
    const fileStream = fs_1.default.createReadStream(filePath);
    fileStream.pipe(res);
});
AttachmentController.delete = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { attachmentId } = req.params;
    const attachmentIdNum = parseInt(attachmentId);
    if (isNaN(attachmentIdNum)) {
        res.status(400).json({ error: 'ID do anexo inválido' });
        return;
    }
    const attachment = await Attachment_1.AttachmentModel.findById(attachmentIdNum);
    if (!attachment) {
        res.status(404).json({ error: 'Anexo não encontrado' });
        return;
    }
    const userId = req.user?.id;
    const userRole = req.user?.role;
    if (attachment.user_id !== userId && userRole !== 'admin') {
        res.status(403).json({ error: 'Acesso negado' });
        return;
    }
    const filePath = attachment.file_path;
    if (fs_1.default.existsSync(filePath)) {
        fs_1.default.unlinkSync(filePath);
    }
    await Attachment_1.AttachmentModel.delete(attachmentIdNum);
    res.json({
        message: 'Anexo excluído com sucesso',
        data: { success: true }
    });
});
AttachmentController.getStats = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { ticketId } = req.params;
    const ticketIdNum = parseInt(ticketId);
    if (isNaN(ticketIdNum)) {
        res.status(400).json({ error: 'ID do ticket inválido' });
        return;
    }
    const [count, totalSize] = await Promise.all([
        Attachment_1.AttachmentModel.countByTicketId(ticketIdNum),
        Attachment_1.AttachmentModel.getTotalSizeByTicketId(ticketIdNum)
    ]);
    res.json({
        message: 'Estatísticas de anexos obtidas com sucesso',
        data: {
            count,
            total_size: totalSize,
            total_size_mb: Math.round((totalSize / (1024 * 1024)) * 100) / 100
        }
    });
});
//# sourceMappingURL=AttachmentController.js.map