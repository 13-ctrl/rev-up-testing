import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import OAuthCallback from '@/pages/OAuthCallback';
import { AuthProvider } from '@/context/AuthContext';

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const renderWithRoute = (searchParams: string) =>
  render(
    <MemoryRouter initialEntries={[`/oauth/callback${searchParams}`]}>
      <AuthProvider>
        <OAuthCallback />
      </AuthProvider>
    </MemoryRouter>
  );

describe('OAuthCallback Page Integration', () => {
  it('renders loading spinner and authentication message', () => {
    renderWithRoute('?token=test-jwt-token');

    expect(screen.getByText(/completing authentication/i)).toBeInTheDocument();
    expect(screen.getByText(/please wait/i)).toBeInTheDocument();
  });
});
