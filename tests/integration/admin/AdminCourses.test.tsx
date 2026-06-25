import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminCourses from '@/pages/admin/AdminCourses';
import { apiFetch } from '@/lib/api';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const mockOkJson = (data: any) => ({ ok: true, status: 200, json: async () => data } as any);

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter><AuthProvider>{ui}</AuthProvider></BrowserRouter>);

describe('AdminCourses Component Integration', () => {
  it('renders course list', async () => {
    vi.mocked(apiFetch).mockResolvedValue(
      mockOkJson({
        success: true,
        data: [
          {
            id: 1,
            title: 'Test Course',
            description: 'A test course description',
            instructor: 'John Doe',
            level: 'Beginner',
            status: 'published',
            enrollmentCount: 10,
          },
        ],
      })
    );

    renderWithProviders(<AdminCourses />);

    expect(await screen.findByText('Test Course')).toBeInTheDocument();
    expect(screen.getByText('Manage Courses')).toBeInTheDocument();
  });
});
