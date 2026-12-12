import React from 'react';
import DesktopApps from './DesktopApps';
import * as Styled from './DesktopApps.styles';
import * as ButtonStyled from '../DesktopButton/DesktopButton.styles';
import {
  queryStyled,
  queryStyledAll,
  renderWithProviders,
} from '../../test/testUtils';

describe('DesktopApps', () => {
  const setup = () => renderWithProviders(<DesktopApps />);

  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container.firstChild).not.toBeNull();
    expect(queryStyled(container, Styled.DesktopContainer)).toBeInTheDocument();
  });

  it('should render list with apps', () => {
    const { container } = setup();
    const list = queryStyledAll(container, Styled.DesktopContainer);
    expect(list.length).toBe(1);
  });
  it('should render correct number of desktop apps', () => {
    const { container } = setup();
    const desktopApps = queryStyledAll(container, ButtonStyled.ButtonContainer);
    expect(desktopApps.length).toBe(6);
  });
});
