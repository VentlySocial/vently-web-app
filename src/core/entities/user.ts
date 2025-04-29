export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

// This type is used when creating a new user
export type CreateUserDTO = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;

// This type is used when updating a user
export type UpdateUserDTO = Partial<CreateUserDTO>; 