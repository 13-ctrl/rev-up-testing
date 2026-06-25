import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Notifications from '@/pages/Seeker/Notifications';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockNotifications = {
  data: [
    { id: 1, type: 'application', title: 'Application Received', message: 'Your application for React Dev was received.', is_read: false, createdAt: new Date().toISOString() },
    { id: 2, type: 'interview', title: 'Interview Scheduled', message: 'Your interview is on Friday.', is_read: true, createdAt: new Date().toISOString() },
  ],
};

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('Notifications Component Integration', () => {
  it('renders notification list with unread count', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => mockNotifications,
    } as any);

    renderWithProviders(<Notifications />);

    // Wait for notifications to load
    expect(await screen.findByText('Application Received')).toBeInTheDocument();
    expect(screen.getByText('Interview Scheduled')).toBeInTheDocument();

    // Unread count
    expect(screen.getByText(/1 unread notification/)).toBeInTheDocument();

    // Filter buttons
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Applications')).toBeInTheDocument();
    expect(screen.getByText('Interviews')).toBeInTheDocument();
    expect(screen.getByText('Unread')).toBeInTheDocument();

    // Mark All Read button (since there's 1 unread)
    expect(screen.getByText('Mark All Read')).toBeInTheDocument();
  });
});
