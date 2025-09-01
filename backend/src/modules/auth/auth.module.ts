import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthStrategy } from './strategies/jwt-auth.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from '../../shared/db/entities';
import { IAuthService } from '../../shared/api-data';
import { SecurityModule } from '../../shared/security/security.module';
import { UserRepository } from '../../shared/db/repositories';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    SecurityModule,
    JwtModule.registerAsync({
      useFactory: async (configService: ConfigService) => {
        const jwtConfig = configService.get('jwt');
        return {
          secret: jwtConfig.secret,
          signOptions: {
            expiresIn: jwtConfig.expiresIn,
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: IAuthService,
      useClass: AuthService,
    },
    AuthService,
    JwtAuthStrategy,
    JwtAuthGuard,
    UserRepository,
  ],
  exports: [IAuthService, AuthService, JwtAuthGuard, JwtModule, UserRepository],
})
export class AuthModule {}