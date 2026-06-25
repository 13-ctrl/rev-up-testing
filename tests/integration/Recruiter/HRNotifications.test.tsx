import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import HRNotifications from '@/pages/Recruiter/HRNotifications';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('HRNotifications Component Integration', () => {
  it('renders notification list with filter tabs', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          { id: 1, type: 'application', title: 'New Application', message: 'John applied for React Dev', is_read: false, createdAt: new Date().toISOString() },
          { id: 2, type: 'interview', title: 'Interview Update', message: 'Interview completed', is_read: true, createdAt: new Date().toISOString() },
        ],
      }),
    } as any);

    renderWithProviders(<HRNotifications />);

    // Heading
    expect(await screen.findByText('New Application')).toBeInTheDocument();
    expect(screen.getByText('Interview Update')).toBeInTheDocument();

    // Filter tabs
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Applications')).toBeInTheDocument();
  });
});
