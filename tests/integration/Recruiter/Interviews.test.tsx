import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Interviews from '@/pages/Recruiter/Interviews';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));
vi.mock('@/components/ui/datetime-picker', () => ({
  DateTimePicker: () => <input data-testid="datetime-picker" />,
}));

const mockOkJson = (data: any) => ({ ok: true, status: 200, json: async () => data } as any);

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('Interviews Component Integration', () => {
  it('renders heading, stats, and schedule view', async () => {
    vi.mocked(apiFetch).mockResolvedValue(
      mockOkJson({
        success: true,
        data: [
          {
            id: 1,
            scheduled_at: new Date(Date.now() + 86400000).toISOString(),
            status: 'confirmed',
            interview: { id: 10, track: 'Frontend', total_score: 85, status: 'passed' },
            seeker: { id: 3, name: 'Alice Johnson', email: 'alice@test.com' },
          },
        ],
      })
    );

    renderWithProviders(<Interviews />);

    expect(await screen.findByText('Interview Schedule')).toBeInTheDocument();
    expect(screen.getByText('Total Scheduled')).toBeInTheDocument();
    expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0);
    expect(screen.getByText('Calendar Grid')).toBeInTheDocument();
  });
});
