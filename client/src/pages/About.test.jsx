import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import About from './About';

describe('About grading links', () => {
  it('keeps the grading overview button and links to the full grading page', () => {
    render(
      <MemoryRouter>
        <About />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('button', { name: "★ View James' Film Grading System" })
    ).toBeTruthy();

    const fullPageLink = screen.getByRole('link', {
      name: 'Read the full grading system',
    });
    expect(fullPageLink.getAttribute('href')).toBe('/grading');
  });

  it('opens the grading modal from the overview button', () => {
    render(
      <MemoryRouter>
        <About />
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole('button', { name: "★ View James' Film Grading System" })
    );

    expect(
      screen.getByRole('heading', { name: "James Trapp's Grading System in Tiers" })
    ).toBeTruthy();
    expect(
      screen.getAllByRole('link', { name: 'Read the full grading system' }).length
    ).toBeGreaterThan(1);
  });
});
