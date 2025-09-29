export interface CategoryAssignment {
    id: number;
    category_id: number;
    attendant_id: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
    category_name?: string;
    attendant_name?: string;
}
export declare class CategoryAssignmentModel {
    static create(categoryId: number, attendantId: number): Promise<CategoryAssignment>;
    static findById(id: number): Promise<CategoryAssignment | null>;
    static findAll(): Promise<CategoryAssignment[]>;
    static findByCategory(categoryId: number): Promise<CategoryAssignment[]>;
    static findByAttendant(attendantId: number): Promise<CategoryAssignment[]>;
    static delete(id: number): Promise<void>;
    static deleteByCategoryAndAttendant(categoryId: number, attendantId: number): Promise<void>;
    static exists(categoryId: number, attendantId: number): Promise<boolean>;
    static getAvailableAttendantsForCategory(categoryId: number): Promise<Array<{
        id: number;
        name: string;
        email: string;
    }>>;
    static getAssignedAttendantsForCategory(categoryId: number): Promise<Array<{
        id: number;
        name: string;
        email: string;
    }>>;
}
//# sourceMappingURL=CategoryAssignment.d.ts.map