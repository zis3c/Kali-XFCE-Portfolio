import React from 'react';
import {
  queryStyled,
  queryStyledAll,
  renderWithProviders,
} from '../../test/testUtils';
import OpenedWindows from './OpenedWindows';
import * as Styled from './OpenedWindows.styles';
import * as WindowStyled from '../Window/Window.styles';

/**
 * Setup function for the component
 *@returns {RenderResult} - RTL render result
 */
const setup = () => {
  return renderWithProviders(<OpenedWindows />);
};

describe('OpenedWindows', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container.firstChild).not.toBeNull();
    expect(queryStyled(container, Styled.Container)).toBeInTheDocument();
  });

  it('should render no windows for initial state', () => {
    const { container } = setup();
    expect(queryStyledAll(container, WindowStyled.Container)).toHaveLength(0);
  });
});
