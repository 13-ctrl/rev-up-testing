import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Analytics from '@/pages/Recruiter/Analytics';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));
vi.mock('@/components/AnimatedCounter', () => ({
  default: ({ value }: { value: any }) => <span>{value}</span>,
}));

// recharts needs ResizeObserver in jsdom
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });

const mockOkJson = (data: any) => ({ ok: true, status: 200, json: async () => data } as any);

describe('Analytics Component Integration', () => {
  it('renders heading and metric cards', async () => {
    vi.mocked(apiFetch).mockImplementation(async (url: string) => {
      if (url.includes('/api/analytics/jobs'))
        return mockOkJson({ data: { total_jobs: 4, open_jobs: 3, closed_jobs: 1, jobs: [] } });
      if (url.includes('/api/analytics/applications'))
        return mockOkJson({ data: { total: 50, by_status: { applied: 30, shortlisted: 10, rejected: 5, hired: 5 }, over_time: [], top_jobs: [] } });
      return mockOkJson({ data: [] });
    });

    render(<BrowserRouter><Analytics /></BrowserRouter>);

    expect(await screen.findByText('Hiring Analytics')).toBeInTheDocument();
    expect(screen.getByText(/total applications/i)).toBeInTheDocument();
    expect(screen.getByText(/applied.*pending review/i)).toBeInTheDocument();
    expect(screen.getByText(/shortlisted candidates/i)).toBeInTheDocument();
    expect(screen.getByText(/successfully hired/i)).toBeInTheDocument();

    // Days selector
    expect(screen.getByText('7 Days')).toBeInTheDocument();
    expect(screen.getByText('30 Days')).toBeInTheDocument();
    expect(screen.getByText('90 Days')).toBeInTheDocument();
  });
});
