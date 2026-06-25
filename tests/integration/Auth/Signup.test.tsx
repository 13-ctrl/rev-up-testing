import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Signup from '@/pages/Signup';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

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

describe('Signup Component Integration', () => {
  it('shows validation errors on empty submission without calling API', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Signup />);

    // Click submit without filling anything out
    const submitBtn = screen.getByRole('button', { name: /^create account$/i });
    await user.click(submitBtn);

    // Assert that local state validation shows errors correctly
    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
    
    // Ensure the API was never called due to validation failures
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('submits successfully for Job Seeker with valid inputs via apiFetch', async () => {
    const user = userEvent.setup();
    
    // Setup a successful mock response for the API call
    vi.mocked(apiFetch).mockResolvedValueOnce({
      status: 201,
      json: async () => ({ token: 'mock-jwt-token', data: { token: 'mock-jwt-token' } })
    } as any);

    renderWithProviders(<Signup />);

    // User types in inputs
    await user.type(screen.getByLabelText(/full name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'SecurePass123!');
    
    // User submits the form
    const submitBtn = screen.getByRole('button', { name: /^create account$/i });
    await user.click(submitBtn);

    // Wait for the API to be called with correct validated data
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'John Doe',
          email: 'test@example.com',
          password: 'SecurePass123!',
          role: 'seeker'
        })
      });
    });
  });
});
