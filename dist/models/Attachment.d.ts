import { Attachment, CreateAttachmentRequest } from '../types';
export declare class AttachmentModel {
    static create(attachmentData: CreateAttachmentRequest): Promise<Attachment>;
    static findById(id: number): Promise<Attachment | null>;
    static findByTicketId(ticketId: number): Promise<Attachment[]>;
    static findByMessageId(messageId: number): Promise<Attachment[]>;
    static delete(id: number): Promise<void>;
    static deleteByTicketId(ticketId: number): Promise<void>;
    static deleteByMessageId(messageId: number): Promise<void>;
    static countByTicketId(ticketId: number): Promise<number>;
    static getTotalSizeByTicketId(ticketId: number): Promise<number>;
    private static formatAttachment;
}
//# sourceMappingURL=Attachment.d.ts.map