import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import {
  queryStyled,
  queryStyledAll,
  storeFactory,
} from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import { DESKTOP_NOTIFICATION_EVENT } from '../../utils/notifications';
import SystemTray from './SystemTray';
import * as Styled from './SystemTray.styles';

const { darkTheme } = useSystemDesign();

const windowFor = (name: string, icon: string, overrides = {}) => ({
  windowName: name,
  isOpen: true,
  windowIcon: icon,
  size: { width: 100, height: 100 },
  windowContent: null,
  isMinimized: false,
  workspace: 1,
  ...overrides,
});

const renderSystemTray = (
  windows: ReturnType<typeof windowFor>[] = [],
  ui = {}
) => {
  const store = storeFactory({
    ...mockReduxStore,
    ui: { ...mockReduxStore.ui, ...ui },
    windows: {
      openedWindows: windows,
      activeWindowName: null,
      activeWorkspace: 1,
    },
  });
  const result = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <SystemTray />
      </Provider>
    </ThemeProvider>
  );
  return { ...result, store };
};

describe('SystemTray coverage', () => {
  it('renders every Kali window icon variant', () => {
    const icons = [
      '/assets/icon.png',
      'KALI_TERMINAL',
      'KALI_FILEMANAGER',
      'KALI_USER',
      'KALI_FOLDER',
      'KALI_CODE',
      'KALI_MAIL',
      'KALI_SETTINGS',
      'KALI_TEXTFILE',
      'UNKNOWN_ICON',
    ];
    const { container } = renderSystemTray(
      icons.map((icon, index) => windowFor(`Window ${index}`, icon))
    );

    expect(queryStyledAll(container, Styled.TaskButton)).toHaveLength(
      icons.length
    );
  });

  it('focuses an inactive window and minimizes the active one', () => {
    const { container, store } = renderSystemTray([
      windowFor('Terminal', 'KALI_TERMINAL'),
      windowFor('Files', 'KALI_FILEMANAGER'),
    ]);

    fireEvent.click(queryStyledAll(container, Styled.TaskButton)[0]);
    expect(store.getState().windows.activeWindowName).toBe('Terminal');

    fireEvent.click(queryStyledAll(container, Styled.TaskButton)[0]);

    expect(store.getState().windows.openedWindows[0].isMinimized).toBe(true);
  });

  it('closes the app center when clicking outside', () => {
    const { store } = renderSystemTray([], { isAppCenterOpen: true });

    fireEvent.mouseDown(document.body);

    expect(store.getState().ui.isAppCenterOpen).toBe(false);
  });

  it('closes the app center with Escape', () => {
    const { store } = renderSystemTray([], { isAppCenterOpen: true });

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(store.getState().ui.isAppCenterOpen).toBe(false);
  });

  it('emits desktop notifications from the panel menu', () => {
    const { container } = renderSystemTray();
    const listener = jest.fn();
    window.addEventListener(DESKTOP_NOTIFICATION_EVENT, listener);

    fireEvent.contextMenu(queryStyled(container, Styled.Container) as Element, {
      clientX: 4,
      clientY: 8,
    });

    fireEvent.click(screen.getByText('Panel Preferences'));

    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0][0] as CustomEvent).detail.title).toBe(
      'Panel Preferences'
    );

    window.removeEventListener(DESKTOP_NOTIFICATION_EVENT, listener);
  });

  it('updates the active workspace through Taskbar', () => {
    const { store } = renderSystemTray();

    fireEvent.click(screen.getByRole('button', { name: '3' }));

    expect(store.getState().windows.activeWorkspace).toBe(3);
  });
});
