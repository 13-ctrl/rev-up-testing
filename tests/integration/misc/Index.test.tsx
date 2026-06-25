import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Index from '@/pages/Index';

// Mock the landing page subcomponents to avoid deep dependency trees
vi.mock('@/components/landing/Navbar', () => ({ default: () => <nav data-testid="navbar">Navbar</nav> }));
vi.mock('@/components/landing/HeroSection', () => ({ default: () => <section data-testid="hero">Hero</section> }));
vi.mock('@/components/landing/FeaturesSection', () => ({ default: () => <section data-testid="features">Features</section> }));
vi.mock('@/components/landing/HowItWorksSection', () => ({ default: () => <section data-testid="howitworks">HowItWorks</section> }));
vi.mock('@/components/landing/UserTypesSection', () => ({ default: () => <section data-testid="usertypes">UserTypes</section> }));
vi.mock('@/components/landing/CTASection', () => ({ default: () => <section data-testid="cta">CTA</section> }));
vi.mock('@/components/landing/Footer', () => ({ default: () => <footer data-testid="footer">Footer</footer> }));

const renderWithProviders = (ui: React.ReactElement) =>
  render(<BrowserRouter>{ui}</BrowserRouter>);

describe('Index (Landing Page) Integration', () => {
  it('renders all landing page sections', () => {
    renderWithProviders(<Index />);

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByTestId('hero')).toBeInTheDocument();
    expect(screen.getByTestId('features')).toBeInTheDocument();
    expect(screen.getByTestId('howitworks')).toBeInTheDocument();
    expect(screen.getByTestId('usertypes')).toBeInTheDocument();
    expect(screen.getByTestId('cta')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });
});
