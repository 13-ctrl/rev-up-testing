import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import JobDetails from '@/pages/Seeker/JobDetails';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockJob = {
  data: {
    id: 42,
    title: 'Full Stack Developer',
    description: 'Build amazing web apps.',
    location: 'Remote',
    job_type: 'Full-time',
    salary_range: '$100k - $140k',
    status: 'open',
    created_at: '2025-05-01',
    company: { id: 1, name: 'TechCorp', industry: 'Software', website: 'https://techcorp.io' },
    skills: [{ id: 1, name: 'React' }, { id: 2, name: 'Node.js' }],
  },
};

describe('JobDetails Component Integration', () => {
  it('renders job details after loading', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockJob,
    } as any);

    render(
      <MemoryRouter initialEntries={['/dashboard/jobs/42']}>
        <Routes>
          <Route path="/dashboard/jobs/:id" element={<JobDetails />} />
        </Routes>
      </MemoryRouter>
    );

    // Wait for title
    expect(await screen.findByText('Full Stack Developer')).toBeInTheDocument();

    // Company info
    const companyNames = screen.getAllByText('TechCorp');
    expect(companyNames.length).toBeGreaterThan(0);

    // Meta pills
    expect(screen.getByText('Remote')).toBeInTheDocument();
    expect(screen.getByText('Full-time')).toBeInTheDocument();
    expect(screen.getByText('$100k - $140k')).toBeInTheDocument();

    // Skills
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Node.js')).toBeInTheDocument();

    // Apply button
    expect(screen.getByRole('button', { name: /apply now/i })).toBeInTheDocument();
  });
});
