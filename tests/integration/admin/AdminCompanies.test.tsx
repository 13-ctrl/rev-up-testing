import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminCompanies from '@/pages/admin/AdminCompanies';
import { apiFetch } from '@/lib/api';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockOkJson = (data: any) => ({ ok: true, status: 200, json: async () => data } as any);

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter><AuthProvider>{ui}</AuthProvider></BrowserRouter>);

describe('AdminCompanies Component Integration', () => {
  it('renders company list', async () => {
    vi.mocked(apiFetch).mockResolvedValue(
      mockOkJson({
        success: true,
        data: [
          {
            id: 1,
            name: 'Test Company 1',
            website: 'test1.com',
            location: 'Remote',
            status: 'verified',
          },
          {
            id: 2,
            name: 'Test Company 2',
            website: 'test2.com',
            location: 'New York',
            status: 'pending',
          },
        ],
      })
    );

    renderWithProviders(<AdminCompanies />);

    expect(await screen.findByText('Test Company 1')).toBeInTheDocument();
    expect(screen.getByText('Test Company 2')).toBeInTheDocument();
  });
});
