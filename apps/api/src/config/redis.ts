import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = new Redis(REDIS_URL, {
  maxRetriesPerRequest: 3,
  retryStrategy(times) {
    if (times > 10) {
      console.error('[Redis] Max retries reached. Giving up.');
      return null;
    }
    const delay = Math.min(times * 100, 3000);
    console.log(`[Redis] Retry attempt ${times}, waiting ${delay}ms`);
    return delay;
  },
  reconnectOnError(err) {
    const targetErrors = ['READONLY', 'ECONNRESET', 'ETIMEDOUT'];
    return targetErrors.some((e) => err.message.includes(e));
  },
  enableReadyCheck: true,
  keepAlive: 30000,
  lazyConnect: true,
});

redis.on('connect', () => {
  console.log('[Redis] Connecting...');
});

redis.on('ready', () => {
  console.log('✅ Redis connected and ready');
});

redis.on('error', (err) => {
  console.error('[Redis] Error:', err.message);
});

redis.on('close', () => {
  console.log('[Redis] Connection closed');
});

redis.on('reconnecting', (delay: number) => {
  console.log(`[Redis] Reconnecting in ${delay}ms`);
});

export async function connectRedis(): Promise<void> {
  try {
    await redis.connect();
    await redis.ping();
    console.log('✅ Redis connection verified (PONG received)');
  } catch (error) {
    console.error('❌ Redis connection failed:', error);
    // Don't throw — Redis is optional for the app to start
    console.warn('[Redis] App will continue without Redis cache');
  }
}

// ─── Redis Helper Functions ───────────────────────────────────────

export async function setCache(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
  try {
    const serialized = JSON.stringify(value);
    if (ttlSeconds) {
      await redis.setex(key, ttlSeconds, serialized);
    } else {
      await redis.set(key, serialized);
    }
  } catch (err) {
    console.error('[Redis] setCache error:', err);
  }
}

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const data = await redis.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  } catch (err) {
    console.error('[Redis] getCache error:', err);
    return null;
  }
}

export async function deleteCache(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (err) {
    console.error('[Redis] deleteCache error:', err);
  }
}

export async function deleteCachePattern(pattern: string): Promise<void> {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (err) {
    console.error('[Redis] deleteCachePattern error:', err);
  }
}

export async function setOTP(userId: string, otp: string, ttlSeconds = 600): Promise<void> {
  await redis.setex(`otp:${userId}`, ttlSeconds, otp);
}

export async function getOTP(userId: string): Promise<string | null> {
  return redis.get(`otp:${userId}`);
}

export async function deleteOTP(userId: string): Promise<void> {
  await redis.del(`otp:${userId}`);
}

export async function setRefreshToken(userId: string, token: string, ttlSeconds = 2592000): Promise<void> {
  await redis.setex(`refresh:${userId}`, ttlSeconds, token);
}

export async function getRefreshToken(userId: string): Promise<string | null> {
  return redis.get(`refresh:${userId}`);
}

export async function deleteRefreshToken(userId: string): Promise<void> {
  await redis.del(`refresh:${userId}`);
}

export default redis;
