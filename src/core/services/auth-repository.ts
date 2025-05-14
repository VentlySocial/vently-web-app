import { UserEntity } from '../entities/user';

export interface AuthRepository {
  login(phone_number: string, password: string): Promise<UserEntity>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<UserEntity | null>;
  isAuthenticated(): Promise<boolean>;
  register(user: Omit<UserEntity, 'id'>): Promise<UserEntity>;
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
} 