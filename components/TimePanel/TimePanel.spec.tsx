import React from 'react';
import { queryStyled, renderWithProviders } from '../../test/testUtils';
import TimePanel from './TimePanel';
import * as ClockStyled from '../Clock/Clock.styles';
import * as Styled from './TimePanel.styles';

describe('Time Panel', () => {
  const setup = () => renderWithProviders(<TimePanel />);

  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container.firstChild).not.toBeNull();
  });

  it('should render clock', () => {
    const { container } = setup();
    const clock = queryStyled(container, ClockStyled.Time);
    expect(clock).not.toBeNull();
    expect(clock).toHaveTextContent(/\d{1,2}:\d{2}/);
  });

  it('should render date text', () => {
    const { container } = setup();
    const dateText = queryStyled(container, Styled.DateText);
    expect(dateText).not.toBeNull();
    expect(dateText).toHaveTextContent(/\d{2} \w{3}/);
  });
});
