import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { queryStyledAll, storeFactory } from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import OpenedWindows from './OpenedWindows';
import * as WindowStyled from '../Window/Window.styles';

const { darkTheme } = useSystemDesign();

const makeWindow = (overrides: Record<string, unknown>) => ({
  windowName: 'Terminal',
  isOpen: true,
  windowIcon: 'KALI_TERMINAL',
  size: { width: 100, height: 100 },
  windowContent: null,
  isMinimized: false,
  workspace: 1,
  ...overrides,
});

describe('OpenedWindows coverage', () => {
  it('only renders open, non-minimized windows from the active workspace', () => {
    const store = storeFactory({
      ...mockReduxStore,
      windows: {
        openedWindows: [
          makeWindow({ windowName: 'Eligible', workspace: undefined }),
          makeWindow({ windowName: 'Minimized', isMinimized: true }),
          makeWindow({ windowName: 'OtherWorkspace', workspace: 2 }),
          makeWindow({ windowName: 'Closed', isOpen: false }),
        ],
        activeWindowName: 'Eligible',
        activeWorkspace: 1,
      },
    });

    const { container } = render(
      <ThemeProvider theme={darkTheme}>
        <Provider store={store}>
          <OpenedWindows />
        </Provider>
      </ThemeProvider>
    );

    expect(queryStyledAll(container, WindowStyled.Container)).toHaveLength(1);
    expect(container.textContent).toContain('Eligible');
  });
});
