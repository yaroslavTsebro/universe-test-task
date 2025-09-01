import { Injectable } from '@nestjs/common';
import { JwtAuthStrategy } from './strategies/jwt-auth.strategy';
import { IAuthService } from '../../shared/api-data';

@Injectable()
export class AuthService extends IAuthService {
  constructor(private readonly authStrategy: JwtAuthStrategy) {
    super();
  }

  async register(email: string, password: string) {
    return this.authStrategy.register(email, password);
  }

  async login(email: string, password: string) {
    return this.authStrategy.login(email, password);
  }

  async validateUser(email: string, password: string) {
    return this.authStrategy.validateUser(email, password);
  }
}