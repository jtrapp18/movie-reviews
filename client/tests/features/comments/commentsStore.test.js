import { beforeEach, describe, expect, it } from 'vitest';
import { getCachedComments, setCachedComments } from '@features/comments/commentsStore';

describe('commentsStore list cache keys', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('keeps review and list comment caches separate for the same id', () => {
    setCachedComments(7, [{ id: 1, body: 'Review comment' }], 1, 'review');
    setCachedComments(7, [{ id: 2, body: 'List comment' }], 1, 'list');

    expect(getCachedComments(7, 'review').flatComments[0].body).toBe('Review comment');
    expect(getCachedComments(7, 'list').flatComments[0].body).toBe('List comment');
  });
});
