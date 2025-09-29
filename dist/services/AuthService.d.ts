import { LoginRequest, AuthResponse, CreateUserRequest } from '../types';
export declare class AuthService {
    static login(credentials: LoginRequest): Promise<AuthResponse>;
    static register(userData: CreateUserRequest): Promise<AuthResponse>;
    static refreshToken(userId: number): Promise<string>;
    static changePassword(userId: number, currentPassword: string, newPassword: string): Promise<void>;
    static resetPassword(email: string): Promise<void>;
    static validatePassword(password: string): {
        isValid: boolean;
        errors: string[];
    };
    static validateEmail(email: string): boolean;
    static generateRandomPassword(length?: number): string;
}
//# sourceMappingURL=AuthService.d.ts.map