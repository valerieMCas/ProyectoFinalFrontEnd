
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  avatar?: string;
}

export interface StoredUser extends User {
  passwordHash: string;
  salt: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthSession {
  userId: string;
  loginAt: string;
}

export interface AuthResult {
  success: boolean;
  message: string;
}
