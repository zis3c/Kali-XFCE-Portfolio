import React from 'react';
import { screen } from '@testing-library/react';
import { queryStyled, renderWithProviders } from '../../../test/testUtils';
import * as Styled from './TextHeader.styles';

import Header from './TextHeader';

/**
 * Setup function for the component
 * @returns {RenderResult} RTL render result
 */
const setup = () =>
  renderWithProviders(
    <Header margin={'1rem'} isBold={true}>
      🥦BROCCOLI🥦
    </Header>
  );

describe('Typography / Header', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();

    expect(queryStyled(container, Styled.H3)).not.toBeNull();
  });

  it('should apply specified margin', () => {
    const { container } = setup();
    const heading = queryStyled(container, Styled.H3) as HTMLElement;

    expect(window.getComputedStyle(heading).margin).toBe('1rem');
  });

  it('should render proper content', () => {
    setup();

    expect(screen.getByRole('heading')).toHaveTextContent('🥦BROCCOLI🥦');
  });
});
