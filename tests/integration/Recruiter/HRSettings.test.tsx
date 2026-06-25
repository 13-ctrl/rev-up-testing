import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import HRSettings from '@/pages/Recruiter/HRSettings';

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'dark', setTheme: vi.fn() }),
}));
vi.mock('@/components/SecuritySection', () => ({
  default: () => <div data-testid="security-section">Security</div>,
}));
vi.mock('@/components/rec-dashboard/CompanyProfileSection', () => ({
  default: () => <div data-testid="company-section">Company</div>,
}));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('HRSettings Component Integration', () => {
  it('renders settings sections', () => {
    renderWithProviders(<HRSettings />);

    // Section headings
    expect(screen.getByText('Company Settings')).toBeInTheDocument();
    expect(screen.getAllByText('Profile').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Notifications').length).toBeGreaterThan(0);
    expect(screen.getByText('Integrations')).toBeInTheDocument();
  });
});
