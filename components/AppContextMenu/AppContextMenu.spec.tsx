import React from 'react';
import { renderWithProviders } from '../../test/testUtils';
import AppContextMenu from './AppContextMenu';

const setup = () => {
  return renderWithProviders(
    <AppContextMenu
      appName={'TOMATO'}
      iconSrc={'icon.jpeg'}
      willOpenWindowWith={null}
    />
  );
};

describe('AppContextMenu', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container).toBeInTheDocument();
  });

  it('should render the working context menu items', () => {
    const { container } = setup();
    expect(container.querySelectorAll('li')).toHaveLength(4);
  });
});
