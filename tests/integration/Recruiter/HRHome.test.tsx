import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import HRHome from '@/pages/Recruiter/HRHome';
import { apiFetch } from '@/lib/api';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));
vi.mock('@/components/rec-dashboard/InterviewSchedule', () => ({
  default: () => <div data-testid="interview-schedule">Schedule</div>,
}));
vi.mock('@/components/rec-dashboard/CandidateCard', () => ({
  default: ({ name }: { name: string }) => <div data-testid="candidate-card">{name}</div>,
}));
vi.mock('@/components/AnimatedCounter', () => ({
  default: ({ value }: { value: any }) => <span>{value}</span>,
}));

const mockOkJson = (data: any) => ({ ok: true, status: 200, json: async () => data } as any);

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter><AuthProvider>{ui}</AuthProvider></BrowserRouter>);

describe('HRHome Component Integration', () => {
  it('renders welcome message and stats cards', async () => {
    vi.mocked(apiFetch).mockImplementation(async (url: string) => {
      if (url.includes('/api/companies/stats')) return mockOkJson({ data: { total_jobs: 5, total_applications: 20 } });
      if (url.includes('/api/schedule')) return mockOkJson({ data: [] });
      if (url.includes('/api/jobs/my-postings')) return mockOkJson({ data: [] });
      if (url.includes('/api/analytics/applications')) return mockOkJson({ data: { by_status: { applied: 10, shortlisted: 5, rejected: 3, hired: 2 } } });
      return mockOkJson({ data: [] });
    });

    renderWithProviders(<HRHome />);

    expect(await screen.findByText(/welcome back/i)).toBeInTheDocument();
    expect(screen.getByText('Total Candidates')).toBeInTheDocument();
    expect(screen.getByText('Active Job Posts')).toBeInTheDocument();
    expect(screen.getByText('Interviews Today')).toBeInTheDocument();
    expect(screen.getByText('Top Candidates')).toBeInTheDocument();
  });
});
