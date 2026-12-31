import { describe, expect, it } from 'vitest';
import listCoverUrl from '@features/lists/listCoverUrl';

describe('listCoverUrl', () => {
  it('prefers the attached director backdrop', () => {
    const url = listCoverUrl({
      director: { id: 3, backdrop: 'hitchcock.jpg' },
      items: [{ movie: { backdrop: 'https://example.com/movie.jpg' } }],
    });

    expect(url).toBe('/api/directors/3/backdrop/view?v=hitchcock.jpg');
  });

  it('falls back to the first item backdrop, then the default image', () => {
    expect(
      listCoverUrl({
        items: [{ movie: { backdrop: 'https://example.com/movie.jpg' } }],
      })
    ).toBe('https://example.com/movie.jpg');

    expect(listCoverUrl({ items: [] })).toBe('/images/default-article.jpeg');
  });
});
