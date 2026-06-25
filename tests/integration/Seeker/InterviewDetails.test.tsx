import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import InterviewDetails from '@/pages/Seeker/InterviewDetails';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

import { AuthProvider } from '@/context/AuthContext';

const renderWithProviders = (ui: React.ReactElement, initialRoute: string = '/dashboard/interviews/int_123') => {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/dashboard/interviews/:id" element={ui} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
};

describe('InterviewDetails Component Integration', () => {
  it('renders interview feedback and score', async () => {
    
    vi.mocked(apiFetch).mockImplementation(async (url) => {
      if (url.includes('/api/interview/my-history')) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              id: 1,
              status: 'completed',
              createdAt: '2026-06-19T10:00:00Z',
              report: {
                final_score: 85,
                summary: 'Great performance.',
                question_evaluations: []
              }
            }
          })
        } as any;
      }
      return { ok: true, json: async () => ({ success: true, data: { id: 1, role: 'seeker' } }) } as any;
    });

    renderWithProviders(<InterviewDetails />);

    // Wait for fetch to complete
    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument(); // Overall score
      expect(screen.getByText('Great performance.')).toBeInTheDocument();
    });
  });
});
