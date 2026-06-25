import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import AdminUsers from '@/pages/admin/AdminUsers';
import { apiFetch } from '@/lib/api';

// Mock the API wrapper
vi.mock('@/lib/api', () => ({
  apiFetch: vi.fn(),
}));

// Mock sonner toast (used directly in AdminUsers)
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockUsersResponse = {
  data: {
    users: [
      { id: 1, name: 'Alice Admin', email: 'alice@revup.com', role: 'admin', created_at: '2025-01-01' },
      { id: 2, name: 'Bob Seeker', email: 'bob@example.com', role: 'seeker', created_at: '2025-03-15' },
      { id: 3, name: 'Carol Recruiter', email: 'carol@hiring.io', role: 'recruiter', created_at: '2025-06-01' },
    ],
    pagination: { total: 3, page: 1, limit: 20, totalPages: 1 },
  },
};

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {ui}
    </BrowserRouter>
  );
};

describe('AdminUsers Component Integration', () => {
  it('renders users table after loading', async () => {
    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => mockUsersResponse,
    } as any);

    renderWithProviders(<AdminUsers />);

    // Wait for users to appear in the table
    expect(await screen.findByText('Alice Admin')).toBeInTheDocument();
    expect(screen.getByText('bob@example.com')).toBeInTheDocument();
    expect(screen.getByText('Carol Recruiter')).toBeInTheDocument();

    // Table headers should be present
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();

    // User count badge
    expect(screen.getByText(/3 users/)).toBeInTheDocument();
  });

  it('filters users by client-side search', async () => {
    const user = userEvent.setup();

    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => mockUsersResponse,
    } as any);

    renderWithProviders(<AdminUsers />);

    // Wait for the table to load
    expect(await screen.findByText('Alice Admin')).toBeInTheDocument();

    // Type in the search box
    const searchInput = screen.getByPlaceholderText(/search by name or email/i);
    await user.type(searchInput, 'bob');

    // Only Bob should be visible
    await waitFor(() => {
      expect(screen.getByText('Bob Seeker')).toBeInTheDocument();
      expect(screen.queryByText('Alice Admin')).not.toBeInTheDocument();
      expect(screen.queryByText('Carol Recruiter')).not.toBeInTheDocument();
    });
  });

  it('opens Create User modal when button is clicked', async () => {
    const user = userEvent.setup();

    vi.mocked(apiFetch).mockResolvedValue({
      ok: true,
      json: async () => mockUsersResponse,
    } as any);

    renderWithProviders(<AdminUsers />);

    // Wait for loading to finish
    expect(await screen.findByText('Alice Admin')).toBeInTheDocument();

    // Click "Create User" button
    const createBtn = screen.getByRole('button', { name: /create user/i });
    await user.click(createBtn);

    // Modal should appear with form fields
    expect(await screen.findByText('Create New User')).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });
});
