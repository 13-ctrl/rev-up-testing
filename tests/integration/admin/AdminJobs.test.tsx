import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminJobs from '@/pages/admin/AdminJobs';
import { apiFetch } from '@/lib/api';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

// Mock sonner toast (used directly in AdminJobs)
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockJobsResponse = {
  data: [
    {
      id: 1,
      title: 'Backend Engineer',
      location: 'San Francisco',
      salary_range: '$130k - $170k',
      job_type: 'Full-time',
      status: 'open',
      created_at: '2025-05-01',
      company: { id: 1, name: 'Acme Inc' },
      skills: [{ id: 1, name: 'Node.js' }, { id: 2, name: 'PostgreSQL' }],
      applications_count: 12,
    },
    {
      id: 2,
      title: 'UX Designer',
      location: 'Remote',
      salary_range: '$90k - $120k',
      job_type: 'Contract',
      status: 'closed',
      created_at: '2025-02-20',
      company: { id: 2, name: 'DesignCo' },
      skills: [{ id: 3, name: 'Figma' }],
      applications_count: 5,
    },
  ],
};

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {ui}
    </BrowserRouter>
  );
};

describe('AdminJobs Component Integration', () => {
  it('renders job cards after loading', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => mockJobsResponse,
    } as any);

    renderWithProviders(<AdminJobs />);

    // Wait for the first job card to render
    expect(await screen.findByText('Backend Engineer')).toBeInTheDocument();
    expect(screen.getByText('UX Designer')).toBeInTheDocument();

    // Company names visible
    expect(screen.getByText('Acme Inc')).toBeInTheDocument();
    expect(screen.getByText('DesignCo')).toBeInTheDocument();

    // Skills rendered
    expect(screen.getByText('Node.js')).toBeInTheDocument();
    expect(screen.getByText('Figma')).toBeInTheDocument();

    // Job count
    expect(screen.getByText(/2 jobs/)).toBeInTheDocument();
  });

  it('filters jobs by client-side search', async () => {
    const user = userEvent.setup();

    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => mockJobsResponse,
    } as any);

    renderWithProviders(<AdminJobs />);

    // Wait for jobs to load
    expect(await screen.findByText('Backend Engineer')).toBeInTheDocument();

    // Search for "designer"
    const searchInput = screen.getByPlaceholderText(/search by title, company, or location/i);
    await user.type(searchInput, 'designer');

    // Only UX Designer should remain
    await waitFor(() => {
      expect(screen.getByText('UX Designer')).toBeInTheDocument();
      expect(screen.queryByText('Backend Engineer')).not.toBeInTheDocument();
    });

    // Count should update
    expect(screen.getByText(/1 job$/)).toBeInTheDocument();
  });

  it('renders status filter buttons', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => mockJobsResponse,
    } as any);

    renderWithProviders(<AdminJobs />);

    // Wait for loading
    expect(await screen.findByText('Backend Engineer')).toBeInTheDocument();

    // Filter buttons should be present with counts
    expect(screen.getByRole('button', { name: /all/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /closed/i })).toBeInTheDocument();
  });
});
