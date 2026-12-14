import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import type { User } from '../users/user.entity.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(name: string, email: string, password: string): Promise<User> {
    return this.users.create(
      name,
      email,
      await this.passwordHasher.hash(password),
    );
  }

  /** Foydalanuvchi yoki null (email yoki parol noto'g'ri). */
  async verify(email: string, password: string): Promise<User | null> {
    const found = this.users.findCredentials(email);
    // Email topilmasa ham xesh tekshiriladi: javob vaqti qaysi email borligini oshkor qilmaydi.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!valid || !found) return null;
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      this.users.updatePasswordHash(
        found.user.id,
        await this.passwordHasher.hash(password),
      );
    }
    return found.user;
  }
}
