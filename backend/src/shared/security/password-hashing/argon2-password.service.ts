import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { IPasswordHashingService } from '../../api-data/contracts/password-security.contract';
import { SecurityConfig } from '../../config/classes';

@Injectable()
export class Argon2PasswordService extends IPasswordHashingService {
  private readonly logger = new Logger(Argon2PasswordService.name);
  private readonly securityConfig: SecurityConfig;

  constructor(private configService: ConfigService) {
    super();
    this.securityConfig = this.configService.get<SecurityConfig>('security');
  }

  async hash(plainPassword: string): Promise<string> {
    try {
      this.logger.debug(`Hashing password with Argon2 (memory: ${this.securityConfig.argon2MemoryCost}, time: ${this.securityConfig.argon2TimeCost})`);
      return await argon2.hash(plainPassword, {
        type: argon2.argon2id,
        memoryCost: this.securityConfig.argon2MemoryCost,
        timeCost: this.securityConfig.argon2TimeCost,
        parallelism: this.securityConfig.argon2Parallelism,
      });
    } catch (error) {
      this.logger.error('Failed to hash password', error);
      throw new Error('Password hashing failed');
    }
  }

  async verify(hashedPassword: string, plainPassword: string): Promise<boolean> {
    try {
      this.logger.debug('Verifying password with Argon2');
      return await argon2.verify(hashedPassword, plainPassword);
    } catch (error) {
      this.logger.error('Failed to verify password', error);
      return false;
    }
  }
}