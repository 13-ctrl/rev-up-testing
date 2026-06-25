import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CompleteProfile from '@/pages/CompleteProfile';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <MemoryRouter>
      <AuthProvider>
        {ui}
        <Toaster />
      </AuthProvider>
    </MemoryRouter>
  );
};

describe('CompleteProfile Component Integration', () => {
  it('has disabled submit button initially', () => {
    renderWithProviders(<CompleteProfile />);

    const submitBtn = screen.getByRole('button', { name: /continue/i });
    expect(submitBtn).toBeDisabled();
  });

  it('submits successfully for Job Seeker', async () => {
    const user = userEvent.setup();
    
    // Setup a successful mock response
    vi.mocked(apiFetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Profile completed' })
    } as any);

    renderWithProviders(<CompleteProfile />);

    // Click Job Seeker role
    const seekerBtn = screen.getByRole('button', { name: /job seeker/i });
    await user.click(seekerBtn);

    // Continue button should be enabled
    const submitBtn = screen.getByRole('button', { name: /continue/i });
    expect(submitBtn).not.toBeDisabled();

    // Click Continue
    await user.click(submitBtn);

    // Wait for the API to be called correctly
    await waitFor(() => {
      expect(apiFetch).toHaveBeenCalledWith('/api/auth/complete-profile', {
        method: 'POST',
        body: JSON.stringify({ role: 'seeker' })
      });
    });

    // Success toast
    expect(await screen.findByText('Profile completed! Welcome to Revup.')).toBeInTheDocument();
  });
});
