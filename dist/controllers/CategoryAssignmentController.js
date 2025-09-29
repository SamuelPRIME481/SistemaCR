"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryAssignmentController = void 0;
const errorHandler_1 = require("../middleware/errorHandler");
const CategoryAssignment_1 = require("../models/CategoryAssignment");
const Category_1 = require("../models/Category");
const User_1 = require("../models/User");
const types_1 = require("../types");
const joi_1 = __importDefault(require("joi"));
const createAssignmentSchema = joi_1.default.object({
    category_id: joi_1.default.number().integer().positive().required(),
    attendant_id: joi_1.default.number().integer().positive().required()
}).strict();
const getByCategorySchema = joi_1.default.object({
    category_id: joi_1.default.number().integer().positive().required()
});
const getByAttendantSchema = joi_1.default.object({
    attendant_id: joi_1.default.number().integer().positive().required()
});
class CategoryAssignmentController {
}
exports.CategoryAssignmentController = CategoryAssignmentController;
_a = CategoryAssignmentController;
CategoryAssignmentController.create = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = createAssignmentSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    const { category_id, attendant_id } = value;
    const category = await Category_1.CategoryModel.findById(category_id);
    if (!category) {
        return res.status(404).json({ error: 'Categoria não encontrada' });
    }
    const attendant = await User_1.UserModel.findById(attendant_id);
    if (!attendant || attendant.role !== 'attendant') {
        return res.status(404).json({ error: 'Técnico não encontrado ou não é um attendant' });
    }
    const exists = await CategoryAssignment_1.CategoryAssignmentModel.exists(category_id, attendant_id);
    if (exists) {
        return res.status(400).json({ error: 'Esta atribuição já existe' });
    }
    const assignment = await CategoryAssignment_1.CategoryAssignmentModel.create(category_id, attendant_id);
    return res.status(201).json({
        message: 'Atribuição criada com sucesso',
        data: assignment
    });
});
CategoryAssignmentController.findAll = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const assignments = await CategoryAssignment_1.CategoryAssignmentModel.findAll();
    return res.json({
        message: 'Atribuições obtidas com sucesso',
        data: assignments
    });
});
CategoryAssignmentController.findByCategory = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = getByCategorySchema.validate(req.params);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    const { category_id } = value;
    const assignments = await CategoryAssignment_1.CategoryAssignmentModel.findByCategory(category_id);
    return res.json({
        message: 'Atribuições da categoria obtidas com sucesso',
        data: assignments
    });
});
CategoryAssignmentController.findByAttendant = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = getByAttendantSchema.validate(req.params);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    const { attendant_id } = value;
    const assignments = await CategoryAssignment_1.CategoryAssignmentModel.findByAttendant(attendant_id);
    return res.json({
        message: 'Atribuições do técnico obtidas com sucesso',
        data: assignments
    });
});
CategoryAssignmentController.getAvailableAttendants = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = getByCategorySchema.validate(req.params);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    const { category_id } = value;
    const attendants = await CategoryAssignment_1.CategoryAssignmentModel.getAvailableAttendantsForCategory(category_id);
    return res.json({
        message: 'Técnicos disponíveis obtidos com sucesso',
        data: attendants
    });
});
CategoryAssignmentController.getAssignedAttendants = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = getByCategorySchema.validate(req.params);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    const { category_id } = value;
    const attendants = await CategoryAssignment_1.CategoryAssignmentModel.getAssignedAttendantsForCategory(category_id);
    return res.json({
        message: 'Técnicos atribuídos obtidos com sucesso',
        data: attendants
    });
});
CategoryAssignmentController.delete = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    if (!id || isNaN(Number(id))) {
        return res.status(400).json({ error: 'ID inválido' });
    }
    const assignment = await CategoryAssignment_1.CategoryAssignmentModel.findById(Number(id));
    if (!assignment) {
        return res.status(404).json({ error: 'Atribuição não encontrada' });
    }
    await CategoryAssignment_1.CategoryAssignmentModel.delete(Number(id));
    return res.json({
        message: 'Atribuição removida com sucesso'
    });
});
CategoryAssignmentController.deleteByCategoryAndAttendant = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = createAssignmentSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    const { category_id, attendant_id } = value;
    const exists = await CategoryAssignment_1.CategoryAssignmentModel.exists(category_id, attendant_id);
    if (!exists) {
        return res.status(404).json({ error: 'Atribuição não encontrada' });
    }
    await CategoryAssignment_1.CategoryAssignmentModel.deleteByCategoryAndAttendant(category_id, attendant_id);
    return res.json({
        message: 'Atribuição removida com sucesso'
    });
});
CategoryAssignmentController.getAssignmentSummary = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const categoriesResponse = await Category_1.CategoryModel.findAll({ page: 1, limit: 100, search: '' });
    const categories = categoriesResponse.data;
    const attendants = await User_1.UserModel.findByRole(types_1.UserRole.ATTENDANT, 100, 0);
    const assignments = await CategoryAssignment_1.CategoryAssignmentModel.findAll();
    const summary = categories.map(category => {
        const categoryAssignments = assignments.filter(a => a.category_id === category.id);
        const assignedAttendants = categoryAssignments.map(a => ({
            id: a.attendant_id,
            name: a.attendant_name || 'Técnico não encontrado'
        }));
        return {
            category: {
                id: category.id,
                name: category.name,
                description: category.description
            },
            assigned_attendants: assignedAttendants,
            available_attendants: attendants.filter(attendant => !assignedAttendants.some(assigned => assigned.id === attendant.id)).map(attendant => ({
                id: attendant.id,
                name: attendant.name
            }))
        };
    });
    return res.json({
        message: 'Resumo das atribuições obtido com sucesso',
        data: {
            categories: summary,
            all_attendants: attendants.map(attendant => ({
                id: attendant.id,
                name: attendant.name,
                email: attendant.email
            }))
        }
    });
});
//# sourceMappingURL=CategoryAssignmentController.js.map