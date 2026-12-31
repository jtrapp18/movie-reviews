import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import SearchResultsHeader from '@features/movies/components/SearchResultsHeader';

describe('SearchResultsHeader list counts', () => {
  it('includes lists in the result summary', () => {
    render(
      <SearchResultsHeader
        searchQuery="Hitchcock"
        movieCount={2}
        articleCount={0}
        directorCount={1}
        listCount={1}
      />
    );

    expect(screen.getByText('1 director, 2 movies, and 1 list found')).toBeTruthy();
  });

  it('uses the plural list label when more than one list matches', () => {
    render(
      <SearchResultsHeader
        searchQuery="night"
        movieCount={0}
        articleCount={0}
        directorCount={0}
        listCount={2}
      />
    );

    expect(screen.getByText('2 lists found')).toBeTruthy();
  });
});
