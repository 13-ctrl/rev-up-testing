import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminHome from '@/pages/admin/AdminHome';
import { apiFetch } from '@/lib/api';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));
vi.mock('@/components/AnimatedCounter', () => ({
  default: ({ value }: { value: any }) => <span>{value}</span>,
}));

const mockOkJson = (data: any) => ({ ok: true, status: 200, json: async () => data } as any);

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter><AuthProvider>{ui}</AuthProvider></BrowserRouter>);

describe('AdminHome Component Integration', () => {
  it('renders dashboard metrics and quick stats cards', async () => {
    vi.mocked(apiFetch).mockImplementation(async (url: string) => {
      if (url.includes('/api/admin/stats')) {
        return mockOkJson({
          success: true,
          data: {
            total_users: 100,
            total_seekers: 60,
            total_recruiters: 30,
            total_companies: 15,
            total_jobs: 50,
            total_applications: 200,
          },
        });
      }
      return mockOkJson({ data: [] });
    });

    renderWithProviders(<AdminHome />);

    expect(await screen.findByText(/Recent Activity/i)).toBeInTheDocument();
    
    // Check for specific stats blocks/text
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('Companies')).toBeInTheDocument();
    expect(screen.getByText('Active Jobs')).toBeInTheDocument();
    expect(screen.getByText('Health')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });
});
