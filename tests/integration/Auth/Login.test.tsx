import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Login from '@/pages/Login';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';

// Mock the API wrapper so we don't make real network requests during integration testing
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

// Helper to wrap components in context providers needed for the app
const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {ui}
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Login Component Integration', () => {
  it('shows validation error on empty submission without calling API', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Login />);

    // Click submit without filling anything out
    const submitBtn = screen.getByRole('button', { name: /^log in$/i });
    await user.click(submitBtn);

    // Assert that local state validation shows errors correctly
    expect(await screen.findByText(/email and password are required/i)).toBeInTheDocument();
    
    // Ensure the API was never called due to validation failures
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('submits successfully with valid inputs via apiFetch', async () => {
    const user = userEvent.setup();
    
    // Setup a successful mock response for the API call
    vi.mocked(apiFetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ token: 'mock-jwt-token', user: { role: 'seeker' } })
    } as any);

    renderWithProviders(<Login />);

    // 1. User types in inputs
    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'SecurePass123!');
    
    // 2. User submits the form
    const submitBtn = screen.getByRole('button', { name: /^log in$/i });
    await user.click(submitBtn);

    // 3. Wait for the API to be called with correct validated data
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'test@example.com', password: 'SecurePass123!' })
      });
    });
  });
});
