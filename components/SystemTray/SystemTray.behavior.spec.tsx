import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import {
  queryStyled,
  queryStyledAll,
  storeFactory,
} from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import { SESSION_ACTION_EVENT } from '../../utils/session-actions';
import SystemTray from './SystemTray';
import * as Styled from './SystemTray.styles';

const { darkTheme } = useSystemDesign();

const setup = (store = storeFactory(mockReduxStore)) => {
  const result = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <SystemTray />
      </Provider>
    </ThemeProvider>
  );
  return { ...result, store };
};

describe('SystemTray behavior', () => {
  it('opens the app center', () => {
    const { container, store } = setup();

    fireEvent.click(
      queryStyled(container, Styled.ApplicationsButton) as Element
    );

    expect(store.getState().ui.isAppCenterOpen).toBe(true);
  });

  it('renders an active window task button and focuses it', () => {
    const store = storeFactory({
      ...mockReduxStore,
      windows: {
        openedWindows: [
          {
            windowName: 'Terminal',
            isOpen: true,
            windowIcon: 'KALI_TERMINAL',
            size: { width: 100, height: 100 },
            windowContent: null,
            isMinimized: false,
            workspace: 1,
          },
        ],
        activeWindowName: null,
        activeWorkspace: 1,
      },
    });
    const { container } = setup(store);

    fireEvent.click(queryStyledAll(container, Styled.TaskButton)[0]);

    expect(store.getState().windows.activeWindowName).toBe('Terminal');
  });

  it('opens the panel context menu and logs out', () => {
    const { container } = setup();
    const listener = jest.fn();
    window.addEventListener(SESSION_ACTION_EVENT, listener);

    fireEvent.contextMenu(queryStyled(container, Styled.Container) as Element, {
      clientX: 10,
      clientY: 20,
    });

    expect(container.textContent).toContain('Panel Preferences');

    const logOutItem = queryStyledAll(container, Styled.PanelItem).find(
      (item) => item.textContent === 'Log Out'
    ) as HTMLElement;
    fireEvent.click(logOutItem);

    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe('logout');

    window.removeEventListener(SESSION_ACTION_EVENT, listener);
  });

  it('closes the panel menu with Escape', () => {
    const { container } = setup();

    fireEvent.contextMenu(queryStyled(container, Styled.Container) as Element, {
      clientX: 10,
      clientY: 20,
    });
    expect(queryStyledAll(container, Styled.PanelMenu)).toHaveLength(1);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(queryStyledAll(container, Styled.PanelMenu)).toHaveLength(0);
  });
});
