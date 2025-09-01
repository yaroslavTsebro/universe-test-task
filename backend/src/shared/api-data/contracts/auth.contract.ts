import { User } from '../../db/entities';

export abstract class IAuthService {
  abstract register(email: string, password: string): Promise<User>;
  abstract login(email: string, password: string): Promise<{ user: User; token: string }>;
  abstract validateUser(email: string, password: string): Promise<User | null>;
}

export abstract class AuthStrategy {
  abstract register(email: string, password: string): Promise<User>;
  abstract login(email: string, password: string): Promise<{ user: User; token: string }>;
  abstract validateUser(email: string, password: string): Promise<User | null>;
}