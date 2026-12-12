import React from 'react';
import { queryStyled, renderWithProviders } from '../../test/testUtils';
import SettingsPanel from './SettingsPanel';
import * as Styled from './SettingsPanel.styles';

describe('SettingsPanel', () => {
  let container: HTMLElement;

  beforeEach(() => {
    ({ container } = renderWithProviders(<SettingsPanel />));
  });

  it('should render without throwing an error', () => {
    expect(container).toBeInTheDocument();
  });

  it('should render container', () => {
    expect(queryStyled(container, Styled.Container)).not.toBeNull();
  });

  it('should render battery tray icon', () => {
    expect(queryStyled(container, Styled.TrayIcon)).not.toBeNull();
  });
});
