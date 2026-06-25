import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminSettings from '@/pages/admin/AdminSettings';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'dark', setTheme: vi.fn() }),
}));

vi.mock('@/components/SecuritySection', () => ({
  default: () => <div data-testid="security-section">Security</div>,
}));

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter><AuthProvider>{ui}</AuthProvider></BrowserRouter>);

describe('AdminSettings Component Integration', () => {
  it('renders settings layout', () => {
    renderWithProviders(<AdminSettings />);
    expect(screen.getByText('Platform')).toBeInTheDocument();
    expect(screen.getByText('Moderation')).toBeInTheDocument();
  });
});
