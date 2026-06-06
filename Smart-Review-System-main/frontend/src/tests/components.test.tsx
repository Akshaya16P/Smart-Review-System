import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PageHeader from '../components/PageHeader';
import { BrowserRouter } from 'react-router-dom';

describe('PageHeader Component', () => {
  it('renders title correctly', () => {
    render(
      <BrowserRouter>
        <PageHeader title="Dashboard" />
      </BrowserRouter>
    );
    expect(screen.getByText('Dashboard')).toBeDefined();
  });

  it('renders breadcrumbs when provided', () => {
    const breadcrumbs = [
      { label: 'Home', path: '/' },
      { label: 'Settings' }
    ];
    render(
      <BrowserRouter>
        <PageHeader title="Profile" breadcrumbs={breadcrumbs} />
      </BrowserRouter>
    );
    expect(screen.getByText('Home')).toBeDefined();
    expect(screen.getByText('Settings')).toBeDefined();
  });
});
