export abstract class IPasswordHashingService {
  abstract hash(plainPassword: string): Promise<string>;
  abstract verify(hashedPassword: string, plainPassword: string): Promise<boolean>;
}

export const PASSWORD_HASHING_SERVICE = Symbol('PASSWORD_HASHING_SERVICE');