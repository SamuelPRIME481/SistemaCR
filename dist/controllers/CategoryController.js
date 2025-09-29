"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryController = void 0;
const Category_1 = require("../models/Category");
const errorHandler_1 = require("../middleware/errorHandler");
const category_1 = require("../schemas/category");
const joi_1 = __importDefault(require("joi"));
const querySchema = joi_1.default.object({
    page: joi_1.default.number().integer().min(1).default(1),
    limit: joi_1.default.number().integer().min(1).max(100).default(20),
    search: joi_1.default.string().max(255)
});
class CategoryController {
}
exports.CategoryController = CategoryController;
_a = CategoryController;
CategoryController.create = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    console.log('🔍 DEBUG CREATE CATEGORY - Body recebido:', req.body);
    const { error, value } = category_1.createCategorySchema.validate(req.body);
    if (error) {
        console.log('❌ ERRO DE VALIDAÇÃO:', error.details);
        res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
        return;
    }
    console.log('✅ Dados validados:', value);
    const categoryData = value;
    const category = await Category_1.CategoryModel.create(categoryData);
    res.status(201).json({
        message: 'Categoria criada com sucesso',
        data: { category }
    });
});
CategoryController.findAll = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { error, value } = querySchema.validate(req.query);
    if (error) {
        res.status(400).json({ error: 'Parâmetros inválidos', details: error.details.map(d => d.message) });
        return;
    }
    const params = value;
    const result = await Category_1.CategoryModel.findAll(params);
    res.json({
        message: 'Categorias obtidas com sucesso',
        data: result
    });
});
CategoryController.findActive = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const categories = await Category_1.CategoryModel.findActive();
    res.json({
        message: 'Categorias ativas obtidas com sucesso',
        data: { categories }
    });
});
CategoryController.findById = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const categoryId = parseInt(id);
    if (isNaN(categoryId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const category = await Category_1.CategoryModel.findById(categoryId);
    if (!category) {
        res.status(404).json({ error: 'Categoria não encontrada' });
        return;
    }
    res.json({
        message: 'Categoria obtida com sucesso',
        data: { category }
    });
});
CategoryController.update = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const categoryId = parseInt(id);
    if (isNaN(categoryId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    const { error, value } = category_1.updateCategorySchema.validate(req.body);
    if (error) {
        res.status(400).json({ error: 'Dados inválidos', details: error.details.map(d => d.message) });
        return;
    }
    const categoryData = value;
    const category = await Category_1.CategoryModel.update(categoryId, categoryData);
    if (!category) {
        res.status(404).json({ error: 'Categoria não encontrada' });
        return;
    }
    res.json({
        message: 'Categoria atualizada com sucesso',
        data: { category }
    });
});
CategoryController.delete = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const categoryId = parseInt(id);
    if (isNaN(categoryId)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
    }
    try {
        await Category_1.CategoryModel.delete(categoryId);
        res.json({
            message: 'Categoria excluída com sucesso'
        });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});
CategoryController.getStats = (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const totalCategories = await Category_1.CategoryModel.count();
    const activeCategories = await Category_1.CategoryModel.countActive();
    res.json({
        message: 'Estatísticas obtidas com sucesso',
        data: {
            totalCategories,
            activeCategories
        }
    });
});
//# sourceMappingURL=CategoryController.js.map