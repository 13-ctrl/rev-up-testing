import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Offers from '@/pages/Recruiter/Offers';

// Mock sonner toast
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('Offers Component Integration', () => {
  it('renders offers list with status badges', () => {
    renderWithProviders(<Offers />);

    // Heading
    expect(screen.getByText('Offer Management')).toBeInTheDocument();

    // Candidates in the static data
    expect(screen.getByText('Sophia Kim')).toBeInTheDocument();
    expect(screen.getByText('Mason Brooks')).toBeInTheDocument();

    // Offer roles
    expect(screen.getByText('QA Engineer')).toBeInTheDocument();
    expect(screen.getByText('Frontend Lead')).toBeInTheDocument();

    // Status badges (lowercase in DOM)
    expect(screen.getByText('sent')).toBeInTheDocument();
    expect(screen.getByText('accepted')).toBeInTheDocument();
  });
});
