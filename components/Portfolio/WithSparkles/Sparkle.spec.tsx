import React from 'react';
import { render } from '@testing-library/react';
import Sparkle from './Sparkle';
import * as Styled from './Sparkle.styles';
import { queryStyled } from '../../../test/testUtils';

describe('Portfolio Sparkle', () => {
  it('renders an svg with the requested color and size', () => {
    const { container } = render(
      <Sparkle color="#123456" size={18} style={{ top: 2, left: 4 }} />
    );

    const svg = queryStyled(container, Styled.Svg);
    expect(svg).toHaveAttribute('width', '18');
    expect(container.querySelector('path')).toHaveAttribute('fill', '#123456');
  });
});
