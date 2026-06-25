import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Profile from '@/pages/Seeker/Profile';
import { apiFetch } from '@/lib/api';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

const mockProfile = {
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  role: 'seeker',
  bio: 'Software Engineer',
  phone: '123-456-7890',
  location: 'Seattle, WA',
  skills: [{ id: 1, name: 'React' }],
  experience: [],
  education: [],
  certifications: []
};

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {ui}
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Profile Component Integration', () => {
  it('renders profile data successfully', async () => {
    vi.mocked(apiFetch).mockImplementation((url) => {
      if (url === '/api/users/profile') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: mockProfile })
        } as any);
      }
      if (url === '/api/skills') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: [{ id: 1, name: 'React' }, { id: 2, name: 'Node.js' }] })
        } as any);
      }
      return Promise.resolve({ ok: true, json: async () => ({}) } as any);
    });

    renderWithProviders(<Profile />);

    // Wait for the profile to load
    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
      expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Seattle, WA')).toBeInTheDocument();
    });
  });

  it('updates basic information and saves successfully', async () => {
    const user = userEvent.setup();
    
    vi.mocked(apiFetch).mockImplementation((url, options) => {
      if (url === '/api/users/profile' && options?.method === 'PUT') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: { ...mockProfile, name: 'Jane Doe', location: 'Portland, OR' } })
        } as any);
      }
      if (url === '/api/users/profile') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: mockProfile })
        } as any);
      }
      if (url === '/api/skills') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ data: [] })
        } as any);
      }
      return Promise.resolve({ ok: true, json: async () => ({}) } as any);
    });

    renderWithProviders(<Profile />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument();
    });

    // Update name
    const nameInput = screen.getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Jane Doe');

    // Click Save Changes
    const saveBtn = screen.getByRole('button', { name: /save changes/i });
    await user.click(saveBtn);

    // Verify toast
    expect(await screen.findByText('Profile saved')).toBeInTheDocument();
    
    // Verify updated input
    expect(nameInput).toHaveValue('Jane Doe');
  });
});
