import React, { act } from 'react';
import { fireEvent } from '@testing-library/react';
import {
  renderWithProviders,
  queryStyled,
  queryStyledAll,
} from '../../test/testUtils';
import PortfolioMode from './PortfolioMode';
import { featuredProjects } from './PortfolioMode.data';
import * as Styled from './PortfolioMode.styles';

describe('PortfolioMode coverage', () => {
  const originalOpen = window.open;
  const originalScrollBy = window.scrollBy;
  const originalScrollIntoView = Element.prototype.scrollIntoView;

  beforeEach(() => {
    jest.useFakeTimers();
    window.open = jest.fn();
    window.scrollBy = jest.fn();
    Element.prototype.scrollIntoView = jest.fn();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
    window.open = originalOpen;
    window.scrollBy = originalScrollBy;
    Element.prototype.scrollIntoView = originalScrollIntoView;
    document.getElementById('simple-about')?.remove();
  });

  it('scrolls with j and k', () => {
    renderWithProviders(<PortfolioMode onBackToChooser={jest.fn()} />);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'j' }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k' }));
    });

    expect(window.scrollBy).toHaveBeenNthCalledWith(1, {
      top: 230,
      behavior: 'smooth',
    });
    expect(window.scrollBy).toHaveBeenNthCalledWith(2, {
      top: -230,
      behavior: 'smooth',
    });
  });

  it('wraps project focus to the last card with ArrowLeft', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );
    const initialClasses = queryStyledAll(container, Styled.ProjectCard).map(
      (card) => card.className
    );

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    });

    const classesAfter = queryStyledAll(container, Styled.ProjectCard).map(
      (card) => card.className
    );
    const lastIndex = featuredProjects.length - 1;
    expect(classesAfter[lastIndex]).toBe(initialClasses[0]);
    expect(classesAfter[lastIndex]).not.toBe(initialClasses[lastIndex]);
  });

  it('runs the Go to About palette action', () => {
    const target = document.createElement('div');
    target.id = 'simple-about';
    target.scrollIntoView = jest.fn();
    document.body.appendChild(target);
    renderWithProviders(<PortfolioMode onBackToChooser={jest.fn()} />);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })
      );
    });
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });

    expect(target.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
  });

  it('toggles the theme from the palette', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })
      );
    });
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    });
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });

    expect(
      queryStyled(container, Styled.ThemeToggle)?.getAttribute('aria-label')
    ).toContain('terminal');
  });

  it('closes the palette when the overlay is clicked', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })
      );
    });

    fireEvent.click(
      queryStyled(container, Styled.PaletteOverlay) as HTMLElement
    );

    expect(queryStyled(container, Styled.PaletteOverlay)).toBeNull();
  });

  it('keeps the palette open when the panel is clicked', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })
      );
    });

    fireEvent.click(queryStyled(container, Styled.PalettePanel) as HTMLElement);

    expect(queryStyled(container, Styled.PaletteOverlay)).not.toBeNull();
  });

  it('runs the glitch text animation to the next word', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );
    const initial = queryStyled(container, Styled.GlitchLive)?.textContent;

    act(() => {
      jest.advanceTimersByTime(5200);
    });

    const next = queryStyled(container, Styled.GlitchLive)?.textContent;
    expect(next && next.length).toBeGreaterThan(0);
    expect(next).not.toBe(initial);
  });
});
