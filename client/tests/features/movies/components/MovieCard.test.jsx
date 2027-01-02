import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { UserContext, UserProvider } from '@context/userProvider';
import { AdminProvider } from '@context/adminProvider';
import { ToastProvider } from '@context/toastContext';
import MovieCard from '@features/movies/components/MovieCard';
import { useContext, useEffect } from 'react';

const movie = {
  id: 44,
  title: 'Dune',
  originalTitle: 'Dune',
  originalLanguage: 'en',
  overview: 'A desert planet.',
  releaseDate: '2021-10-22',
  coverPhoto: 'https://example.com/dune.jpg',
};

function SeedAdmin() {
  const { setUser } = useContext(UserContext);

  useEffect(() => {
    setUser({ isAdmin: true });
  }, [setUser]);

  return null;
}

function renderMovieCard({
  hasReview = false,
  isPersisted = false,
  admin = false,
  setMovies = vi.fn(),
} = {}) {
  return render(
    <ToastProvider>
      <UserProvider>
        <AdminProvider>
          {admin ? <SeedAdmin /> : null}
          <MemoryRouter initialEntries={['/search_movies']}>
            <Routes>
              <Route
                element={
                  <Outlet
                    context={{
                      setMovies,
                    }}
                  />
                }
              >
                <Route
                  path="/search_movies"
                  element={
                    <MovieCard
                      movie={movie}
                      hasReview={hasReview}
                      isPersisted={isPersisted}
                    />
                  }
                />
                <Route path="/movies/:id" element={<div>Movie page</div>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AdminProvider>
      </UserProvider>
    </ToastProvider>
  );
}

describe('MovieCard unreviewed feedback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a toast when a visitor taps a movie with no review', () => {
    renderMovieCard();

    fireEvent.click(screen.getByAltText('Dune poster'));

    expect(screen.getByText('No reviews available for "Dune".')).toBeTruthy();
    expect(screen.queryByText('Movie page')).toBeNull();
  });

  it('opens the review page when the movie already has a review', () => {
    renderMovieCard({ hasReview: true, isPersisted: true });

    fireEvent.click(screen.getByAltText('Dune poster'));

    expect(screen.getByText('Movie page')).toBeTruthy();
  });

  it('asks an admin to confirm before creating a review', async () => {
    renderMovieCard({ admin: true });

    await waitFor(() => {
      fireEvent.click(screen.getByAltText('Dune poster'));
      expect(screen.getByRole('dialog')).toBeTruthy();
    });

    expect(screen.getByText('Do you want to add a review for "Dune"?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText('Movie page')).toBeNull();
  });

  it('creates the movie and opens the review form after admin confirm', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 91, title: 'Dune' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    renderMovieCard({ admin: true });

    await waitFor(() => {
      fireEvent.click(screen.getByAltText('Dune poster'));
      expect(screen.getByRole('dialog')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Add review' }));

    await waitFor(() => {
      expect(screen.getByText('Movie page')).toBeTruthy();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/movies',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('shows a toast when admin movie create fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Could not save movie' }),
      })
    );

    renderMovieCard({ admin: true });

    await waitFor(() => {
      fireEvent.click(screen.getByAltText('Dune poster'));
      expect(screen.getByRole('dialog')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Add review' }));

    await waitFor(() => {
      expect(screen.getByText('Could not start a review for "Dune".')).toBeTruthy();
    });
    expect(screen.queryByText('Movie page')).toBeNull();
  });

  it('lets an admin reopen an unfinished movie without the create prompt', async () => {
    renderMovieCard({ admin: true, isPersisted: true });

    await waitFor(() => {
      expect(screen.getByText('In progress')).toBeTruthy();
    });

    fireEvent.click(screen.getByAltText('Dune poster'));

    expect(screen.getByText('Movie page')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
