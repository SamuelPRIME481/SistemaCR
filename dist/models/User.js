"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
const connection_1 = require("../database/connection");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class UserModel {
    static async create(userData) {
        const hashedPassword = await bcryptjs_1.default.hash(userData.password, 10);
        await (0, connection_1.dbRun)(`INSERT INTO users (name, email, password, role, is_active) 
       VALUES (?, ?, ?, ?, ?)`, [userData.name, userData.email, hashedPassword, userData.role, userData.is_active ?? true]);
        const lastUser = await (0, connection_1.dbGet)(`SELECT * FROM users 
       WHERE name = ? AND email = ? AND role = ?
       ORDER BY id DESC
       LIMIT 1`, [userData.name, userData.email, userData.role]);
        if (!lastUser) {
            throw new Error('Erro ao buscar usuário criado');
        }
        return {
            id: lastUser.id,
            name: lastUser.name,
            email: lastUser.email,
            password: lastUser.password,
            role: lastUser.role,
            is_active: lastUser.is_active,
            created_at: new Date(lastUser.created_at),
            updated_at: new Date(lastUser.updated_at)
        };
    }
    static async findById(id) {
        const user = await (0, connection_1.dbGet)('SELECT * FROM users WHERE id = ?', [id]);
        return user || null;
    }
    static async findByEmail(email) {
        const user = await (0, connection_1.dbGet)('SELECT * FROM users WHERE email = ?', [email]);
        return user || null;
    }
    static async findAll(limit = 50, offset = 0) {
        const users = await (0, connection_1.dbAll)('SELECT * FROM users WHERE is_active = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]);
        return users.map(user => ({
            ...user,
            created_at: new Date(user.created_at),
            updated_at: new Date(user.updated_at)
        }));
    }
    static async findByRole(role, limit = 50, offset = 0) {
        const users = await (0, connection_1.dbAll)('SELECT * FROM users WHERE role = ? AND is_active = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?', [role, limit, offset]);
        return users.map(user => ({
            ...user,
            created_at: new Date(user.created_at),
            updated_at: new Date(user.updated_at)
        }));
    }
    static async update(id, userData) {
        const fields = [];
        const values = [];
        if (userData.name) {
            fields.push('name = ?');
            values.push(userData.name);
        }
        if (userData.email) {
            fields.push('email = ?');
            values.push(userData.email);
        }
        if (userData.role) {
            fields.push('role = ?');
            values.push(userData.role);
        }
        if (userData.is_active !== undefined) {
            fields.push('is_active = ?');
            values.push(userData.is_active);
        }
        if (fields.length === 0) {
            return this.findById(id);
        }
        values.push(id);
        await (0, connection_1.dbRun)(`UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, values);
        return this.findById(id);
    }
    static async updatePassword(id, newPassword) {
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, 10);
        await (0, connection_1.dbRun)('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hashedPassword, id]);
    }
    static async delete(id) {
        await (0, connection_1.dbRun)('UPDATE users SET is_active = 0 WHERE id = ?', [id]);
    }
    static async verifyPassword(user, password) {
        return bcryptjs_1.default.compare(password, user.password);
    }
    static async count() {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM users');
        return result.count;
    }
    static async countActive() {
        const result = await (0, connection_1.dbGet)('SELECT COUNT(*) as count FROM users WHERE is_active = 1');
        return result.count;
    }
    static async search(searchTerm, limit = 50, offset = 0) {
        const users = await (0, connection_1.dbAll)(`SELECT * FROM users 
       WHERE (name LIKE ? OR email LIKE ?) AND is_active = 1 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`, [`%${searchTerm}%`, `%${searchTerm}%`, limit, offset]);
        return users;
    }
}
exports.UserModel = UserModel;
//# sourceMappingURL=User.js.map