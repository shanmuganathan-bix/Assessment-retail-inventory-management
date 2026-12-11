export type UserRole =
    | 'Admin'
    | 'Warehouse Manager'
    | 'Sales Manager';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface LoginFormValues {
    email: string;
    password: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
}