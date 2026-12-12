import React from 'react';
import { queryStyled, renderWithProviders } from '../../test/testUtils';
import About from './About';
import * as Styled from './About.styles';

describe('About', () => {
  let container: HTMLElement;

  beforeEach(() => {
    window.matchMedia =
      window.matchMedia ||
      ((() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      })) as unknown as typeof window.matchMedia);
    ({ container } = renderWithProviders(<About />));
  });

  it('should render without throwing an error', () => {
    expect(container).toBeInTheDocument();
  });

  it('should render header', () => {
    expect(queryStyled(container, Styled.Header)).not.toBeNull();
  });
  it('should render info wrapper', () => {
    expect(queryStyled(container, Styled.InfoWrapper)).not.toBeNull();
  });
});
