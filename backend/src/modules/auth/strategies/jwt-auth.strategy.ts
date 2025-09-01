import { Injectable, ConflictException, UnauthorizedException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../../shared/db/entities';
import { AuthStrategy, IPasswordHashingService, PASSWORD_HASHING_SERVICE } from '../../../shared/api-data';
import { UserRepository } from '../../../shared/db/repositories';

@Injectable()
export class JwtAuthStrategy extends AuthStrategy {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
    @Inject(PASSWORD_HASHING_SERVICE)
    private readonly passwordHashingService: IPasswordHashingService,
  ) {
    super();
  }

  async register(email: string, password: string): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await this.passwordHashingService.hash(password);
    return await this.userRepository.create({
      email,
      password: hashedPassword,
    });
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload);

    return { user, token };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await this.passwordHashingService.verify(user.password, password);
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }
}