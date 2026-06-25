import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('Static Pages Integration', () => {
  it('renders Privacy Policy page with heading and sections', () => {
    renderWithProviders(<Privacy />);

    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('1. Information We Collect')).toBeInTheDocument();
    expect(screen.getByText('2. How We Use Your Information')).toBeInTheDocument();
    expect(screen.getByText('4. Security')).toBeInTheDocument();

    // Back button
    expect(screen.getByText('Back')).toBeInTheDocument();
  });

  it('renders Terms of Policy page with heading and sections', () => {
    renderWithProviders(<Terms />);

    expect(screen.getByText('Terms of Policy')).toBeInTheDocument();
    expect(screen.getByText(/acceptance of terms/i)).toBeInTheDocument();
    expect(screen.getByText(/use of service/i)).toBeInTheDocument();
    expect(screen.getByText(/user accounts/i)).toBeInTheDocument();

    // Back button
    expect(screen.getByText('Back')).toBeInTheDocument();
  });
});
