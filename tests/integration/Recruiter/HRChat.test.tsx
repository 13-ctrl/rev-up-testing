import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import HRChat from '@/pages/Recruiter/HRChat';

import { AuthProvider } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

vi.mock('@/lib/api', () => ({ 
  apiFetch: vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: [] }) }) 
}));
window.HTMLElement.prototype.scrollIntoView = vi.fn();

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <AuthProvider>
      <BrowserRouter>
        {ui}
      </BrowserRouter>
    </AuthProvider>
  );
};

describe('HRChat Component Integration', () => {
  it('renders the chat placeholder correctly', () => {
    renderWithProviders(<HRChat />);
    
    // Check if the placeholder texts are in the document
    expect(screen.getByPlaceholderText(/Ask me anything/i)).toBeInTheDocument();
  });
});
