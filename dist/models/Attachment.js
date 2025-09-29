"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttachmentModel = void 0;
const connection_1 = require("../database/connection");
class AttachmentModel {
    static async create(attachmentData) {
        const { ticket_id, message_id, user_id, original_name, file_name, file_path, file_size, mime_type } = attachmentData;
        const result = await (0, connection_1.dbRun)(`INSERT INTO attachments (ticket_id, message_id, user_id, original_name, file_name, file_path, file_size, mime_type) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [ticket_id, message_id, user_id, original_name, file_name, file_path, file_size, mime_type]);
        const id = result.lastID;
        if (!id)
            throw new Error('Failed to create attachment');
        return (await this.findById(id));
    }
    static async findById(id) {
        const attachment = await (0, connection_1.dbGet)(`SELECT a.*, u.name as user_name, u.email as user_email
       FROM attachments a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.id = ?`, [id]);
        return attachment || null;
    }
    static async findByTicketId(ticketId) {
        const attachments = await (0, connection_1.dbAll)(`SELECT a.*, u.name as user_name, u.email as user_email
       FROM attachments a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.ticket_id = ?
       ORDER BY a.created_at ASC`, [ticketId]);
        return attachments.map(this.formatAttachment);
    }
    static async findByMessageId(messageId) {
        const attachments = await (0, connection_1.dbAll)(`SELECT a.*, u.name as user_name, u.email as user_email
       FROM attachments a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.message_id = ?
       ORDER BY a.created_at ASC`, [messageId]);
        return attachments.map(this.formatAttachment);
    }
    static async delete(id) {
        await (0, connection_1.dbRun)('DELETE FROM attachments WHERE id = ?', [id]);
    }
    static async deleteByTicketId(ticketId) {
        await (0, connection_1.dbRun)('DELETE FROM attachments WHERE ticket_id = ?', [ticketId]);
    }
    static async deleteByMessageId(messageId) {
        await (0, connection_1.dbRun)('DELETE FROM attachments WHERE message_id = ?', [messageId]);
    }
    static async countByTicketId(ticketId) {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM attachments WHERE ticket_id = ?', [ticketId]);
        return result.count;
    }
    static async getTotalSizeByTicketId(ticketId) {
        const result = await (0, connection_1.dbGet)('SELECT SUM(file_size) as total_size FROM attachments WHERE ticket_id = ?', [ticketId]);
        return result.total_size || 0;
    }
    static formatAttachment(attachment) {
        return {
            id: attachment.id,
            ticket_id: attachment.ticket_id,
            message_id: attachment.message_id,
            user_id: attachment.user_id,
            user_name: attachment.user_name,
            user_email: attachment.user_email,
            original_name: attachment.original_name,
            file_name: attachment.file_name,
            file_path: attachment.file_path,
            file_size: attachment.file_size,
            mime_type: attachment.mime_type,
            created_at: new Date(attachment.created_at)
        };
    }
}
exports.AttachmentModel = AttachmentModel;
//# sourceMappingURL=Attachment.js.map