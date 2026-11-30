import type { Cache } from '@nestjs/cache-manager';
import { CacheService } from '../cache_service.js';

class FakeCache {
  private readonly values = new Map<string, unknown>();

  get<T>(key: string): Promise<T | undefined> {
    return Promise.resolve(this.values.get(key) as T | undefined);
  }

  set<T>(key: string, value: T, _ttl?: number): Promise<void> {
    this.values.set(key, value);
    return Promise.resolve();
  }

  del(key: string): Promise<void> {
    this.values.delete(key);
    return Promise.resolve();
  }

  clear(): Promise<void> {
    this.values.clear();
    return Promise.resolve();
  }
}

describe('CacheService', () => {
  it('reads, writes and deletes through the cache port', async () => {
    const service = new CacheService(new FakeCache() as unknown as Cache);

    await service.set('project:1', { name: 'Canvas' }, 60_000);
    await expect(service.get<{ name: string }>('project:1')).resolves.toEqual({ name: 'Canvas' });

    await service.del('project:1');
    await expect(service.get('project:1')).resolves.toBeUndefined();
  });

  it('returns undefined for a cache miss', async () => {
    const service = new CacheService(new FakeCache() as unknown as Cache);
    await expect(service.get('missing')).resolves.toBeUndefined();
  });
});
