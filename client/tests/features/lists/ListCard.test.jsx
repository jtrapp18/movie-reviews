import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ListCard from '@features/lists/components/ListCard';

const movieList = {
  id: 6,
  title: 'Late-night favorites',
  description: 'A short stack of films worth staying up for.',
  items: [
    { id: 1, movie: { coverPhoto: '/one.jpg' } },
    { id: 2, movie: { coverPhoto: '/two.jpg' } },
  ],
};

const directorList = {
  id: 7,
  title: 'Hitchcock, in order',
  description: '',
  director: { name: 'Alfred Hitchcock', coverPhoto: '/hitch.jpg' },
  items: [{ id: 3, movie: { coverPhoto: '/rope.jpg' } }],
};

function renderCard(list, props = {}) {
  return render(
    <MemoryRouter>
      <ListCard list={list} {...props} />
    </MemoryRouter>
  );
}

describe('ListCard', () => {
  it('links to the list and keeps a reserved description slot', () => {
    renderCard(movieList);

    const link = screen.getByRole('link', { name: /Late-night favorites/i });
    expect(link.getAttribute('href')).toBe('/lists/6');
    expect(screen.getByText('Movies')).toBeTruthy();
    expect(
      screen.getByText('A short stack of films worth staying up for.')
    ).toBeTruthy();
    expect(screen.getByText('2 items')).toBeTruthy();
  });

  it('still reserves the description row when a list has no description', () => {
    renderCard(directorList);

    expect(screen.getByText('For')).toBeTruthy();
    expect(screen.getByText('Alfred Hitchcock')).toBeTruthy();
    expect(screen.getByText('Hitchcock, in order')).toBeTruthy();
    expect(screen.getByText('1 item')).toBeTruthy();
    expect(screen.getByRole('link').querySelector('p')).toBeTruthy();
  });

  it('hides the director header on a director panel', () => {
    renderCard(directorList, { hideDirector: true, onPanel: true });

    expect(screen.queryByText('Alfred Hitchcock')).toBeNull();
    expect(screen.getByText('Movies')).toBeTruthy();
  });
});
