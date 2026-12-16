import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('IssueDesk navigation shell', () => {
  it('renders the workspace overview and navigates to placeholder pages', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Overview' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeTruthy();

    await user.click(screen.getByRole('link', { name: /my issues/i }));

    expect(screen.getByRole('heading', { name: 'My issues' })).toBeTruthy();
  });
});
