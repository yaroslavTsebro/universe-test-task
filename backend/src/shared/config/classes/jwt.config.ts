import { IsString, MinLength, IsNotEmpty, Matches } from 'class-validator';

export class JWTConfig {
  @IsString()
  @MinLength(32, { message: 'JWT secret must be at least 32 characters long' })
  secret: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d+[smhd]$/, { 
    message: 'JWT expires in must be in format like: 1h, 30m, 7d, etc.' 
  })
  expiresIn: string;
}