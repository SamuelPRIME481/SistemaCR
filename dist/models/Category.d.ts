import { Category, CreateCategoryRequest, UpdateCategoryRequest, PaginationParams, PaginatedResponse } from '../types';
export declare class CategoryModel {
    static create(categoryData: CreateCategoryRequest): Promise<Category>;
    static findById(id: number): Promise<Category | null>;
    static findAll(params: PaginationParams): Promise<PaginatedResponse<Category>>;
    static findActive(): Promise<Category[]>;
    static update(id: number, categoryData: UpdateCategoryRequest): Promise<Category | null>;
    static delete(id: number): Promise<void>;
    static count(): Promise<number>;
    static countActive(): Promise<number>;
}
//# sourceMappingURL=Category.d.ts.map