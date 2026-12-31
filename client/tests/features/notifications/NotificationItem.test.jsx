import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import NotificationItem from '@features/notifications/NotificationItem';

describe('NotificationItem list events', () => {
  it('links list replies to the list page', () => {
    render(
      <MemoryRouter>
        <NotificationItem
          item={{
            eventType: 'list_reply',
            actorUsername: 'visitor',
            listId: 7,
            listTitle: 'Hitchcock in order',
            path: '/lists/7',
            eventAt: '2026-03-15T12:00:00',
            read: false,
          }}
        />
      </MemoryRouter>
    );

    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/lists/7');
    expect(screen.getByText('replied to your comment')).toBeTruthy();
    expect(screen.getByText('Hitchcock in order')).toBeTruthy();
  });

  it('falls back to the list path when a list id is present', () => {
    render(
      <MemoryRouter>
        <NotificationItem
          item={{
            eventType: 'list_comment_like',
            actorUsername: 'otheruser',
            listId: 8,
            listTitle: 'Directors to start with',
            eventAt: '2026-03-16T12:00:00',
            read: true,
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole('link').getAttribute('href')).toBe('/lists/8');
    expect(screen.getByText('liked your comment')).toBeTruthy();
  });
});
