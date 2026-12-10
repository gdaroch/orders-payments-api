import { Injectable } from '@nestjs/common';
import type { UUID } from 'crypto';
import { UserRepository } from '../domain/user.repository.js';
import type { User } from '../domain/user.js';

const exampleUser1: User = {
  id: 'f950b873-be82-4a4d-a55d-ac4ff3d16ab1' as UUID,
  email: 'user1@email.com',
  password: 'password123',
};

const exampleUser2: User = {
  id: '7ebf1087-fbc2-4121-a128-374205b94ae8' as UUID,
  email: 'user2@email.com',
  password: 'password456',
};

/** Stores users in memory, starting with one example user. Data is lost on restart. */
@Injectable()
export class InMemoryUsersRepository implements UserRepository {
  private users: Map<string, User> = new Map();

  constructor() {
    this.users.set(exampleUser1.email, exampleUser1);
    this.users.set(exampleUser2.email, exampleUser2);
  }

  /** Returns the user with the given email, or `undefined` if not found. */
  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.get(email);
  }
}
