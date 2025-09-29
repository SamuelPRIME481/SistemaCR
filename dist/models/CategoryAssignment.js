"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryAssignmentModel = void 0;
const connection_1 = require("../database/connection");
class CategoryAssignmentModel {
    static async create(categoryId, attendantId) {
        const result = await (0, connection_1.dbRun)('INSERT INTO category_assignments (category_id, attendant_id) VALUES (?, ?)', [categoryId, attendantId]);
        const assignment = await this.findById(result.lastID);
        if (!assignment) {
            throw new Error('Erro ao criar atribuição');
        }
        return assignment;
    }
    static async findById(id) {
        const assignment = await (0, connection_1.dbGet)(`SELECT ca.*, 
              c.name as category_name,
              u.name as attendant_name
       FROM category_assignments ca
       LEFT JOIN ticket_categories c ON ca.category_id = c.id
       LEFT JOIN users u ON ca.attendant_id = u.id
       WHERE ca.id = ?`, [id]);
        if (!assignment)
            return null;
        return {
            id: assignment.id,
            category_id: assignment.category_id,
            attendant_id: assignment.attendant_id,
            is_active: Boolean(assignment.is_active),
            created_at: new Date(assignment.created_at),
            updated_at: new Date(assignment.updated_at),
            category_name: assignment.category_name,
            attendant_name: assignment.attendant_name
        };
    }
    static async findAll() {
        const assignments = await (0, connection_1.dbAll)(`SELECT ca.*, 
              c.name as category_name,
              u.name as attendant_name
       FROM category_assignments ca
       LEFT JOIN ticket_categories c ON ca.category_id = c.id
       LEFT JOIN users u ON ca.attendant_id = u.id
       WHERE ca.is_active = 1
       ORDER BY c.name, u.name`, []);
        return assignments.map(assignment => ({
            id: assignment.id,
            category_id: assignment.category_id,
            attendant_id: assignment.attendant_id,
            is_active: Boolean(assignment.is_active),
            created_at: new Date(assignment.created_at),
            updated_at: new Date(assignment.updated_at),
            category_name: assignment.category_name,
            attendant_name: assignment.attendant_name
        }));
    }
    static async findByCategory(categoryId) {
        const assignments = await (0, connection_1.dbAll)(`SELECT ca.*, 
              c.name as category_name,
              u.name as attendant_name
       FROM category_assignments ca
       LEFT JOIN ticket_categories c ON ca.category_id = c.id
       LEFT JOIN users u ON ca.attendant_id = u.id
       WHERE ca.category_id = ? AND ca.is_active = 1
       ORDER BY u.name`, [categoryId]);
        return assignments.map(assignment => ({
            id: assignment.id,
            category_id: assignment.category_id,
            attendant_id: assignment.attendant_id,
            is_active: Boolean(assignment.is_active),
            created_at: new Date(assignment.created_at),
            updated_at: new Date(assignment.updated_at),
            category_name: assignment.category_name,
            attendant_name: assignment.attendant_name
        }));
    }
    static async findByAttendant(attendantId) {
        const assignments = await (0, connection_1.dbAll)(`SELECT ca.*, 
              c.name as category_name,
              u.name as attendant_name
       FROM category_assignments ca
       LEFT JOIN ticket_categories c ON ca.category_id = c.id
       LEFT JOIN users u ON ca.attendant_id = u.id
       WHERE ca.attendant_id = ? AND ca.is_active = 1
       ORDER BY c.name`, [attendantId]);
        return assignments.map(assignment => ({
            id: assignment.id,
            category_id: assignment.category_id,
            attendant_id: assignment.attendant_id,
            is_active: Boolean(assignment.is_active),
            created_at: new Date(assignment.created_at),
            updated_at: new Date(assignment.updated_at),
            category_name: assignment.category_name,
            attendant_name: assignment.attendant_name
        }));
    }
    static async delete(id) {
        await (0, connection_1.dbRun)('UPDATE category_assignments SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
    }
    static async deleteByCategoryAndAttendant(categoryId, attendantId) {
        await (0, connection_1.dbRun)('UPDATE category_assignments SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE category_id = ? AND attendant_id = ?', [categoryId, attendantId]);
    }
    static async exists(categoryId, attendantId) {
        const result = await (0, connection_1.dbGet)('SELECT id FROM category_assignments WHERE category_id = ? AND attendant_id = ? AND is_active = 1', [categoryId, attendantId]);
        return !!result;
    }
    static async getAvailableAttendantsForCategory(categoryId) {
        const attendants = await (0, connection_1.dbAll)(`SELECT u.id, u.name, u.email
       FROM users u
       WHERE u.role = 'attendant' 
       AND u.is_active = 1
       AND u.id NOT IN (
         SELECT attendant_id 
         FROM category_assignments 
         WHERE category_id = ? AND is_active = 1
       )
       ORDER BY u.name`, [categoryId]);
        return attendants.map(attendant => ({
            id: attendant.id,
            name: attendant.name,
            email: attendant.email
        }));
    }
    static async getAssignedAttendantsForCategory(categoryId) {
        const attendants = await (0, connection_1.dbAll)(`SELECT u.id, u.name, u.email
       FROM users u
       INNER JOIN category_assignments ca ON u.id = ca.attendant_id
       WHERE ca.category_id = ? AND ca.is_active = 1 AND u.is_active = 1
       ORDER BY u.name`, [categoryId]);
        return attendants.map(attendant => ({
            id: attendant.id,
            name: attendant.name,
            email: attendant.email
        }));
    }
}
exports.CategoryAssignmentModel = CategoryAssignmentModel;
//# sourceMappingURL=CategoryAssignment.js.map