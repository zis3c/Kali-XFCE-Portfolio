import React from 'react';
import { queryStyled, renderWithProviders } from '../../test/testUtils';
import SystemTray from './SystemTray';
import * as Styled from './SystemTray.styles';
import * as TaskbarStyled from '../Taskbar/Taskbar.styles';

/**
 * Setup function for the component
 *@returns {RenderResult} - RTL render result
 */
const setup = () => {
  return renderWithProviders(<SystemTray />);
};

describe('SystemTray', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container.firstChild).not.toBeNull();
    expect(queryStyled(container, Styled.Container)).toBeInTheDocument();
  });

  it('should render Applications button', () => {
    const { container } = setup();
    expect(
      queryStyled(container, Styled.ApplicationsButton)
    ).toBeInTheDocument();
  });

  it('should render Taskbar', () => {
    const { container } = setup();
    expect(queryStyled(container, TaskbarStyled.Container)).toBeInTheDocument();
  });
});
