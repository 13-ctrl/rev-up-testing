import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Scorecard from '@/pages/Recruiter/Scorecard';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('Scorecard Component Integration', () => {
  it('renders candidate info and competency sections', () => {
    renderWithProviders(<Scorecard />);

    // Candidate static data
    expect(screen.getByText('Liam Chen')).toBeInTheDocument();
    expect(screen.getByText('Full-Stack Engineer')).toBeInTheDocument();

    // Competency areas
    expect(screen.getByText('Technical Skills')).toBeInTheDocument();
    expect(screen.getByText('Communication')).toBeInTheDocument();
    expect(screen.getByText('Team Fit')).toBeInTheDocument();
    expect(screen.getByText('Leadership Potential')).toBeInTheDocument();
  });
});
