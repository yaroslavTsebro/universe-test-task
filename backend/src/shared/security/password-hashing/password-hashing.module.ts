import { Module } from '@nestjs/common';
import { Argon2PasswordService } from './argon2-password.service';
import { IPasswordHashingService, PASSWORD_HASHING_SERVICE } from '../../api-data/contracts/password-security.contract';

@Module({
  providers: [
    {
      provide: PASSWORD_HASHING_SERVICE,
      useClass: Argon2PasswordService,
    },
  ],
  exports: [PASSWORD_HASHING_SERVICE],
})
export class PasswordHashingModule {}