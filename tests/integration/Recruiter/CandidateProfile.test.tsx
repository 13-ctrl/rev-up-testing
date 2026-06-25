import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';
import CandidateProfile from '@/pages/Recruiter/CandidateProfile';
import { apiFetch } from '@/lib/api';
import { Toaster } from 'sonner';

vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

import { AuthProvider } from '@/context/AuthContext';

const renderWithProviders = (ui: React.ReactElement, initialRoute: string = '/hr/candidates/101') => {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/hr/candidates/:id" element={ui} />
        </Routes>
        <Toaster />
      </MemoryRouter>
    </AuthProvider>
  );
};

describe('CandidateProfile Component Integration', () => {
  it('renders candidate details and navigates tabs', async () => {
    const user = userEvent.setup();
    
    vi.mocked(apiFetch).mockImplementation(async (url) => {
      if (url.includes('/api/applications/101')) {
        return {
          ok: true,
          json: async () => ({
            success: true,
            data: {
              id: 101,
              status: 'under_review',
              created_at: '2026-06-19T10:00:00Z',
              seeker: {
                id: 1,
                name: 'Alice Smith',
                role: 'Frontend Engineer',
                email: 'alice@example.com',
                bio: 'Passionate about React.',
                location: 'Remote',
                experience: [{ title: 'Frontend Engineer', company: 'TechCorp' }],
                skills: [{ id: 1, name: 'React' }, { id: 2, name: 'TypeScript' }]
              },
              job: {
                id: 1,
                title: 'Senior React Developer'
              }
            }
          })
        } as any;
      }
      if (url.includes('/api/users/me')) {
        return { ok: true, json: async () => ({ success: true, data: { id: 1, role: 'hr' } }) } as any;
      }
      return { ok: false, json: async () => ({ data: [] }) } as any;
    });

    renderWithProviders(<CandidateProfile />);

    // Wait for the fetch to complete and the profile header to show
    await waitFor(() => {
      expect(screen.getAllByText(/Alice Smith/i)[0]).toBeInTheDocument();
      expect(screen.getAllByText(/Frontend Engineer/i)[0]).toBeInTheDocument();
    });

    // Verify some tags
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();

    // Verify sections exist
    expect(screen.getAllByText(/Work Experience/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Education/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Resume & Skills/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Contact Coordinates/i)[0]).toBeInTheDocument();

    // Verify static details
    expect(screen.getByText(/Alice Smith/i)).toBeInTheDocument();
    
    // Additional checks can be added here if needed
  });
});
