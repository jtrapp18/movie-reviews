import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { SearchPageFrame } from '@features/movies';

describe('SearchPageFrame hero band footer', () => {
  it('renders the footer slot and keeps space below the filter band', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <SearchPageFrame
            title={null}
            showHeader={false}
            showSearch={false}
            heroSearchPrimaryBand
            hero={<div>Search movies</div>}
            heroBandFooter={<div>Country filters</div>}
          >
            <p>Results</p>
          </SearchPageFrame>
        </MemoryRouter>
      </HelmetProvider>
    );

    const footer = screen.getByText('Country filters');
    expect(footer).toBeTruthy();
    expect(getComputedStyle(footer.parentElement).paddingBottom).toBe('1.15rem');
  });
});
