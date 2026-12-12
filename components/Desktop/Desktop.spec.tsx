import React from 'react';
import { renderWithProviders } from '../../test/testUtils';
import Desktop from './Desktop';
import * as Styled from './Desktop.styles';
import { queryStyled } from '../../test/testUtils';

/**
 * Setup function for the component
 * @returns {RenderResult} - RTL render result
 */
const setup = () => {
  return renderWithProviders(<Desktop />);
};

describe('Desktop', () => {
  const { container } = setup();

  it('should render without throwing an error', () => {
    expect(container.firstChild).not.toBeNull();
    expect(queryStyled(container, Styled.Container)).toBeInTheDocument();
  });
});
