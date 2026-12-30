import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Footer from '@components/layout/Footer';

describe('Footer', () => {
  it('includes a Grading link to the full grading page', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const gradingLink = screen.getByRole('link', { name: 'Grading' });
    expect(gradingLink.getAttribute('href')).toBe('/grading');
  });
});
