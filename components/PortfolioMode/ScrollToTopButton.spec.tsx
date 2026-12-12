import React, { act } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ScrollToTopButton from './ScrollToTopButton';
import * as Styled from './PortfolioMode.styles';
import { queryStyled } from '../../test/testUtils';

describe('ScrollToTopButton', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'scrollY', {
      writable: true,
      configurable: true,
      value: 0,
    });
    window.scrollTo = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders button with scroll-to-top aria-label and icon', () => {
    const { container } = render(<ScrollToTopButton themeMode="terminal" />);
    const btn = queryStyled(container, Styled.ScrollToTopFab);
    expect(btn).not.toBeNull();
    expect(
      screen.getByRole('button', { name: 'Scroll to top' })
    ).toBeInTheDocument();
    expect(btn?.querySelector('svg')).not.toBeNull();
  });

  it('becomes visible when window scrolls beyond 300px', () => {
    const { container } = render(<ScrollToTopButton themeMode="terminal" />);
    const initialClass = queryStyled(
      container,
      Styled.ScrollToTopFab
    )?.className;

    act(() => {
      Object.defineProperty(window, 'scrollY', {
        writable: true,
        configurable: true,
        value: 450,
      });
      window.dispatchEvent(new Event('scroll'));
    });

    const scrolledClass = queryStyled(
      container,
      Styled.ScrollToTopFab
    )?.className;
    expect(scrolledClass).not.toBe(initialClass);
  });

  it('calls window.scrollTo on click', () => {
    render(<ScrollToTopButton themeMode="paper" />);
    fireEvent.click(screen.getByRole('button', { name: 'Scroll to top' }));
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    });
  });

  it('cleans up scroll listener on unmount', () => {
    const removeSpy = jest.spyOn(window, 'removeEventListener');
    const { unmount } = render(<ScrollToTopButton themeMode="terminal" />);
    unmount();
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    removeSpy.mockRestore();
  });
});
