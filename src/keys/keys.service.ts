import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiKey } from './api-key.entity';
import { Repository } from 'typeorm';
import { User } from '../users/users.entity';
import { randomBytes, createHmac } from 'crypto';

@Injectable()
export class KeysService {
  constructor(@InjectRepository(ApiKey) private repo: Repository<ApiKey>) {}

  async createKey(owner: User, name: string, ttlSeconds?: number) {
    const plain = randomBytes(32).toString('hex');
    const salt = process.env.API_KEY_SALT || 'dev_salt';
    const hashed = this.hashKey(plain, salt);

    const expiresAt = ttlSeconds ? new Date(Date.now() + ttlSeconds * 1000) : null;
    const key = this.repo.create({ hashedKey: hashed, name, owner, expiresAt });
    await this.repo.save(key);

    return { id: key.id, plainKey: plain, name: key.name, expiresAt: key.expiresAt, createdAt: key.createdAt };
  }

  hashKey(plain: string, salt: string) {
    return createHmac('sha256', salt).update(plain).digest('hex');
  }

  async findByHashed(hashed: string) {
    return this.repo.findOne({ where: { hashedKey: hashed } , relations: ['owner']});
  }

  async revoke(id: string, owner: User) {
    const key = await this.repo.findOne({ where: { id }, relations: ['owner'] });
    if (!key) throw new BadRequestException('Key not found');
    if (key.owner.id !== owner.id) throw new BadRequestException('Not your key');
    key.revoked = true;
    await this.repo.save(key);
    return { success: true };
  }

  async listForUser(owner: User) {
    return this.repo.find({ where: { owner: { id: owner.id } }, relations: ['owner'] });
  }
}
