import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Settings from '@/pages/Seeker/Settings';
import { AuthProvider } from '@/context/AuthContext';

// Mock next-themes
vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'dark', setTheme: vi.fn() }),
}));

// Mock SecuritySection to isolate this test
vi.mock('@/components/SecuritySection', () => ({
  default: () => <div data-testid="security-section">Security</div>,
}));

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <BrowserRouter>
      <AuthProvider>{ui}</AuthProvider>
    </BrowserRouter>
  );

describe('Seeker Settings Component Integration', () => {
  it('renders all settings sections', () => {
    renderWithProviders(<Settings />);

    // Notification settings
    expect(screen.getByText('Email notifications')).toBeInTheDocument();
    expect(screen.getByText('Job alerts')).toBeInTheDocument();
    expect(screen.getByText('Interview reminders')).toBeInTheDocument();

    // Privacy section
    expect(screen.getByText('Profile visibility')).toBeInTheDocument();
    expect(screen.getByText('Show email')).toBeInTheDocument();

    // Preferences
    expect(screen.getByText('Dark mode')).toBeInTheDocument();
    expect(screen.getByText('Language')).toBeInTheDocument();

    // Danger zone
    expect(screen.getByText('Danger Zone')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete account/i })).toBeInTheDocument();
  });
});
