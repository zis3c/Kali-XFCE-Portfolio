import React from 'react';
import Window, { Props } from './Window';
import * as Styled from './Window.styles';
import {
  queryStyled,
  queryStyledAll,
  renderWithProviders,
} from '../../test/testUtils';

/**
 * Setup function for the component
 *@param {Props} props - Window props
 *@returns {RenderResult} - RTL render result
 */
const setup = (props: Props) => {
  return renderWithProviders(<Window {...props} />);
};

describe('Window', () => {
  describe('OPEN window', () => {
    const props: Props = {
      size: { height: 100, width: 100 },
      windowIcon: '/icon.svg',
      windowName: 'Open Window',
      closeWindow: () => console.log('CLOSE'),
      isOpen: true,
      isActive: true,
      focusWindow: () => undefined,
      minimizeWindow: () => undefined,
    };

    it('should render with no errors', () => {
      const { container } = setup(props);
      expect(container.firstChild).not.toBeNull();
    });

    it('should render specified window name', () => {
      const { container } = setup(props);
      expect(queryStyled(container, Styled.WindowTitle)).toHaveTextContent(
        'Open Window'
      );
    });

    it('should render control buttons', () => {
      const { container } = setup(props);
      expect(queryStyledAll(container, Styled.WinButton)).toHaveLength(3);
    });
  });
});
