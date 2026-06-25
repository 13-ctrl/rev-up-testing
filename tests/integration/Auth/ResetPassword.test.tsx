import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ResetPassword from '@/pages/ResetPassword';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <MemoryRouter initialEntries={['/reset-password/mock-token']}>
      <Routes>
        <Route path="/reset-password/:token" element={ui} />
      </Routes>
      <Toaster />
    </MemoryRouter>
  );
};

describe('ResetPassword Component Integration', () => {
  it('shows validation errors when passwords do not match', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ResetPassword />);

    // Type passwords that don't match
    await user.type(screen.getByLabelText(/^new password$/i, { selector: 'input' }), 'SecurePass123!');
    await user.type(screen.getByLabelText(/^confirm new password$/i, { selector: 'input' }), 'DifferentPass123!');
    
    // Submit
    const submitBtn = screen.getByRole('button', { name: /reset password/i });
    await user.click(submitBtn);

    // Check error message
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    
    // Ensure API was not called
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('submits successfully and shows success screen', async () => {
    const user = userEvent.setup();
    
    // Setup a successful mock response
    vi.mocked(apiFetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Success' })
    } as any);

    renderWithProviders(<ResetPassword />);

    // Type matching valid passwords
    await user.type(screen.getByLabelText(/^new password$/i, { selector: 'input' }), 'SecurePass123!');
    await user.type(screen.getByLabelText(/^confirm new password$/i, { selector: 'input' }), 'SecurePass123!');
    
    // Submit
    const submitBtn = screen.getByRole('button', { name: /reset password/i });
    await user.click(submitBtn);

    // Wait for the API to be called correctly
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith('/api/auth/reset-password/mock-token', {
        method: 'PUT',
        body: JSON.stringify({ password: 'SecurePass123!' })
      });
    });

    // Check if success state is shown
    expect(await screen.findByText('Password Updated!')).toBeInTheDocument();
  });
});
