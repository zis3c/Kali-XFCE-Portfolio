import React from 'react';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithProviders, queryStyledAll } from '../../../test/testUtils';
import { ctfCompetitions } from '../PortfolioMode.data';
import * as Styled from '../PortfolioMode.styles';
import JourneySection from './JourneySection';

const setup = () => renderWithProviders(<JourneySection />);

const clickFilter = (label: string) => {
  const tablist = screen.getByRole('tablist', { name: 'Filter CTFs' });
  fireEvent.click(
    within(tablist).getByRole('button', { name: new RegExp(label) })
  );
};

describe('JourneySection', () => {
  it('renders every CTF competition by default', () => {
    const { container } = setup();

    expect(queryStyledAll(container, Styled.CtfCard)).toHaveLength(
      ctfCompetitions.length
    );
    expect(container.textContent).toContain('TAMiNG iCTFF8 UiTM');
  });

  it('filters national competitions', () => {
    const { container } = setup();
    clickFilter('National');

    const expected = ctfCompetitions.filter(
      (competition) => competition.level === 'National'
    );
    expect(queryStyledAll(container, Styled.CtfCard)).toHaveLength(
      expected.length
    );
  });

  it('filters international competitions', () => {
    const { container } = setup();
    clickFilter('Global');

    const expected = ctfCompetitions.filter(
      (competition) => competition.level === 'International'
    );
    expect(queryStyledAll(container, Styled.CtfCard)).toHaveLength(
      expected.length
    );
  });

  it('filters Dot Zero team events', () => {
    const { container } = setup();
    clickFilter('Dot Zero');

    const expected = ctfCompetitions.filter(
      (competition) => competition.type === 'Dot Zero'
    );
    expect(queryStyledAll(container, Styled.CtfCard)).toHaveLength(
      expected.length
    );
  });

  it('filters solo events', () => {
    const { container } = setup();
    clickFilter('Solo');

    const expected = ctfCompetitions.filter(
      (competition) => competition.type === 'Solo'
    );
    expect(queryStyledAll(container, Styled.CtfCard)).toHaveLength(
      expected.length
    );
  });

  it('returns to all competitions', () => {
    const { container } = setup();
    clickFilter('Solo');
    clickFilter('All');

    expect(queryStyledAll(container, Styled.CtfCard)).toHaveLength(
      ctfCompetitions.length
    );
  });
});
