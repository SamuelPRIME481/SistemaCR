"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketModel = void 0;
const connection_1 = require("../database/connection");
const types_1 = require("../types");
const CategoryAssignment_1 = require("./CategoryAssignment");
class TicketModel {
    static async create(userId, ticketData) {
        const now = new Date();
        const category = await (0, connection_1.dbGet)('SELECT * FROM ticket_categories WHERE id = ? AND is_active = 1', [ticketData.category_id]);
        if (!category) {
            throw new Error('Categoria não encontrada ou inativa');
        }
        const slaFirstResponse = new Date(now.getTime() + (category.sla_first_response_hours * 60 * 60 * 1000));
        const slaResolution = new Date(now.getTime() + (category.sla_resolution_hours * 60 * 60 * 1000));
        const assignments = await CategoryAssignment_1.CategoryAssignmentModel.findByCategory(ticketData.category_id);
        let assignedAttendantId = null;
        if (assignments.length > 0) {
            if (assignments.length === 1) {
                assignedAttendantId = assignments[0].attendant_id;
            }
        }
        await (0, connection_1.dbRun)(`INSERT INTO tickets (user_id, category_id, subject, description, status, priority, sla_first_response, sla_resolution, attendant_id) 
       VALUES (?, ?, ?, ?, 'open', ?, ?, ?, ?)`, [userId, ticketData.category_id, ticketData.subject, ticketData.description, ticketData.priority || 'medium', slaFirstResponse, slaResolution, assignedAttendantId]);
        const lastTicket = await (0, connection_1.dbGet)(`SELECT t.*, u.name as user_name, u.email as user_email, u.role as user_role
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       WHERE t.user_id = ? AND t.subject = ? AND t.description = ?
       ORDER BY t.id DESC
       LIMIT 1`, [userId, ticketData.subject, ticketData.description]);
        if (!lastTicket) {
            throw new Error('Erro ao buscar chamado criado');
        }
        await (0, connection_1.dbRun)('INSERT INTO ticket_history (ticket_id, author_id, message) VALUES (?, ?, ?)', [lastTicket.id, userId, 'Chamado criado']);
        const ticket = {
            id: lastTicket.id,
            user_id: lastTicket.user_id,
            attendant_id: lastTicket.attendant_id,
            category_id: lastTicket.category_id,
            category: lastTicket.category,
            subject: lastTicket.subject,
            description: lastTicket.description,
            status: lastTicket.status,
            priority: lastTicket.priority,
            sla_first_response: new Date(lastTicket.sla_first_response),
            sla_resolution: new Date(lastTicket.sla_resolution),
            created_at: new Date(lastTicket.created_at),
            updated_at: new Date(lastTicket.updated_at),
            closed_at: lastTicket.closed_at ? new Date(lastTicket.closed_at) : undefined,
            reopened_at: lastTicket.reopened_at ? new Date(lastTicket.reopened_at) : undefined,
            user: lastTicket.user_name ? {
                id: lastTicket.user_id,
                name: lastTicket.user_name,
                email: lastTicket.user_email,
                password: '',
                role: lastTicket.user_role,
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        };
        return ticket;
    }
    static async findById(id) {
        const ticket = await (0, connection_1.dbGet)(`SELECT t.*, 
              u.name as user_name, u.email as user_email,
              a.name as attendant_name, a.email as attendant_email,
              c.name as category_name, c.description as category_description,
              c.sla_first_response_hours, c.sla_resolution_hours
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN users a ON t.attendant_id = a.id
       LEFT JOIN ticket_categories c ON t.category_id = c.id
       WHERE t.id = ?`, [id]);
        if (!ticket)
            return null;
        return {
            id: ticket.id,
            user_id: ticket.user_id,
            attendant_id: ticket.attendant_id,
            category_id: ticket.category_id,
            subject: ticket.subject,
            description: ticket.description,
            status: ticket.status,
            priority: ticket.priority,
            sla_first_response: new Date(ticket.sla_first_response).toISOString(),
            sla_resolution: new Date(ticket.sla_resolution).toISOString(),
            created_at: new Date(ticket.created_at).toISOString(),
            updated_at: new Date(ticket.updated_at).toISOString(),
            closed_at: ticket.closed_at ? new Date(ticket.closed_at).toISOString() : undefined,
            reopened_at: ticket.reopened_at ? new Date(ticket.reopened_at).toISOString() : undefined,
            user: ticket.user_name ? {
                id: ticket.user_id,
                name: ticket.user_name,
                email: ticket.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            attendant: ticket.attendant_name ? {
                id: ticket.attendant_id,
                name: ticket.attendant_name,
                email: ticket.attendant_email,
                password: '',
                role: 'attendant',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            category: ticket.category_name ? {
                id: ticket.category_id,
                name: ticket.category_name,
                description: ticket.category_description,
                sla_first_response_hours: ticket.sla_first_response_hours,
                sla_resolution_hours: ticket.sla_resolution_hours,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        };
    }
    static async findByUser(userId, params) {
        const offset = (params.page - 1) * params.limit;
        let whereClause = 'WHERE t.user_id = ?';
        const queryParams = [userId];
        if (params.status) {
            whereClause += ' AND t.status = ?';
            queryParams.push(params.status);
        }
        if (params.category_id) {
            whereClause += ' AND t.category_id = ?';
            queryParams.push(params.category_id);
        }
        if (params.priority) {
            whereClause += ' AND t.priority = ?';
            queryParams.push(params.priority);
        }
        if (params.search) {
            whereClause += ' AND (t.subject LIKE ? OR t.description LIKE ?)';
            queryParams.push(`%${params.search}%`, `%${params.search}%`);
        }
        const tickets = await (0, connection_1.dbAll)(`SELECT t.*, 
              u.name as user_name, u.email as user_email,
              a.name as attendant_name, a.email as attendant_email,
              c.name as category_name, c.description as category_description,
              c.sla_first_response_hours, c.sla_resolution_hours
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN users a ON t.attendant_id = a.id
       LEFT JOIN ticket_categories c ON t.category_id = c.id
       ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT ? OFFSET ?`, [...queryParams, params.limit, offset]);
        const totalResult = await (0, connection_1.dbGet)(`SELECT COUNT(*) as count FROM tickets t ${whereClause}`, queryParams);
        const formattedTickets = tickets.map(ticket => ({
            id: ticket.id,
            user_id: ticket.user_id,
            attendant_id: ticket.attendant_id,
            category_id: ticket.category_id,
            subject: ticket.subject,
            description: ticket.description,
            status: ticket.status,
            priority: ticket.priority,
            sla_first_response: new Date(ticket.sla_first_response),
            sla_resolution: new Date(ticket.sla_resolution),
            created_at: new Date(ticket.created_at),
            updated_at: new Date(ticket.updated_at),
            closed_at: ticket.closed_at ? new Date(ticket.closed_at) : undefined,
            reopened_at: ticket.reopened_at ? new Date(ticket.reopened_at) : undefined,
            user: ticket.user_name ? {
                id: ticket.user_id,
                name: ticket.user_name,
                email: ticket.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            attendant: ticket.attendant_name ? {
                id: ticket.attendant_id,
                name: ticket.attendant_name,
                email: ticket.attendant_email,
                password: '',
                role: 'attendant',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            category: ticket.category_name ? {
                id: ticket.category_id,
                name: ticket.category_name,
                description: ticket.category_description,
                sla_first_response_hours: ticket.sla_first_response_hours,
                sla_resolution_hours: ticket.sla_resolution_hours,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        }));
        return {
            data: formattedTickets,
            total: totalResult.count,
            page: params.page,
            limit: params.limit,
            total_pages: Math.ceil(totalResult.count / params.limit)
        };
    }
    static async findByAttendant(attendantId, params) {
        const offset = (params.page - 1) * params.limit;
        const assignedCategories = await CategoryAssignment_1.CategoryAssignmentModel.findByAttendant(attendantId);
        const assignedCategoryIds = assignedCategories.map(cat => cat.category_id);
        let whereClause = 'WHERE (t.attendant_id = ? OR (t.attendant_id IS NULL AND (';
        if (assignedCategoryIds.length > 0) {
            whereClause += `t.category_id IN (${assignedCategoryIds.map(() => '?').join(',')}) OR `;
        }
        whereClause += 't.category_id IN (SELECT id FROM ticket_categories WHERE name = "Outros" OR id NOT IN (SELECT DISTINCT category_id FROM category_assignments WHERE is_active = 1))';
        whereClause += ')))';
        const queryParams = [attendantId, ...assignedCategoryIds];
        if (params.status) {
            whereClause += ' AND t.status = ?';
            queryParams.push(params.status);
        }
        if (params.category_id) {
            whereClause += ' AND t.category_id = ?';
            queryParams.push(params.category_id);
        }
        if (params.priority) {
            whereClause += ' AND t.priority = ?';
            queryParams.push(params.priority);
        }
        if (params.search) {
            whereClause += ' AND (t.subject LIKE ? OR t.description LIKE ?)';
            queryParams.push(`%${params.search}%`, `%${params.search}%`);
        }
        const tickets = await (0, connection_1.dbAll)(`SELECT t.*, 
              u.name as user_name, u.email as user_email,
              a.name as attendant_name, a.email as attendant_email,
              c.name as category_name, c.description as category_description,
              c.sla_first_response_hours, c.sla_resolution_hours
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN users a ON t.attendant_id = a.id
       LEFT JOIN ticket_categories c ON t.category_id = c.id
       ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT ? OFFSET ?`, [...queryParams, params.limit, offset]);
        const totalResult = await (0, connection_1.dbGet)(`SELECT COUNT(*) as count FROM tickets t ${whereClause}`, queryParams);
        const formattedTickets = tickets.map(ticket => ({
            id: ticket.id,
            user_id: ticket.user_id,
            attendant_id: ticket.attendant_id,
            category_id: ticket.category_id,
            subject: ticket.subject,
            description: ticket.description,
            status: ticket.status,
            priority: ticket.priority,
            sla_first_response: new Date(ticket.sla_first_response),
            sla_resolution: new Date(ticket.sla_resolution),
            created_at: new Date(ticket.created_at),
            updated_at: new Date(ticket.updated_at),
            closed_at: ticket.closed_at ? new Date(ticket.closed_at) : undefined,
            reopened_at: ticket.reopened_at ? new Date(ticket.reopened_at) : undefined,
            user: ticket.user_name ? {
                id: ticket.user_id,
                name: ticket.user_name,
                email: ticket.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            attendant: ticket.attendant_name ? {
                id: ticket.attendant_id,
                name: ticket.attendant_name,
                email: ticket.attendant_email,
                password: '',
                role: 'attendant',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            category: ticket.category_name ? {
                id: ticket.category_id,
                name: ticket.category_name,
                description: ticket.category_description,
                sla_first_response_hours: ticket.sla_first_response_hours,
                sla_resolution_hours: ticket.sla_resolution_hours,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        }));
        return {
            data: formattedTickets,
            total: totalResult.count,
            page: params.page,
            limit: params.limit,
            total_pages: Math.ceil(totalResult.count / params.limit)
        };
    }
    static async findAll(params) {
        const offset = (params.page - 1) * params.limit;
        let whereClause = 'WHERE 1=1';
        const queryParams = [];
        if (params.status) {
            whereClause += ' AND t.status = ?';
            queryParams.push(params.status);
        }
        if (params.category_id) {
            whereClause += ' AND t.category_id = ?';
            queryParams.push(params.category_id);
        }
        if (params.priority) {
            whereClause += ' AND t.priority = ?';
            queryParams.push(params.priority);
        }
        if (params.search) {
            whereClause += ' AND (t.subject LIKE ? OR t.description LIKE ?)';
            queryParams.push(`%${params.search}%`, `%${params.search}%`);
        }
        const tickets = await (0, connection_1.dbAll)(`SELECT t.*, 
              u.name as user_name, u.email as user_email,
              a.name as attendant_name, a.email as attendant_email,
              c.name as category_name, c.description as category_description,
              c.sla_first_response_hours, c.sla_resolution_hours
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN users a ON t.attendant_id = a.id
       LEFT JOIN ticket_categories c ON t.category_id = c.id
       ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT ? OFFSET ?`, [...queryParams, params.limit, offset]);
        const totalResult = await (0, connection_1.dbGet)(`SELECT COUNT(*) as count FROM tickets t ${whereClause}`, queryParams);
        const formattedTickets = tickets.map(ticket => ({
            id: ticket.id,
            user_id: ticket.user_id,
            attendant_id: ticket.attendant_id,
            category_id: ticket.category_id,
            subject: ticket.subject,
            description: ticket.description,
            status: ticket.status,
            priority: ticket.priority,
            sla_first_response: new Date(ticket.sla_first_response),
            sla_resolution: new Date(ticket.sla_resolution),
            created_at: new Date(ticket.created_at),
            updated_at: new Date(ticket.updated_at),
            closed_at: ticket.closed_at ? new Date(ticket.closed_at) : undefined,
            reopened_at: ticket.reopened_at ? new Date(ticket.reopened_at) : undefined,
            user: ticket.user_name ? {
                id: ticket.user_id,
                name: ticket.user_name,
                email: ticket.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            attendant: ticket.attendant_name ? {
                id: ticket.attendant_id,
                name: ticket.attendant_name,
                email: ticket.attendant_email,
                password: '',
                role: 'attendant',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            category: ticket.category_name ? {
                id: ticket.category_id,
                name: ticket.category_name,
                description: ticket.category_description,
                sla_first_response_hours: ticket.sla_first_response_hours,
                sla_resolution_hours: ticket.sla_resolution_hours,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        }));
        return {
            data: formattedTickets,
            total: totalResult.count,
            page: params.page,
            limit: params.limit,
            total_pages: Math.ceil(totalResult.count / params.limit)
        };
    }
    static async assignToAttendant(id, attendantId) {
        await (0, connection_1.dbRun)('UPDATE tickets SET attendant_id = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [attendantId, 'in_progress', id]);
        return this.findById(id);
    }
    static async close(id) {
        await (0, connection_1.dbRun)('UPDATE tickets SET status = ?, closed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?', ['closed', id]);
        return this.findById(id);
    }
    static async reopen(id) {
        await (0, connection_1.dbRun)('UPDATE tickets SET status = ?, reopened_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?', ['open', id]);
        return this.findById(id);
    }
    static async getOpenTickets() {
        const tickets = await (0, connection_1.dbAll)(`SELECT t.*, 
              u.name as user_name, u.email as user_email,
              a.name as attendant_name, a.email as attendant_email,
              c.name as category_name, c.description as category_description,
              c.sla_first_response_hours, c.sla_resolution_hours
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN users a ON t.attendant_id = a.id
       LEFT JOIN ticket_categories c ON t.category_id = c.id
       WHERE t.status = 'open'
       ORDER BY t.created_at ASC`);
        return tickets.map(ticket => ({
            id: ticket.id,
            user_id: ticket.user_id,
            attendant_id: ticket.attendant_id,
            category_id: ticket.category_id,
            subject: ticket.subject,
            description: ticket.description,
            status: ticket.status,
            priority: ticket.priority,
            sla_first_response: new Date(ticket.sla_first_response),
            sla_resolution: new Date(ticket.sla_resolution),
            created_at: new Date(ticket.created_at),
            updated_at: new Date(ticket.updated_at),
            closed_at: ticket.closed_at ? new Date(ticket.closed_at) : undefined,
            reopened_at: ticket.reopened_at ? new Date(ticket.reopened_at) : undefined,
            user: ticket.user_name ? {
                id: ticket.user_id,
                name: ticket.user_name,
                email: ticket.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            attendant: ticket.attendant_name ? {
                id: ticket.attendant_id,
                name: ticket.attendant_name,
                email: ticket.attendant_email,
                password: '',
                role: 'attendant',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            category: ticket.category_name ? {
                id: ticket.category_id,
                name: ticket.category_name,
                description: ticket.category_description,
                sla_first_response_hours: ticket.sla_first_response_hours,
                sla_resolution_hours: ticket.sla_resolution_hours,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        }));
    }
    static async getSlaViolations() {
        const now = new Date();
        const tickets = await (0, connection_1.dbAll)(`SELECT t.*, 
              u.name as user_name, u.email as user_email,
              a.name as attendant_name, a.email as attendant_email,
              c.name as category_name, c.description as category_description,
              c.sla_first_response_hours, c.sla_resolution_hours
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       LEFT JOIN users a ON t.attendant_id = a.id
       LEFT JOIN ticket_categories c ON t.category_id = c.id
       WHERE (t.status = 'open' AND t.sla_first_response < ?) 
          OR (t.status IN ('in_progress', 'pending_user', 'pending_third_party') AND t.sla_resolution < ?)
       ORDER BY t.created_at ASC`, [now, now]);
        return tickets.map(ticket => ({
            id: ticket.id,
            user_id: ticket.user_id,
            attendant_id: ticket.attendant_id,
            category_id: ticket.category_id,
            subject: ticket.subject,
            description: ticket.description,
            status: ticket.status,
            priority: ticket.priority,
            sla_first_response: new Date(ticket.sla_first_response),
            sla_resolution: new Date(ticket.sla_resolution),
            created_at: new Date(ticket.created_at),
            updated_at: new Date(ticket.updated_at),
            closed_at: ticket.closed_at ? new Date(ticket.closed_at) : undefined,
            reopened_at: ticket.reopened_at ? new Date(ticket.reopened_at) : undefined,
            user: ticket.user_name ? {
                id: ticket.user_id,
                name: ticket.user_name,
                email: ticket.user_email,
                password: '',
                role: 'user',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            attendant: ticket.attendant_name ? {
                id: ticket.attendant_id,
                name: ticket.attendant_name,
                email: ticket.attendant_email,
                password: '',
                role: 'attendant',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined,
            category: ticket.category_name ? {
                id: ticket.category_id,
                name: ticket.category_name,
                description: ticket.category_description,
                sla_first_response_hours: ticket.sla_first_response_hours,
                sla_resolution_hours: ticket.sla_resolution_hours,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } : undefined
        }));
    }
    static async countByStatus() {
        const result = await (0, connection_1.dbAll)('SELECT status, COUNT(*) as count FROM tickets GROUP BY status');
        const counts = {
            [types_1.TicketStatus.OPEN]: 0,
            [types_1.TicketStatus.IN_PROGRESS]: 0,
            [types_1.TicketStatus.PENDING_USER]: 0,
            [types_1.TicketStatus.PENDING_THIRD_PARTY]: 0,
            [types_1.TicketStatus.RESOLVED]: 0,
            [types_1.TicketStatus.CLOSED]: 0,
            [types_1.TicketStatus.OVERDUE_FIRST_RESPONSE]: 0,
            [types_1.TicketStatus.OVERDUE_RESOLUTION]: 0
        };
        result.forEach(row => {
            counts[row.status] = row.count;
        });
        return counts;
    }
    static async countByCategory() {
        const result = await (0, connection_1.dbAll)(`SELECT t.category_id, c.name as category_name, COUNT(*) as count 
       FROM tickets t
       LEFT JOIN ticket_categories c ON t.category_id = c.id
       GROUP BY t.category_id, c.name`);
        return result;
    }
    static async countByPriority() {
        const result = await (0, connection_1.dbAll)('SELECT priority, COUNT(*) as count FROM tickets GROUP BY priority');
        const counts = {};
        result.forEach(row => {
            counts[row.priority] = row.count;
        });
        return counts;
    }
    static async getAverageResolutionTime() {
        const result = await (0, connection_1.dbGet)(`SELECT AVG(julianday(closed_at) - julianday(created_at)) * 24 as avg_hours
       FROM tickets 
       WHERE status = 'closed' AND closed_at IS NOT NULL`);
        return result.avg_hours || 0;
    }
    static async count() {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM tickets');
        return result.count;
    }
    static async delete(id) {
        await (0, connection_1.dbRun)('DELETE FROM ticket_history WHERE ticket_id = ?', [id]);
        await (0, connection_1.dbRun)('DELETE FROM notifications WHERE ticket_id = ?', [id]);
        await (0, connection_1.dbRun)('DELETE FROM tickets WHERE id = ?', [id]);
    }
    static async update(id, data) {
        const fields = [];
        const values = [];
        if (data.status) {
            fields.push('status = ?');
            values.push(data.status);
        }
        if (data.attendantId) {
            fields.push('attendant_id = ?');
            values.push(data.attendantId);
        }
        if (data.priority) {
            fields.push('priority = ?');
            values.push(data.priority);
        }
        if (fields.length === 0) {
            return this.findById(id);
        }
        values.push(id);
        await (0, connection_1.dbRun)(`UPDATE tickets SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, values);
        return this.findById(id);
    }
    static async addHistoryEntry(ticketId, authorId, message) {
        await (0, connection_1.dbRun)('INSERT INTO ticket_history (ticket_id, author_id, message, created_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)', [ticketId, authorId, message]);
    }
    static async claimTicket(ticketId, attendantId) {
        const ticket = await (0, connection_1.dbGet)('SELECT * FROM tickets WHERE id = ? AND attendant_id IS NULL', [ticketId]);
        if (!ticket) {
            throw new Error('Ticket não encontrado ou já atribuído');
        }
        const assignments = await CategoryAssignment_1.CategoryAssignmentModel.findByAttendant(attendantId);
        const assignedCategoryIds = assignments.map(cat => cat.category_id);
        const isOthersCategory = await (0, connection_1.dbGet)('SELECT id FROM ticket_categories WHERE id = ? AND (name = "Outros" OR id NOT IN (SELECT DISTINCT category_id FROM category_assignments WHERE is_active = 1))', [ticket.category_id]);
        const canClaim = assignedCategoryIds.includes(ticket.category_id) || isOthersCategory;
        if (!canClaim) {
            throw new Error('Você não tem permissão para assumir tickets desta categoria');
        }
        await (0, connection_1.dbRun)('UPDATE tickets SET attendant_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [attendantId, ticketId]);
        await this.addHistoryEntry(ticketId, attendantId, 'Ticket assumido pelo técnico');
        const updatedTicket = await this.findById(ticketId);
        if (!updatedTicket) {
            throw new Error('Ticket não encontrado');
        }
        return updatedTicket;
    }
    static async getRecentActivity() {
        const recentTickets = await (0, connection_1.dbAll)(`SELECT 
        t.id as ticket_id,
        t.subject as ticket_subject,
        t.status,
        t.created_at,
        t.updated_at,
        t.closed_at,
        t.reopened_at,
        u.name as user_name
       FROM tickets t
       LEFT JOIN users u ON t.user_id = u.id
       WHERE t.created_at >= datetime('now', '-7 days')
       ORDER BY t.created_at DESC
       LIMIT 10`, []);
        const activities = [];
        recentTickets.forEach((ticket) => {
            activities.push({
                id: ticket.ticket_id * 1000 + 1,
                type: 'ticket_created',
                title: 'Novo chamado criado',
                description: `Chamado #${ticket.ticket_id} - ${ticket.ticket_subject}`,
                timestamp: new Date(ticket.created_at),
                user_name: ticket.user_name,
                ticket_id: ticket.ticket_id,
                ticket_subject: ticket.ticket_subject
            });
            if (ticket.status === 'resolved' && ticket.closed_at) {
                activities.push({
                    id: ticket.ticket_id * 1000 + 2,
                    type: 'ticket_resolved',
                    title: 'Chamado resolvido',
                    description: `Chamado #${ticket.ticket_id} - ${ticket.ticket_subject}`,
                    timestamp: new Date(ticket.closed_at),
                    user_name: ticket.user_name,
                    ticket_id: ticket.ticket_id,
                    ticket_subject: ticket.ticket_subject
                });
            }
            if (ticket.status === 'closed' && ticket.closed_at) {
                activities.push({
                    id: ticket.ticket_id * 1000 + 3,
                    type: 'ticket_closed',
                    title: 'Chamado fechado',
                    description: `Chamado #${ticket.ticket_id} - ${ticket.ticket_subject}`,
                    timestamp: new Date(ticket.closed_at),
                    user_name: ticket.user_name,
                    ticket_id: ticket.ticket_id,
                    ticket_subject: ticket.ticket_subject
                });
            }
            if (ticket.reopened_at) {
                activities.push({
                    id: ticket.ticket_id * 1000 + 4,
                    type: 'ticket_reopened',
                    title: 'Chamado reaberto',
                    description: `Chamado #${ticket.ticket_id} - ${ticket.ticket_subject}`,
                    timestamp: new Date(ticket.reopened_at),
                    user_name: ticket.user_name,
                    ticket_id: ticket.ticket_id,
                    ticket_subject: ticket.ticket_subject
                });
            }
        });
        return activities
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
            .slice(0, 10);
    }
}
exports.TicketModel = TicketModel;
//# sourceMappingURL=Ticket.js.map