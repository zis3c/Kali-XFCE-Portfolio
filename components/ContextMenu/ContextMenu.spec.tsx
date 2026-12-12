import React from 'react';
import { queryStyled, renderWithProviders } from '../../test/testUtils';
import ContextMenu from './ContextMenu';
import * as Styled from './ContextMenu.styles';

const setup = () => {
  return renderWithProviders(
    <ContextMenu
      isOpen={true}
      locationCoordinates={{ x: 777, y: 777 }}
      contextMenuItems={[
        {
          id: 1,
          action: null,
          text: 'AVOCADO',
        },
      ]}
    />
  );
};

describe('ContextMenu', () => {
  it('should render without throwing an error', () => {
    const { container } = setup();
    expect(container).toBeInTheDocument();
  });

  it('should render list of context menu items', () => {
    const { container } = setup();
    expect(queryStyled(container, Styled.UL)).not.toBeNull();
    expect(container.querySelectorAll('li')).toHaveLength(1);
  });
});
