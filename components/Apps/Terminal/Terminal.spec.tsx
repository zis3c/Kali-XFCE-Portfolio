import React from 'react';
import { renderWithProviders } from '../../../test/testUtils';
import Terminal from './Terminal';
import * as Styled from './Terminal.styles';
import { queryStyled } from '../../../test/testUtils';

/**
 * Setup function for the component
 * @returns {RenderResult} RTL render result
 */
const setup = () => renderWithProviders(<Terminal />);

describe('Terminal', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();

    expect(container).toBeTruthy();
    expect(queryStyled(container, Styled.Input)).not.toBeNull();
  });
});
