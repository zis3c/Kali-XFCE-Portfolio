import React from 'react';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithProviders, queryStyledAll } from '../../../test/testUtils';
import { featuredProjects } from '../PortfolioMode.data';
import ProjectsSection from './ProjectsSection';
import * as Styled from '../PortfolioMode.styles';

const setup = (overrides: Record<string, unknown> = {}) => {
  const setProjectFilter = jest.fn();
  const setFocusedProjectIndex = jest.fn();
  const props = {
    filteredProjects: featuredProjects,
    projectFilter: 'All' as const,
    setProjectFilter,
    repoStats: {
      cloudsentinel: { stars: 12, forks: 3 },
      redlilygo: { stars: 0, forks: 0 },
    },
    focusedProjectIndex: 0,
    setFocusedProjectIndex,
    ...overrides,
  };
  const { container } = renderWithProviders(<ProjectsSection {...props} />);
  return { container, setProjectFilter, setFocusedProjectIndex };
};

describe('ProjectsSection', () => {
  it('filters projects', () => {
    const { setProjectFilter } = setup();

    const filterTabs = screen.getByRole('tablist', { name: 'Filter projects' });
    fireEvent.click(
      within(filterTabs).getByRole('button', { name: 'Security' })
    );

    expect(setProjectFilter).toHaveBeenCalledWith('Security');
  });

  it('focuses a project card', () => {
    const { container, setFocusedProjectIndex } = setup();

    fireEvent.click(
      queryStyledAll(container, Styled.ProjectCard)[2] as HTMLElement
    );

    expect(setFocusedProjectIndex).toHaveBeenCalledWith(2);
  });

  it('shows live GitHub stats when available', () => {
    const { container } = setup();
    const firstCard = queryStyledAll(container, Styled.ProjectCard)[0];

    expect(firstCard.textContent).toContain('12');
    expect(firstCard.textContent).toContain('3');
  });

  it('resets to all projects from the empty state', () => {
    const { container, setProjectFilter } = setup({
      filteredProjects: [],
      projectFilter: 'Security',
    });

    expect(container.textContent).toContain('No projects match');
    fireEvent.click(screen.getByRole('button', { name: 'Show All Projects' }));

    expect(setProjectFilter).toHaveBeenCalledWith('All');
  });
});
