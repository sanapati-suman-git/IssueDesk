import { render, screen, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';

vi.mock('./services/api.js', () => ({
  login: vi.fn(),
  getCurrentUser: vi.fn(),
  logout: vi.fn(),
  getIssues: vi.fn(),
  getMembers: vi.fn(),
  createIssue: vi.fn(),
  updateIssue: vi.fn(),
  deleteIssue: vi.fn()
}));

import {
  getCurrentUser,
  getIssues,
  getMembers
} from './services/api.js';

function renderApp() {
  window.history.replaceState({}, '', '/');
  return render(<App />);
}

describe('IssueDesk application', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getCurrentUser.mockResolvedValue({
      user: {
        id: 'test-user-1',
        name: 'Demo Admin',
        email: 'admin@issuedesk.demo',
        role: 'admin'
      }
    });

    getIssues.mockResolvedValue({
      issues: [
        {
          _id: 'issue-1',
          issueNumber: 1001,
          title: 'Fix login page validation',
          priority: 'High',
          status: 'Open',
          createdAt: '2026-12-17T12:00:00.000Z'
        }
      ]
    });

    getMembers.mockResolvedValue({
      members: [
        {
          _id: 'test-user-1',
          name: 'Demo Admin',
          role: 'admin'
        }
      ]
    });
  });

  afterEach(() => cleanup());

  it('renders the authenticated workspace overview', async () => {
    renderApp();

    expect(
      await screen.findByRole('heading', { name: 'Your workspace at a glance' })
    ).toBeTruthy();

    expect(screen.getByText('Demo Admin')).toBeTruthy();
  });

  it('navigates to the All Issues page', async () => {
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole('heading', { name: 'Your workspace at a glance' });

    const navigation = screen.getByRole('navigation', {
      name: 'Main navigation'
    });

    await user.click(
      within(navigation).getByRole('link', { name: /all issues/i })
    );

    expect(
      await screen.findByRole('heading', { name: 'All issues' })
    ).toBeTruthy();
  });

  it('navigates to the Kanban board', async () => {
    const user = userEvent.setup();
    renderApp();

    await screen.findByRole('heading', { name: 'Your workspace at a glance' });

    const navigation = screen.getByRole('navigation', {
      name: 'Main navigation'
    });

    await user.click(
      within(navigation).getByRole('link', { name: /kanban board/i })
    );

    expect(
      await screen.findByRole('heading', { name: 'Kanban board' })
    ).toBeTruthy();
  });
});


