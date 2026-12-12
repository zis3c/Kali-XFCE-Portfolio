import React from 'react';
import { render } from '@testing-library/react';
import Loader from './Loader';
import { queryStyled } from '../../test/testUtils';
import * as Styled from './Loader.styles';

const setup = () => {
  return render(
    <Loader
      isOnScreen={true}
      loadingDuration={500}
      onBootComplete={() => undefined}
    />
  );
};

describe('Loader component', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container).toBeInTheDocument();
  });

  it('should render container', () => {
    const { container } = setup();
    expect(queryStyled(container, Styled.Container)).not.toBeNull();
  });
  it('should render boot screen', () => {
    const { container } = setup();
    expect(queryStyled(container, Styled.BootScreen)).not.toBeNull();
  });
});
