import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import JobPostings from '@/pages/Recruiter/JobPostings';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const mockPostings = [
  {
    id: 1,
    title: 'Senior React Developer',
    status: 'open',
    location: 'Remote',
    job_type: 'Full-time',
    createdAt: new Date().toISOString()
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

describe('JobPostings Component Integration', () => {
  it('renders job postings successfully after loading', async () => {
    // Setup mock responses for the initial fetch
    vi.mocked(apiFetch).mockImplementation((url) => {
      if (url === '/api/jobs/my-postings') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: mockPostings })
        } as any);
      }
      if (url === '/api/companies/my-company') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: { name: 'Acme Corp' } })
        } as any);
      }
      // Fallback for applicants fetch inside useEffect
      return Promise.resolve({
        ok: true,
        json: async () => ({ data: [] })
      } as any);
    });

    renderWithProviders(<JobPostings />);

    // Initially should show loading state
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    // Wait for the mock job to appear
    expect(await screen.findByText('Senior React Developer')).toBeInTheDocument();
  });

  it('opens the Create Job modal when clicking Post Job', async () => {
    const user = userEvent.setup();
    
    vi.mocked(apiFetch).mockImplementation(() => Promise.resolve({
      ok: true,
      json: async () => ({ data: [] })
    } as any));

    renderWithProviders(<JobPostings />);

    // Wait for loading to finish
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    // Find and click the Post Job button
    const postJobBtn = screen.getByRole('button', { name: /post job/i });
    await user.click(postJobBtn);

    // Assert that the modal is opened (looks for text typically in CreateJobModal)
    // CreateJobModal likely has a header like "Create New Job" or similar.
    // Let's check for generic modal text.
    expect(await screen.findByText(/create new job/i)).toBeInTheDocument();
  });
});
