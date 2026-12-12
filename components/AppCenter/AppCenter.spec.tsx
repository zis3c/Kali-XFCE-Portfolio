import React from 'react';
import { queryStyled, renderWithProviders } from '../../test/testUtils';
import AppCenter from './AppCenter';

import * as Styled from './AppCenter.styles';

describe('AppCenter', () => {
  let container: HTMLElement;

  beforeEach(() => {
    ({ container } = renderWithProviders(<AppCenter />));
  });

  it('should render without throwing an error', () => {
    expect(container).toBeInTheDocument();
  });

  it('should render search input', () => {
    expect(queryStyled(container, Styled.SearchInput)).not.toBeNull();
  });
  it('should render category sidebar', () => {
    expect(queryStyled(container, Styled.CategorySidebar)).not.toBeNull();
  });
  it('should render app list', () => {
    expect(queryStyled(container, Styled.AppList)).not.toBeNull();
  });
});
