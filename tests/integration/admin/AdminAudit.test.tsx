import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminAudit from '@/pages/admin/AdminAudit';

import { AuthProvider } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ 
  apiFetch: vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: [] }) }) 
}));

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <AuthProvider>
      <BrowserRouter>
        {ui}
      </BrowserRouter>
    </AuthProvider>
  );
};

describe('AdminAudit Component Integration', () => {
  it('renders audit logs table', async () => {
    // Basic render test
    renderWithProviders(<AdminAudit />);

    // Check if table headers are visible
    expect(screen.getByText('Timestamp')).toBeInTheDocument();
    expect(screen.getByText('Actor')).toBeInTheDocument();
    expect(screen.getByText('Target')).toBeInTheDocument();
    expect(screen.getByText('Level')).toBeInTheDocument();
  });
});
