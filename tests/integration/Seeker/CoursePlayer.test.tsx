import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CoursePlayer from '@/pages/Seeker/CoursePlayer';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

import { AuthProvider } from '@/context/AuthContext';

const renderWithProviders = (ui: React.ReactElement, initialRoute: string = '/dashboard/learning/1') => {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/dashboard/learning/:id" element={ui} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
};

describe('CoursePlayer Component Integration', () => {
  it('renders course details and curriculum', async () => {
    
    vi.mocked(apiFetch).mockImplementation(async (url) => {
      if (url.includes('/api/courses/1')) {
        return {
          ok: true,
          json: async () => ({
            data: {
              id: 1,
              title: 'React Fundamentals',
              description: 'Learn React basics.',
              lessons: [
                {
                  id: 1,
                  title: 'What is React?',
                  youtube_url: 'https://youtube.com/watch?v=123',
                  duration_minutes: 5,
                  order: 1
                }
              ]
            }
          })
        } as any;
      }
      return { ok: true, json: async () => ({ data: [] }) } as any;
    });

    renderWithProviders(<CoursePlayer />);

    // Wait for fetch to complete
    await waitFor(() => {
      expect(screen.getAllByText(/React Fundamentals/i)[0]).toBeInTheDocument();
      expect(screen.getAllByText(/What is React\?/i)[0]).toBeInTheDocument();
    });
  });
});
