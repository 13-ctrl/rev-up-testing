import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import DashboardHome from '@/pages/Seeker/DashboardHome';
import { apiFetch } from '@/lib/api';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

// Mock sub-components to isolate the page
vi.mock('@/components/seeker-dashboard/UpcomingInterviews', () => ({
  default: () => <div data-testid="upcoming-interviews">Upcoming Interviews</div>,
}));

const mockOkJson = (data: any) => ({
  ok: true,
  status: 200,
  json: async () => data,
} as any);

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <BrowserRouter>
      <AuthProvider>{ui}</AuthProvider>
    </BrowserRouter>
  );

describe('DashboardHome Component Integration', () => {
  it('renders welcome message and stats cards', async () => {
    vi.mocked(apiFetch).mockImplementation(async (url: string) => {
      if (url.includes('/api/jobs/recommended')) {
        return mockOkJson({ data: [{ job: { id: 1, title: 'React Dev', company: 'Acme' }, score: 85 }] });
      }
      if (url.includes('/api/applications/my-applications')) {
        return mockOkJson({ data: [{ id: 1 }, { id: 2 }] });
      }
      if (url.includes('/api/schedule/my-schedule')) {
        return mockOkJson({ data: [] });
      }
      if (url.includes('/api/courses/my-enrollments')) {
        return mockOkJson({ data: [{ id: 1 }] });
      }
      if (url.includes('/api/interview/my-history')) {
        return mockOkJson({ data: [{ id: 1, status: 'passed' }] });
      }
      return mockOkJson({ data: [] });
    });

    renderWithProviders(<DashboardHome />);

    // Welcome message
    expect(await screen.findByText(/welcome back/i)).toBeInTheDocument();

    // Stats cards
    expect(screen.getByText('Job Applications')).toBeInTheDocument();
    expect(screen.getByText('Interviews Scheduled')).toBeInTheDocument();
    expect(screen.getByText('Enrolled Courses')).toBeInTheDocument();
    expect(screen.getByText('AI Interviews Passed')).toBeInTheDocument();

    // Quick actions
    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
    expect(screen.getByText('Update Resume')).toBeInTheDocument();
  });
});
