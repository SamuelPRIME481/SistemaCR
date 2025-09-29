import { User, UserRole, CreateUserRequest, UpdateUserRequest } from '../types';
export declare class UserModel {
    static create(userData: CreateUserRequest): Promise<User>;
    static findById(id: number): Promise<User | null>;
    static findByEmail(email: string): Promise<User | null>;
    static findAll(limit?: number, offset?: number): Promise<User[]>;
    static findByRole(role: UserRole, limit?: number, offset?: number): Promise<User[]>;
    static update(id: number, userData: UpdateUserRequest): Promise<User | null>;
    static updatePassword(id: number, newPassword: string): Promise<void>;
    static delete(id: number): Promise<void>;
    static verifyPassword(user: User, password: string): Promise<boolean>;
    static count(): Promise<number>;
    static countActive(): Promise<number>;
    static search(searchTerm: string, limit?: number, offset?: number): Promise<User[]>;
}
//# sourceMappingURL=User.d.ts.map