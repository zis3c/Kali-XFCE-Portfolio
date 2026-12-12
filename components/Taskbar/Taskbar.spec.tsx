import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/testUtils';
import Taskbar from './Taskbar';

/**
 * Setup function for the component
 *@returns {RenderResult} - RTL render result
 */
const setup = () => {
  return renderWithProviders(
    <Taskbar activeWorkspace={1} onWorkspaceChange={() => undefined} />
  );
};

describe('Taskbar', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container.firstChild).not.toBeNull();
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
  });
});
