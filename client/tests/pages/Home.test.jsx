import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { UserProvider } from '@context/userProvider';
import { AdminProvider } from '@context/adminProvider';
import Home from '@pages/Home';

const sampleList = {
  id: 7,
  title: 'Hitchcock in order',
  description: 'A starter path through Hitchcock.',
  dateAdded: '2026-03-15',
  items: [],
};

function jsonResponse(data) {
  const text = JSON.stringify(data);
  return {
    ok: true,
    status: 200,
    headers: { get: () => String(text.length) },
    text: async () => text,
    json: async () => data,
  };
}

function renderHome({
  lists = [sampleList],
  posts = [],
  movies = [],
  articles = [],
  directors = [],
} = {}) {
  return render(
    <HelmetProvider>
      <UserProvider>
        <AdminProvider>
          <MemoryRouter initialEntries={['/']}>
            <Routes>
              <Route
                element={
                  <Outlet
                    context={{
                      movies,
                      articles,
                      posts,
                      directors,
                      lists,
                    }}
                  />
                }
              >
                <Route path="/" element={<Home />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AdminProvider>
      </UserProvider>
    </HelmetProvider>
  );
}

describe('Home list integration', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows lists in Recent Posts, the Lists section, and search placeholder', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ items: [] }))
    );

    renderHome({
      posts: [{ ...sampleList, kind: 'list' }],
    });

    expect(
      screen.getByPlaceholderText(
        'Search movies, reviews, articles, lists, and tags...'
      )
    ).toBeTruthy();
    expect(screen.getByText('Latest movie reviews, articles, and lists')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Lists' })).toBeTruthy();
    expect(screen.getAllByText('Hitchcock in order').length).toBeGreaterThan(0);
    expect(
      screen.getByRole('link', { name: /Hitchcock in order/i }).getAttribute('href')
    ).toBe('/lists/7');
  });

  it('includes lists in Home search results', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (String(url).includes('/api/search')) {
          return jsonResponse({
            movies: [],
            articles: [],
            directors: [],
            lists: [sampleList],
            totalResults: 1,
          });
        }
        return jsonResponse({ items: [] });
      })
    );

    renderHome({ lists: [] });

    const search = screen.getByPlaceholderText(
      'Search movies, reviews, articles, lists, and tags...'
    );
    fireEvent.change(search, { target: { value: 'Hitchcock' } });
    fireEvent.keyDown(search, { key: 'Enter' });

    await waitFor(() => {
      expect(screen.getByText('1 list found')).toBeTruthy();
    });
    expect(
      screen.getByRole('link', { name: /Hitchcock in order/i }).getAttribute('href')
    ).toBe('/lists/7');
  });

  it('shows loading instead of empty catalog copy while data is missing', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ items: [] }))
    );

    renderHome({
      movies: null,
      articles: null,
      posts: null,
      directors: null,
      lists: null,
    });

    expect(screen.queryByText('No posts yet.')).toBeNull();
    expect(screen.queryByText('No directors yet.')).toBeNull();
    expect(screen.queryByText('No movies found')).toBeNull();
    expect(screen.queryByText('No lists yet.')).toBeNull();
    expect(screen.getByText(/Loading posts/)).toBeTruthy();
    expect(screen.getByText(/Loading directors/)).toBeTruthy();
    expect(screen.getByText(/Loading movies/)).toBeTruthy();
    expect(screen.getByText(/Loading articles/)).toBeTruthy();
    expect(screen.getByText(/Loading lists/)).toBeTruthy();
  });
});
