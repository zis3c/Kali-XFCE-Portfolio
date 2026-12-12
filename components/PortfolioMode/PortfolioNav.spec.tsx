import React from 'react';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithProviders, queryStyled } from '../../test/testUtils';
import PortfolioNav from './PortfolioNav';
import * as Styled from './PortfolioMode.styles';

const setup = (simpleTheme: 'terminal' | 'paper' = 'terminal') => {
  const onToggleTheme = jest.fn();
  const onOpenPalette = jest.fn();
  const onBackToChooser = jest.fn();
  const jumpTo = jest.fn();
  const { container } = renderWithProviders(
    <PortfolioNav
      simpleTheme={simpleTheme}
      onToggleTheme={onToggleTheme}
      onOpenPalette={onOpenPalette}
      onBackToChooser={onBackToChooser}
      jumpTo={jumpTo}
    />
  );
  return {
    container,
    onToggleTheme,
    onOpenPalette,
    onBackToChooser,
    jumpTo,
  };
};

describe('PortfolioNav', () => {
  it('jumps to every chapter', () => {
    const { jumpTo } = setup();
    const chapterNav = screen.getByRole('navigation', {
      name: 'Portfolio sections',
    });
    const links = [
      ['About', 'simple-about'],
      ['What I Do', 'simple-craft'],
      ['Projects', 'simple-projects'],
      ['Experience', 'simple-journey'],
      ['Skills', 'simple-skills'],
      ['Contact', 'simple-contact'],
    ] as const;

    for (const [label, target] of links) {
      fireEvent.click(within(chapterNav).getByRole('button', { name: label }));
      expect(jumpTo).toHaveBeenCalledWith(target);
    }
  });

  it('opens the palette and toggles the theme', () => {
    const { container, onOpenPalette, onToggleTheme } = setup();

    fireEvent.click(
      queryStyled(container, Styled.PaletteTrigger) as HTMLElement
    );
    fireEvent.click(queryStyled(container, Styled.ThemeToggle) as HTMLElement);

    expect(onOpenPalette).toHaveBeenCalledTimes(1);
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
  });

  it('opens the exit confirmation', () => {
    const { container, onBackToChooser } = setup();

    fireEvent.click(queryStyled(container, Styled.BackButton) as HTMLElement);

    expect(onBackToChooser).toHaveBeenCalledTimes(1);
  });

  it('renders the paper theme actions', () => {
    const { container } = setup('paper');

    expect(
      queryStyled(container, Styled.ThemeToggle)?.getAttribute('aria-label')
    ).toContain('terminal');
  });
});
