import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import GradingModal from '@components/about/GradingModal';

describe('GradingModal', () => {
  it('links to the full grading page and closes when that link is used', () => {
    const onClose = vi.fn();

    render(
      <MemoryRouter>
        <GradingModal isOpen onClose={onClose} />
      </MemoryRouter>
    );

    const fullPageLink = screen.getByRole('link', {
      name: 'Read the full grading system',
    });

    expect(fullPageLink.getAttribute('href')).toBe('/grading');

    fireEvent.click(fullPageLink);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('stays closed when isOpen is false', () => {
    render(
      <MemoryRouter>
        <GradingModal isOpen={false} onClose={() => {}} />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole('link', { name: 'Read the full grading system' })
    ).toBeNull();
  });
});
