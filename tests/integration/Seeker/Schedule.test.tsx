import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Schedule from '@/pages/Seeker/Schedule';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('Schedule Component Integration', () => {
  it('renders heading, stats, and calendar view when loaded with data', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          {
            id: 1,
            scheduled_at: new Date(Date.now() + 86400000).toISOString(), // tomorrow
            status: 'confirmed',
            interview: { id: 10, track: 'Frontend', total_score: 80, status: 'pending' },
            recruiter: { id: 5, name: 'Jane Smith', email: 'jane@acme.com' },
          },
        ],
      }),
    } as any);

    renderWithProviders(<Schedule />);

    // Heading
    expect(await screen.findByText('Your Interview Schedule')).toBeInTheDocument();

    // Stats
    expect(screen.getByText('Total Scheduled')).toBeInTheDocument();
    expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0);
    expect(screen.getByText('Pending Response')).toBeInTheDocument();

    // Filter buttons
    expect(screen.getByText('All Schedules')).toBeInTheDocument();
    expect(screen.getAllByText('Cancelled').length).toBeGreaterThan(0);

    // View toggles
    expect(screen.getByText('Calendar Grid')).toBeInTheDocument();
    expect(screen.getByText('Timeline Grid')).toBeInTheDocument();
  });
});
