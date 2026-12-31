import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import LikeButton from '@features/reviews/components/LikeButton';

describe('LikeButton list endpoints', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts list likes to the list like endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ liked: true, like_count: 3 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<LikeButton type="list" id={7} likeCount={2} />);
    fireEvent.click(screen.getByRole('button', { name: 'Like' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/lists/7/like',
        expect.objectContaining({ method: 'POST' })
      );
    });
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('posts list comment likes to the list comment like endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ liked: true, like_count: 1 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<LikeButton type="listComment" id={12} likeCount={0} />);
    fireEvent.click(screen.getByRole('button', { name: 'Like' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/list-comments/12/like',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });
});
