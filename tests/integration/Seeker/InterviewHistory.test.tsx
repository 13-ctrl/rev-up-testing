import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import InterviewHistory from '@/pages/Seeker/InterviewHistory';
import { AuthProvider } from '@/context/AuthContext';

// This component uses raw fetch instead of apiFetch — mock global fetch
const mockHistory = {
  success: true,
  data: [
    { id: 1, track: 'Frontend Development', status: 'passed', total_score: 85, createdAt: '2025-06-01T10:00:00Z', updatedAt: '2025-06-01T10:30:00Z' },
    { id: 2, track: 'System Design', status: 'failed', total_score: 40, createdAt: '2025-05-20T14:00:00Z', updatedAt: '2025-05-20T14:45:00Z' },
  ],
};

const renderWithProviders = (ui: React.ReactElement) =>
  render(
    <BrowserRouter>
      <AuthProvider>{ui}</AuthProvider>
    </BrowserRouter>
  );

describe('InterviewHistory Component Integration', () => {
  it('renders interview history table after loading', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => mockHistory,
    } as any);

    renderWithProviders(<InterviewHistory />);

    // Wait for data to load
    expect(await screen.findByText('Frontend Development')).toBeInTheDocument();
    expect(screen.getByText('System Design')).toBeInTheDocument();

    // Status badges
    expect(screen.getByText('Passed')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();

    // Scores
    expect(screen.getByText('85 pts')).toBeInTheDocument();
    expect(screen.getByText('40 pts')).toBeInTheDocument();

    // Heading
    expect(screen.getByText('Interview History')).toBeInTheDocument();

    vi.restoreAllMocks();
  });
});
