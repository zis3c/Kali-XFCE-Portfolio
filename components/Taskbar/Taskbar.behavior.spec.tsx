import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/testUtils';
import { SESSION_ACTION_EVENT } from '../../utils/session-actions';
import Taskbar from './Taskbar';

const setup = (activeWorkspace = 1) => {
  const onWorkspaceChange = jest.fn();
  const result = renderWithProviders(
    <Taskbar
      activeWorkspace={activeWorkspace}
      onWorkspaceChange={onWorkspaceChange}
    />
  );
  return { ...result, onWorkspaceChange };
};

describe('Taskbar behavior', () => {
  it('changes the active workspace', () => {
    const { onWorkspaceChange } = setup(1);

    fireEvent.click(screen.getByRole('button', { name: '3' }));

    expect(onWorkspaceChange).toHaveBeenCalledWith(3);
  });

  it('opens the volume popup and changes volume', () => {
    const { container } = setup();

    fireEvent.click(screen.getByTitle('Volume: 75%'));

    expect(container.textContent).toContain('75%');

    fireEvent.change(
      container.querySelector('input[type="range"]') as HTMLInputElement,
      { target: { value: '30' } }
    );

    expect(container.textContent).toContain('30%');
  });

  it('logs out from the power menu', () => {
    setup();
    const listener = jest.fn();
    window.addEventListener(SESSION_ACTION_EVENT, listener);

    fireEvent.click(screen.getByTitle('Session Menu'));
    fireEvent.click(screen.getByText('Log Out...'));

    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe('logout');

    window.removeEventListener(SESSION_ACTION_EVENT, listener);
  });

  it('restarts from the power menu', () => {
    setup();
    const listener = jest.fn();
    window.addEventListener(SESSION_ACTION_EVENT, listener);

    fireEvent.click(screen.getByTitle('Session Menu'));
    fireEvent.click(screen.getByText('Restart...'));

    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe('restart');

    window.removeEventListener(SESSION_ACTION_EVENT, listener);
  });

  it('closes the power menu when clicking outside', () => {
    const { container } = setup();

    fireEvent.click(screen.getByTitle('Session Menu'));
    expect(container.textContent).toContain('Log Out...');

    fireEvent.click(document.body);

    expect(container.textContent).not.toContain('Log Out...');
  });
});
