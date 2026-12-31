const COMMENTS_TTL_MS = 5 * 60 * 1000; // 5 minutes
const memoryCache = new Map(); // cacheKey -> { flatComments, total, timestamp }

function getStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function cacheKey(targetType, targetId) {
  return `${targetType}:${targetId}`;
}

export function getCachedComments(targetId, targetType = 'review') {
  if (!targetId) return null;
  const key = cacheKey(targetType, targetId);
  const now = Date.now();

  const mem = memoryCache.get(key);
  if (mem && now - mem.timestamp < COMMENTS_TTL_MS) {
    return mem;
  }

  const storage = getStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(`comments:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (now - parsed.timestamp > COMMENTS_TTL_MS) return null;

    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function setCachedComments(
  targetId,
  flatComments,
  total,
  targetType = 'review'
) {
  if (!targetId) return;
  const key = cacheKey(targetType, targetId);
  const entry = {
    flatComments: flatComments || [],
    total: typeof total === 'number' ? total : 0,
    timestamp: Date.now(),
  };
  memoryCache.set(key, entry);

  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(`comments:${key}`, JSON.stringify(entry));
  } catch {
    // ignore quota / serialization errors
  }
}
