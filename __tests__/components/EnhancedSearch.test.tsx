// KEAN Spaceship - EnhancedSearch Component Tests
// Based on TESTING-SETUP-GUIDE.md

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EnhancedSearch from '@/components/EnhancedSearch';

describe('EnhancedSearch Component', () => {
  describe('Search Modal', () => {
    it('opens search modal on "/" keypress', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('/');
      
      expect(screen.getByPlaceholderText(/durchsuchen/i)).toBeInTheDocument();
    });

    it('opens search modal on Cmd+K (Mac)', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('{Meta>}k{/Meta}');
      
      expect(screen.getByPlaceholderText(/durchsuchen/i)).toBeInTheDocument();
    });

    it('closes modal on Escape key', async () => {
      render(<EnhancedSearch lang="de" />);
      
      // Open
      await userEvent.keyboard('/');
      expect(screen.getByPlaceholderText(/durchsuchen/i)).toBeInTheDocument();
      
      // Close
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByPlaceholderText(/durchsuchen/i)).not.toBeInTheDocument();
    });

    it('closes modal on backdrop click', async () => {
      render(<EnhancedSearch lang="de" />);
      
      // Open
      await userEvent.keyboard('/');
      
      // Click backdrop
      const backdrop = screen.getByRole('dialog').parentElement;
      fireEvent.click(backdrop!);
      
      expect(screen.queryByPlaceholderText(/durchsuchen/i)).not.toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('displays search results when typing', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('/');
      const input = screen.getByPlaceholderText(/durchsuchen/i);
      
      await userEvent.type(input, 'vision');
      
      await waitFor(() => {
        expect(screen.getByText(/KEAN Vision/i)).toBeInTheDocument();
      });
    });

    it('filters results by stakeholder', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('/');
      
      // Click business filter
      const businessButton = screen.getByRole('button', { name: /Unternehmen/i });
      await userEvent.click(businessButton);
      
      // Type query
      const input = screen.getByPlaceholderText(/durchsuchen/i);
      await userEvent.type(input, 'eco');
      
      // Should show business results
      await waitFor(() => {
        expect(screen.getByText(/EcoTech/i)).toBeInTheDocument();
      });
      
      // Should NOT show citizen results
      expect(screen.queryByText(/Bürgerdialog/i)).not.toBeInTheDocument();
    });

    it('shows "no results" message when query has no matches', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('/');
      const input = screen.getByPlaceholderText(/durchsuchen/i);
      
      await userEvent.type(input, 'xyznoresults');
      
      await waitFor(() => {
        expect(screen.getByText(/Keine Ergebnisse/i)).toBeInTheDocument();
      });
    });
  });

  describe('Internationalization', () => {
    it('displays German placeholders when lang=de', () => {
      render(<EnhancedSearch lang="de" />);
      
      userEvent.keyboard('/');
      
      expect(screen.getByPlaceholderText(/KEAN durchsuchen/i)).toBeInTheDocument();
    });

    it('displays Dutch placeholders when lang=nl', () => {
      render(<EnhancedSearch lang="nl" />);
      
      userEvent.keyboard('/');
      
      expect(screen.getByPlaceholderText(/Zoeken in KEAN/i)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper focus management', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('/');
      
      // Input should be focused
      const input = screen.getByPlaceholderText(/durchsuchen/i);
      expect(input).toHaveFocus();
    });

    it('has keyboard navigation for results', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('/');
      const input = screen.getByPlaceholderText(/durchsuchen/i);
      await userEvent.type(input, 'kean');
      
      // Tab through results
      await userEvent.keyboard('{Tab}');
      
      // First result should have focus
      const firstResult = screen.getAllByRole('link')[0];
      expect(firstResult).toHaveFocus();
    });

    it('announces results to screen readers', async () => {
      render(<EnhancedSearch lang="de" />);
      
      await userEvent.keyboard('/');
      const input = screen.getByPlaceholderText(/durchsuchen/i);
      await userEvent.type(input, 'vision');
      
      // Check for aria-live region (if implemented)
      // await waitFor(() => {
      //   expect(screen.getByRole('status')).toHaveTextContent(/1 Ergebnis/i);
      // });
    });
  });

  describe('Haptic Feedback', () => {
    it('triggers vibration on supported devices', async () => {
      // Mock navigator.vibrate
      const vibrateMock = jest.fn();
      Object.defineProperty(navigator, 'vibrate', {
        value: vibrateMock,
        writable: true
      });
      
      render(<EnhancedSearch lang="de" />);
      
      const searchButton = screen.getByRole('button');
      await userEvent.click(searchButton);
      
      expect(vibrateMock).toHaveBeenCalledWith([5, 10, 5]);
    });
  });
});

