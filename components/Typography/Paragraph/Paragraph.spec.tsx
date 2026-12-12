import React from 'react';
import { screen } from '@testing-library/react';
import { queryStyled, renderWithProviders } from '../../../test/testUtils';
import * as Styled from './Paragraph.styles';

import Paragraph from './Paragraph';

/**
 * Setup function for the component
 * @returns {RenderResult} RTL render result
 */
const setup = () =>
  renderWithProviders(<Paragraph margin={'1rem'}>🍅TOMATO🍅</Paragraph>);

describe('Typography / Paragraph', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();

    expect(queryStyled(container, Styled.P)).not.toBeNull();
  });

  it('should apply specified margin', () => {
    const { container } = setup();
    const paragraph = queryStyled(container, Styled.P) as HTMLElement;

    expect(window.getComputedStyle(paragraph).margin).toBe('1rem');
  });

  it('should render proper content', () => {
    setup();

    expect(screen.getByText('🍅TOMATO🍅')).toBeInTheDocument();
  });
});
