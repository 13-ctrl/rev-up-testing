import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminAnalytics from '@/pages/admin/AdminAnalytics';

import { AuthProvider } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ 
  apiFetch: vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: [] }) }) 
}));

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.ResizeObserver = ResizeObserver;

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <AuthProvider>
      <BrowserRouter>
        {ui}
      </BrowserRouter>
    </AuthProvider>
  );
};

describe('AdminAnalytics Component Integration', () => {
  it('renders analytics metrics and charts', async () => {
    // Basic render test
    renderWithProviders(<AdminAnalytics />);

    // Check if main heading is visible (Platform Overview is static so getByText is fine)
    expect(screen.getByText('Platform Overview')).toBeInTheDocument();

    // Check if the mock metrics are rendered (e.g. Total Users)
    await waitFor(() => {
      expect(screen.getByText('Total Users')).toBeInTheDocument();
    }, { timeout: 3000 });
    expect(screen.getAllByText('Total Jobs')[0]).toBeInTheDocument();
  });
});
