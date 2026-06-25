import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Learning from '@/pages/Seeker/Learning';
import { apiFetch } from '@/lib/api';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockOkJson = (data: any) => ({
  ok: true,
  status: 200,
  json: async () => data,
} as any);

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <BrowserRouter>
      <AuthProvider>{ui}</AuthProvider>
    </BrowserRouter>
  );

describe('Learning Component Integration', () => {
  it('renders stats cards and explore tab with courses', async () => {
    vi.mocked(apiFetch).mockImplementation(async (url: string) => {
      if (typeof url === 'string' && url.includes('/api/courses/my-enrollments')) {
        return mockOkJson({ data: [] });
      }
      if (typeof url === 'string' && url.includes('/api/interview/my-history')) {
        return mockOkJson({ data: [] });
      }
      if (typeof url === 'string' && url.match(/\/api\/courses\/\d+/)) {
        return mockOkJson({ data: { id: 1, title: 'React Mastery', lessons: [] } });
      }
      if (typeof url === 'string' && url.includes('/api/courses')) {
        return mockOkJson({
          data: [
            { id: 1, title: 'React Mastery', description: 'Learn React deeply', level: 'intermediate', status: 'active', category: 'Frontend' },
          ],
          total: 1,
        });
      }
      return mockOkJson({ data: [] });
    });

    renderWithProviders(<Learning />);

    // Stats cards
    expect(await screen.findByText('Available Courses')).toBeInTheDocument();
    expect(screen.getByText('Lessons Done')).toBeInTheDocument();
    expect(screen.getAllByText('Achievements').length).toBeGreaterThan(0);
    expect(screen.getByText('Overall Progress')).toBeInTheDocument();

    // Tabs
    expect(screen.getByRole('tab', { name: /explore/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /my courses/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /skills/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /achievements/i })).toBeInTheDocument();

    // Course card
    expect(await screen.findByText('React Mastery')).toBeInTheDocument();
  });
});
