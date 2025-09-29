"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryModel = void 0;
const connection_1 = require("../database/connection");
class CategoryModel {
    static async create(categoryData) {
        await (0, connection_1.dbRun)(`INSERT INTO ticket_categories (name, description, sla_first_response_hours, sla_resolution_hours, is_active) 
       VALUES (?, ?, ?, ?, ?)`, [
            categoryData.name,
            categoryData.description,
            categoryData.sla_first_response_hours,
            categoryData.sla_resolution_hours,
            categoryData.is_active ?? true
        ]);
        const lastCategory = await (0, connection_1.dbGet)(`SELECT * FROM ticket_categories 
       WHERE name = ? AND description = ?
       ORDER BY id DESC
       LIMIT 1`, [categoryData.name, categoryData.description]);
        if (!lastCategory) {
            throw new Error('Erro ao buscar categoria criada');
        }
        return {
            id: lastCategory.id,
            name: lastCategory.name,
            description: lastCategory.description,
            sla_first_response_hours: lastCategory.sla_first_response_hours,
            sla_resolution_hours: lastCategory.sla_resolution_hours,
            is_active: lastCategory.is_active,
            created_at: new Date(lastCategory.created_at),
            updated_at: new Date(lastCategory.updated_at)
        };
    }
    static async findById(id) {
        const category = await (0, connection_1.dbGet)('SELECT * FROM ticket_categories WHERE id = ?', [id]);
        if (!category)
            return null;
        return {
            id: category.id,
            name: category.name,
            description: category.description,
            sla_first_response_hours: category.sla_first_response_hours,
            sla_resolution_hours: category.sla_resolution_hours,
            is_active: category.is_active,
            created_at: new Date(category.created_at),
            updated_at: new Date(category.updated_at)
        };
    }
    static async findAll(params) {
        const offset = (params.page - 1) * params.limit;
        let whereClause = 'WHERE 1=1';
        const queryParams = [];
        if (params.search) {
            whereClause += ' AND (name LIKE ? OR description LIKE ?)';
            queryParams.push(`%${params.search}%`, `%${params.search}%`);
        }
        const categories = await (0, connection_1.dbAll)(`SELECT * FROM ticket_categories 
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`, [...queryParams, params.limit, offset]);
        const totalResult = await (0, connection_1.dbGet)(`SELECT COUNT(*) as count FROM ticket_categories ${whereClause}`, queryParams);
        const formattedCategories = categories.map(category => ({
            id: category.id,
            name: category.name,
            description: category.description,
            sla_first_response_hours: category.sla_first_response_hours,
            sla_resolution_hours: category.sla_resolution_hours,
            is_active: category.is_active,
            created_at: new Date(category.created_at),
            updated_at: new Date(category.updated_at)
        }));
        return {
            data: formattedCategories,
            total: totalResult.count,
            page: params.page,
            limit: params.limit,
            total_pages: Math.ceil(totalResult.count / params.limit)
        };
    }
    static async findActive() {
        const categories = await (0, connection_1.dbAll)('SELECT * FROM ticket_categories WHERE is_active = 1 ORDER BY name ASC');
        return categories.map(category => ({
            id: category.id,
            name: category.name,
            description: category.description,
            sla_first_response_hours: category.sla_first_response_hours,
            sla_resolution_hours: category.sla_resolution_hours,
            is_active: category.is_active,
            created_at: new Date(category.created_at),
            updated_at: new Date(category.updated_at)
        }));
    }
    static async update(id, categoryData) {
        const fields = [];
        const values = [];
        if (categoryData.name) {
            fields.push('name = ?');
            values.push(categoryData.name);
        }
        if (categoryData.description !== undefined) {
            fields.push('description = ?');
            values.push(categoryData.description);
        }
        if (categoryData.sla_first_response_hours !== undefined) {
            fields.push('sla_first_response_hours = ?');
            values.push(categoryData.sla_first_response_hours);
        }
        if (categoryData.sla_resolution_hours !== undefined) {
            fields.push('sla_resolution_hours = ?');
            values.push(categoryData.sla_resolution_hours);
        }
        if (categoryData.is_active !== undefined) {
            fields.push('is_active = ?');
            values.push(categoryData.is_active);
        }
        if (fields.length === 0) {
            return this.findById(id);
        }
        values.push(id);
        await (0, connection_1.dbRun)(`UPDATE ticket_categories SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, values);
        return this.findById(id);
    }
    static async delete(id) {
        const ticketsCount = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM tickets WHERE category_id = ?', [id]);
        if (ticketsCount.count > 0) {
            throw new Error('Não é possível excluir categoria que possui chamados associados');
        }
        await (0, connection_1.dbRun)('DELETE FROM ticket_categories WHERE id = ?', [id]);
    }
    static async count() {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM ticket_categories');
        return result.count;
    }
    static async countActive() {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM ticket_categories WHERE is_active = 1');
        return result.count;
    }
}
exports.CategoryModel = CategoryModel;
//# sourceMappingURL=Category.js.map