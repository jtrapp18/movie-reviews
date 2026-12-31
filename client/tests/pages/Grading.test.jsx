import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Grading from '@pages/Grading';

describe('Grading page', () => {
  it('renders the grading overview and the detailed-write-up placeholder', () => {
    render(<Grading />);

    expect(
      screen.getByRole('heading', { name: "James Trapp's Grading System in Tiers" })
    ).toBeTruthy();
    expect(screen.getByText('From Magnum Opus to Unredeemable')).toBeTruthy();
    expect(screen.getByText('Magnum Opus')).toBeTruthy();
    expect(screen.getByText('Unredeemable')).toBeTruthy();
    expect(
      screen.getByText(
        'A more detailed write-up of this grading system is coming soon.'
      )
    ).toBeTruthy();
  });
});
