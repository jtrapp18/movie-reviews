import { describe, expect, it } from 'vitest';
import {
  getGradingContent,
  getGradingTiers,
} from '@components/about/gradingContentData';

describe('gradingContentData', () => {
  it('loads the grading system copy used by the page and modal', () => {
    const content = getGradingContent();

    expect(content.title).toBe("James Trapp's Grading System in Tiers");
    expect(content.systemTitle).toBe('From Magnum Opus to Unredeemable');
    expect(content.intro).toMatch(/I prefer to use categories or Tiers/);
    expect(content.table.headers).toEqual(['Grade', 'Tier', 'Definition']);
    expect(content.notes).toMatch(/objective rankings/);
  });

  it('loads all seven grading tiers from highest to lowest', () => {
    const tiers = getGradingTiers();

    expect(tiers).toHaveLength(7);
    expect(tiers.map((row) => row.grade)).toEqual([
      'Magnum Opus',
      'Masterpiece',
      'Must See',
      'Highly Recommended',
      'Recommended',
      'Passable',
      'Unredeemable',
    ]);
    expect(tiers.map((row) => row.tier)).toEqual([7, 6, 5, 4, 3, 2, 1]);
  });
});
