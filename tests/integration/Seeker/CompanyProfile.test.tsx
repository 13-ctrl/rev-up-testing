import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CompanyProfile from '@/pages/Seeker/CompanyProfile';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockCompany = {
  data: {
    id: 1,
    name: 'Innovate Labs',
    description: 'We build the future of AI.',
    location: 'San Francisco, CA',
    industry: 'AI / ML',
    website: 'https://innovatelabs.io',
    jobs: [
      { id: 10, title: 'ML Engineer', location: 'Remote', job_type: 'Full-time', salary_range: '$150k+' },
    ],
  },
};

describe('CompanyProfile Component Integration', () => {
  it('renders company info and open positions', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockCompany,
    } as any);

    render(
      <MemoryRouter initialEntries={['/dashboard/companies/1']}>
        <Routes>
          <Route path="/dashboard/companies/:id" element={<CompanyProfile />} />
        </Routes>
      </MemoryRouter>
    );

    // Company name (appears in heading and "About" section)
    const companyNames = await screen.findAllByText(/Innovate Labs/);
    expect(companyNames.length).toBeGreaterThan(0);

    // Details
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument();
    expect(screen.getAllByText('AI / ML').length).toBeGreaterThan(0);
    expect(screen.getByText('We build the future of AI.')).toBeInTheDocument();

    // Open positions heading
    expect(screen.getByText('Open Positions')).toBeInTheDocument();
    expect(screen.getByText('ML Engineer')).toBeInTheDocument();
  });
});
