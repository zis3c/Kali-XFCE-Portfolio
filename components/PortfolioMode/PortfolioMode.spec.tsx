import React, { act } from 'react';
import { fireEvent, screen, within } from '@testing-library/react';
import {
  renderWithProviders,
  queryStyled,
  queryStyledAll,
} from '../../test/testUtils';
import PortfolioMode from './PortfolioMode';
import * as Styled from './PortfolioMode.styles';

describe('PortfolioMode', () => {
  const originalOpen = window.open;
  const originalScrollIntoView = Element.prototype.scrollIntoView;

  beforeEach(() => {
    jest.useFakeTimers();
    window.open = jest.fn();
    Element.prototype.scrollIntoView = jest.fn();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    window.open = originalOpen;
    Element.prototype.scrollIntoView = originalScrollIntoView;
  });

  it('renders all featured projects by default', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );

    expect(queryStyledAll(container, Styled.ProjectCard)).toHaveLength(28);
    expect(container.textContent).toContain('CloudSentinel');
    expect(container.textContent).toContain('SkopSiapa');
  });

  it('filters projects by tag', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );
    const filterTabs = screen.getByRole('tablist', { name: 'Filter projects' });
    fireEvent.click(
      within(filterTabs).getByRole('button', { name: 'Security' })
    );

    const cards = queryStyledAll(container, Styled.ProjectCard);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThan(23);
  });

  it('toggles between terminal and paper themes', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );
    const toggle = queryStyled(container, Styled.ThemeToggle) as HTMLElement;

    expect(toggle.getAttribute('aria-label')).toContain('paper');
    fireEvent.click(toggle);
    expect(
      queryStyled(container, Styled.ThemeToggle)?.getAttribute('aria-label')
    ).toContain('terminal');
  });

  it('returns to the boot chooser after confirmation', () => {
    const onBackToChooser = jest.fn();
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={onBackToChooser} />
    );

    fireEvent.click(queryStyled(container, Styled.BackButton) as HTMLElement);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /return to boot menu/i })
    );

    expect(onBackToChooser).toHaveBeenCalledTimes(1);
  });

  it('cancels the exit confirmation', () => {
    const onBackToChooser = jest.fn();
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={onBackToChooser} />
    );

    fireEvent.click(queryStyled(container, Styled.BackButton) as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onBackToChooser).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens and closes the command palette with the keyboard', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(queryStyled(container, Styled.PaletteOverlay)).not.toBeNull();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(queryStyled(container, Styled.PaletteOverlay)).toBeNull();
  });

  it('navigates project focus with arrow keys and opens the focused repo', () => {
    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );
    const initialClasses = queryStyledAll(container, Styled.ProjectCard).map(
      (card) => card.className
    );

    fireEvent.keyDown(window, { key: 'ArrowRight' });

    const classesAfter = queryStyledAll(container, Styled.ProjectCard).map(
      (card) => card.className
    );
    expect(classesAfter[1]).toBe(initialClasses[0]);
    expect(classesAfter[1]).not.toBe(initialClasses[1]);

    fireEvent.keyDown(window, { key: 'Enter' });

    expect(window.open).toHaveBeenCalledWith(
      'https://github.com/zis3c/RedLilyGO',
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('runs the selected palette action on Enter', () => {
    renderWithProviders(<PortfolioMode onBackToChooser={jest.fn()} />);

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

    for (let i = 0; i < 3; i += 1) {
      fireEvent.keyDown(window, { key: 'ArrowDown' });
    }

    fireEvent.keyDown(window, { key: 'Enter' });

    expect(window.open).toHaveBeenCalledWith(
      'https://github.com/zis3c',
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('fetches live repository stars and forks from the GitHub API', async () => {
    const originalFetch = window.fetch;
    window.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { name: 'RedLilyGO', stargazers_count: 12, forks_count: 3 },
      ],
    });

    const { container } = renderWithProviders(
      <PortfolioMode onBackToChooser={jest.fn()} />
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(window.fetch).toHaveBeenCalledWith(
      'https://api.github.com/users/zis3c/repos?per_page=100'
    );
    const secondCard = queryStyledAll(container, Styled.ProjectCard)[1];
    expect(secondCard.textContent).toContain('12');
    expect(secondCard.textContent).toContain('3');

    window.fetch = originalFetch;
  });
});
