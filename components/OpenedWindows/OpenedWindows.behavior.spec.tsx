import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { queryStyledAll, storeFactory } from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import OpenedWindows from './OpenedWindows';
import * as WindowStyled from '../Window/Window.styles';

const { darkTheme } = useSystemDesign();

const setup = () => {
  const store = storeFactory({
    ...mockReduxStore,
    windows: {
      openedWindows: [
        {
          windowName: 'Terminal',
          isOpen: true,
          windowIcon: 'KALI_TERMINAL',
          size: { width: 400, height: 300 },
          windowContent: <span>shell</span>,
          isMinimized: false,
          workspace: 1,
        },
      ],
      activeWindowName: 'Terminal',
      activeWorkspace: 1,
    },
  });
  const result = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <OpenedWindows />
      </Provider>
    </ThemeProvider>
  );
  return { ...result, store };
};

describe('OpenedWindows behavior', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('renders open windows for the active workspace', () => {
    const { container } = setup();

    expect(queryStyledAll(container, WindowStyled.Container)).toHaveLength(1);
    expect(container.textContent).toContain('Terminal');
  });

  it('closes and clears a window', () => {
    const { store } = setup();

    fireEvent.click(screen.getByTitle('Close'));

    expect(store.getState().windows.openedWindows[0].isOpen).toBe(false);

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(store.getState().windows.openedWindows).toHaveLength(0);
  });

  it('minimizes windows', () => {
    const { store } = setup();

    fireEvent.click(screen.getByTitle('Minimize'));

    expect(store.getState().windows.openedWindows[0].isMinimized).toBe(true);
  });
});
