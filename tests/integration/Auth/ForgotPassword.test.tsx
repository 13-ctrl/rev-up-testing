import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import ForgotPassword from '@/pages/ForgotPassword';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {ui}
      <Toaster />
    </BrowserRouter>
  );
};

describe('ForgotPassword Component Integration', () => {
  it('does not submit when email is empty', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ForgotPassword />);

    // Click submit without filling email
    const submitBtn = screen.getByRole('button', { name: /send reset link/i });
    await user.click(submitBtn);

    // API should not be called because input is required
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('submits successfully and shows toast message', async () => {
    const user = userEvent.setup();
    
    // Setup a successful mock response
    vi.mocked(apiFetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Success' })
    } as any);

    renderWithProviders(<ForgotPassword />);

    // Type email
    await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
    
    // Submit
    const submitBtn = screen.getByRole('button', { name: /send reset link/i });
    await user.click(submitBtn);

    // Wait for the API to be called correctly
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: 'test@example.com' })
      });
    });

    // Check if toast was shown (by checking the text in the document)
    expect(await screen.findByText('If that email exists, a reset link has been sent.')).toBeInTheDocument();
  });
});
