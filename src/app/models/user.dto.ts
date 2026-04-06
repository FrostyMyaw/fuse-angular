export interface LoginRequest { email: string; password: string }
export interface LoginResponse { accessToken: string; user: UserDto }
export interface UserDto { id: string; email: string; name?: string }
