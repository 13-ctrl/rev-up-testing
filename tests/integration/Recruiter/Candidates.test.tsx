import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Candidates from '@/pages/Recruiter/Candidates';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const mockCandidates = [
  {
    id: 1,
    name: 'Alice Smith',
    role: 'Frontend Engineer',
    email: 'alice@example.com',
    application_id: 101,
    application_status: 'applied',
    skills: [{ id: 1, name: 'React' }],
    appliedJobs: [{ id: 1, title: 'Senior React Developer' }]
  }
];

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {ui}
      <Toaster />
    </BrowserRouter>
  );
};

describe('Candidates Component Integration', () => {
  it('renders initial state and fetches candidates on search', async () => {
    const user = userEvent.setup();
    
    // Mock the global candidates search
    vi.mocked(apiFetch).mockImplementation(async (url) => {
      if (url === '/api/jobs/my-postings') {
        return {
          ok: true,
          json: async () => ({ data: [{ id: 1, title: 'Senior React Developer' }] })
        } as any;
      }
      if (url.includes('/api/applications/job/1')) {
        return {
          ok: true,
          json: async () => ({
            data: [
              {
                id: 101,
                status: 'applied',
                seeker: {
                  id: 1,
                  name: 'Alice Smith',
                  role: 'Frontend Engineer',
                  email: 'alice@example.com',
                  skills: [{ id: 1, name: 'React' }]
                }
              }
            ]
          })
        } as any;
      }
      return { ok: true, json: async () => ({ data: [] }) } as any;
    });

    renderWithProviders(<Candidates />);

    // Initial fetch happens on mount, so it might say 'Searching...' or show candidates directly
    // Wait for the initial fetch to settle before typing
    await waitFor(() => {
      expect(screen.queryByText(/Searching/i)).not.toBeInTheDocument();
    });

    // Type in the search box
    const searchInput = screen.getByPlaceholderText(/search by name, role, or skills/i);
    await user.type(searchInput, 'Alice');

    // Wait for the debounce and fetch to complete
    await waitFor(() => {
      expect(screen.getByText('Alice Smith')).toBeInTheDocument();
      expect(screen.getByText('Frontend Engineer')).toBeInTheDocument();
    });
  });
});
