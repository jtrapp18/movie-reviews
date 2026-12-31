import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Breadcrumbs from '@components/ui/Breadcrumbs';

describe('Breadcrumbs', () => {
  it('links the section crumb and leaves the current page unlinked', () => {
    render(
      <MemoryRouter>
        <Breadcrumbs
          items={[
            { label: 'Directors', to: '/directors' },
            { label: 'Agnes Varda' },
          ]}
        />
      </MemoryRouter>
    );

    const sectionLink = screen.getByRole('link', { name: 'Directors' });
    expect(sectionLink.getAttribute('href')).toBe('/directors');
    expect(screen.getByText('Agnes Varda').getAttribute('aria-current')).toBe(
      'page'
    );
    expect(screen.queryByRole('link', { name: 'Agnes Varda' })).toBeNull();
  });
});
