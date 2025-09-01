import { Module } from '@nestjs/common';
import { PasswordHashingModule } from './password-hashing/password-hashing.module';

@Module({
  imports: [PasswordHashingModule],
  exports: [PasswordHashingModule],
})
export class SecurityModule {}