import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import ApplicationTracker from '@/pages/Seeker/ApplicationTracker';
import { apiFetch } from '@/lib/api';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const mockApplications = [
  {
    id: 1,
    status: 'shortlisted',
    createdAt: new Date().toISOString(),
    job: {
      id: 10,
      title: 'Senior Developer',
      company: { name: 'Tech Solutions' }
    }
  }
];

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

describe('ApplicationTracker Component Integration', () => {
  it('renders applications and handles shortlisted state', async () => {
    vi.mocked(apiFetch).mockImplementation((url) => {
      if (url === '/api/applications/my-applications') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: mockApplications })
        } as any);
      }
      return Promise.resolve({ ok: true, json: async () => ({}) } as any);
    });

    renderWithProviders(<ApplicationTracker />);

    // Wait for applications to load and render the shortlisted job
    expect(await screen.findByText('Tech Solutions')).toBeInTheDocument();
    const jobTitles = await screen.findAllByText('Senior Developer');
    expect(jobTitles.length).toBeGreaterThan(0);
    expect(await screen.findByText(/Shortlisted for AI Quiz Assessment/i)).toBeInTheDocument();

    // Check that the "Start Assessment" button is present
    expect(screen.getByRole('button', { name: /start assessment/i })).toBeInTheDocument();
  });
});
