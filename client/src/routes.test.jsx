import { describe, expect, it } from 'vitest';
import routes from './routes';
import Grading from './pages/Grading';

describe('routes', () => {
  it('registers /grading as its own page route', () => {
    const gradingRoute = routes[0].children.find(
      (route) => route.path === '/grading'
    );

    expect(gradingRoute).toBeDefined();
    expect(gradingRoute.element.type).toBe(Grading);
  });
});
