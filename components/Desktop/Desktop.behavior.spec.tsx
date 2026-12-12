import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { queryStyled, storeFactory } from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import Desktop from './Desktop';
import * as Styled from './Desktop.styles';

const { darkTheme } = useSystemDesign();

const setup = () => {
  const store = storeFactory(mockReduxStore);
  const result = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <Desktop />
      </Provider>
    </ThemeProvider>
  );
  return { ...result, store };
};

describe('Desktop behavior', () => {
  it('opens a terminal with Ctrl+Alt+T', () => {
    const { store } = setup();

    fireEvent.keyDown(window, {
      key: 't',
      ctrlKey: true,
      altKey: true,
    });

    expect(store.getState().windows.openedWindows).toHaveLength(1);
    expect(store.getState().windows.openedWindows[0].windowIcon).toBe(
      'KALI_TERMINAL'
    );
  });

  it('opens the desktop context menu on right click', () => {
    const { container, store } = setup();

    fireEvent.contextMenu(queryStyled(container, Styled.Container) as Element);

    expect(store.getState().ui.isContextMenuOpen).toBe(true);
  });
});
