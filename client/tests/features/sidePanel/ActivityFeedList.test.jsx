import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ActivityFeedList from '@features/sidePanel/ActivityFeedList';

vi.mock('@helper', () => ({
  getJSON: vi.fn(),
}));

import { getJSON } from '@helper';

describe('ActivityFeedList list events', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('links list likes and comments to the list page', async () => {
    getJSON.mockResolvedValue({
      items: [
        {
          type: 'like',
          id: 4,
          occurredAt: '2026-03-15T12:00:00',
          actor: { username: 'visitor' },
          list: {
            listId: 7,
            title: 'Hitchcock in order',
            path: '/lists/7',
          },
        },
      ],
    });

    render(
      <MemoryRouter>
        <ActivityFeedList />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('link').getAttribute('href')).toBe('/lists/7');
    });
    expect(screen.getByText('visitor')).toBeTruthy();
    expect(screen.getByText('Hitchcock in order')).toBeTruthy();
  });
});
