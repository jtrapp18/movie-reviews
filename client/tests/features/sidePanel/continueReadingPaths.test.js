import { describe, expect, it } from 'vitest';
import {
  isListPost,
  pathForPost,
  postFeedKey,
  postKind,
} from '@features/sidePanel/continueReadingPaths';

describe('continueReadingPaths list posts', () => {
  const listPost = { id: 8, kind: 'list', title: 'Directors to start with' };
  const articlePost = { id: 8, title: 'On endings' };
  const movieReview = { id: 8, movieId: 44, title: 'Rear Window' };

  it('treats kind list as a list post', () => {
    expect(isListPost(listPost)).toBe(true);
    expect(isListPost(articlePost)).toBe(false);
    expect(postKind(listPost)).toBe('list');
  });

  it('sends list posts to the list detail path', () => {
    expect(pathForPost(listPost)).toBe('/lists/8');
    expect(pathForPost(articlePost)).toBe('/articles/8');
    expect(pathForPost(movieReview)).toBe('/movies/44');
  });

  it('keeps list and review feed keys distinct when ids collide', () => {
    expect(postFeedKey(listPost)).toBe('list-8');
    expect(postFeedKey(articlePost)).toBe('review-8');
  });
});
