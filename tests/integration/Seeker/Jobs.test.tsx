import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Jobs from '@/pages/Seeker/Jobs';
import { apiFetch } from '@/lib/api';
import { Toaster } from '@/components/ui/toaster';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const mockRecommendedJobs = [
  {
    job: {
      id: 1,
      title: 'Senior Frontend Engineer',
      company: { id: 1, name: 'Tech Corp' },
      location: 'Remote',
      salary_range: '$120k - $150k',
      job_type: 'Full-time'
    },
    score: 95
  }
];

const mockSavedJobs = [
  {
    job: {
      id: 2,
      title: 'Backend Developer',
      company: { id: 2, name: 'Data Systems' },
      location: 'New York',
      salary_range: '$100k - $130k',
      job_type: 'Full-time'
    }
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

describe('Jobs Component Integration', () => {
  it('renders recommended jobs by default', async () => {
    vi.mocked(apiFetch).mockImplementation((url) => {
      if (url === '/api/jobs/recommended') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: mockRecommendedJobs })
        } as any);
      }
      return Promise.resolve({ ok: true, json: async () => ({ data: [] }) } as any);
    });

    renderWithProviders(<Jobs />);

    // Wait for the recommended job to appear
    await waitFor(() => {
      expect(screen.getByText('Senior Frontend Engineer')).toBeInTheDocument();
      expect(screen.getByText('Tech Corp')).toBeInTheDocument();
    });
  });

  it('fetches saved jobs when Saved tab is clicked', async () => {
    const user = userEvent.setup();
    
    vi.mocked(apiFetch).mockImplementation((url) => {
      if (url === '/api/jobs/recommended') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: mockRecommendedJobs })
        } as any);
      }
      if (url === '/api/users/saved-jobs') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: mockSavedJobs })
        } as any);
      }
      return Promise.resolve({ ok: true, json: async () => ({ data: [] }) } as any);
    });

    renderWithProviders(<Jobs />);

    // Click Saved tab
    const savedTab = screen.getByRole('button', { name: /saved/i });
    await user.click(savedTab);

    // Wait for saved jobs to appear
    await waitFor(() => {
      expect(screen.getByText('Backend Developer')).toBeInTheDocument();
      expect(screen.getByText('Data Systems')).toBeInTheDocument();
    });
  });
});
