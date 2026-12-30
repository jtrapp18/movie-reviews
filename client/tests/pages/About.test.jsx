import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import About from '@pages/About';

describe('About grading links', () => {
  it('sends the existing grading button to the full grading page', () => {
    render(
      <MemoryRouter>
        <About />
      </MemoryRouter>
    );

    const gradingLink = screen.getByRole('link', {
      name: "★ View James' Film Grading System",
    });

    expect(gradingLink.getAttribute('href')).toBe('/grading');
    expect(screen.queryByRole('heading', { name: 'The Grading System' })).toBeNull();
    expect(
      screen.queryByRole('link', { name: 'Read the full grading system' })
    ).toBeNull();
  });
});
