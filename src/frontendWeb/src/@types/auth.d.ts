export interface AuthPayload {
    email: string;
    senha: string; 
  }
  
  export interface RegisterPayload {
    nome: string;
    email: string;
    senha: string; 
    confirmPassword?: string; 
  }
  
  export interface AuthResponse {
    ok: boolean;
    token?: string;
    user: User;
    message?: string;
  }