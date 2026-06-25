import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import HRProfile from '@/pages/Recruiter/HRProfile';
import { AuthProvider } from '@/context/AuthContext';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/api', () => ({ apiFetch: vi.fn() }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter><AuthProvider>{ui}</AuthProvider></BrowserRouter>);

describe('HRProfile Component Integration', () => {
  it('renders profile form fields', () => {
    renderWithProviders(<HRProfile />);

    expect(screen.getByText('Profile Information')).toBeInTheDocument();
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });
});
