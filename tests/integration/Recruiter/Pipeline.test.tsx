import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Pipeline from '@/pages/Recruiter/Pipeline';
import { Toaster } from 'sonner';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {ui}
      <Toaster />
    </BrowserRouter>
  );
};

describe('Pipeline Component Integration', () => {
  it('renders initial stages and candidates', () => {
    renderWithProviders(<Pipeline />);

    // Assert that initial stages are rendered
    expect(screen.getByText('Applied')).toBeInTheDocument();
    expect(screen.getByText('Technical Interview')).toBeInTheDocument();
    expect(screen.getByText('Team Fit')).toBeInTheDocument();
    expect(screen.getByText('Managerial Review')).toBeInTheDocument();
    expect(screen.getByText('Offer')).toBeInTheDocument();

    // Assert that initial candidates are rendered
    expect(screen.getByText('Emma Watson')).toBeInTheDocument();
    expect(screen.getByText('Noah Patel')).toBeInTheDocument();
  });

  it('can add a new stage', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Pipeline />);

    // Click "Add Stage" button
    const addStageBtn = screen.getByRole('button', { name: /add stage/i });
    await user.click(addStageBtn);

    // Dialog should open, type new stage name
    const input = screen.getByPlaceholderText(/e.g. cultural interview/i);
    await user.type(input, 'Culture Check');

    // Click "Create" button in dialog
    const createBtn = screen.getByRole('button', { name: /^create$/i });
    await user.click(createBtn);

    // New stage should be rendered in the pipeline
    await waitFor(() => {
      expect(screen.getByText('Culture Check')).toBeInTheDocument();
    });
    
    // Toast should appear
    expect(await screen.findByText('Stage added')).toBeInTheDocument();
  });
});
