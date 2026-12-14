import { ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { User } from './user.entity.js';

interface StoredUser extends User {
  passwordHash: string;
}

/**
 * Foydalanuvchilar ombori. Hozircha xotirada (in-memory) saqlaydi:
 * baza ulanganda faqat shu klass almashtiriladi, qolgan kod o'zgarmaydi.
 * Parol xeshi shu klassdan tashqariga chiqmaydi.
 */
@Injectable()
export class UsersRepository {
  private readonly byId = new Map<string, StoredUser>();
  private readonly idByEmail = new Map<string, string>();

  create(name: string, email: string, passwordHash: string): User {
    const key = email.toLowerCase();
    if (this.idByEmail.has(key)) {
      throw new ConflictException("Bu email allaqachon ro'yxatdan o'tgan");
    }
    const stored: StoredUser = {
      id: randomUUID(),
      name,
      email: key,
      passwordHash,
      createdAt: new Date(),
    };
    this.byId.set(stored.id, stored);
    this.idByEmail.set(key, stored.id);
    return this.toUser(stored);
  }

  findById(id: string): User | null {
    const stored = this.byId.get(id);
    return stored ? this.toUser(stored) : null;
  }

  findCredentials(email: string): { user: User; passwordHash: string } | null {
    const id = this.idByEmail.get(email.toLowerCase());
    const stored = id ? this.byId.get(id) : undefined;
    return stored
      ? { user: this.toUser(stored), passwordHash: stored.passwordHash }
      : null;
  }

  updatePasswordHash(id: string, passwordHash: string): void {
    const stored = this.byId.get(id);
    if (stored) stored.passwordHash = passwordHash;
  }

  private toUser({ passwordHash: _hash, ...user }: StoredUser): User {
    return user;
  }
}
