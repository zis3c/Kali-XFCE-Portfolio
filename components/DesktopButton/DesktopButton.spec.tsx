import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { storeFactory } from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import DesktopButton from './DesktopButton';
import * as Styled from './DesktopButton.styles';
import { queryStyled } from '../../test/testUtils';

const { darkTheme } = useSystemDesign();

const renderButton = (
  overrides: Partial<React.ComponentProps<typeof DesktopButton>> = {}
) => {
  const store = storeFactory(mockReduxStore);
  const props = {
    variant: 'desktop' as const,
    willOpenWindowWith: null,
    iconSrc: 'KALI_TERMINAL',
    iconSize: { height: 48, width: 48 },
    text: 'Terminal',
    action: null,
    ...overrides,
  };
  const result = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <DesktopButton {...props} />
      </Provider>
    </ThemeProvider>
  );
  return { ...result, props, store };
};

const getButton = (container: HTMLElement) =>
  queryStyled(container, Styled.ButtonContainer) as Element;

describe('DesktopButton', () => {
  it('renders a Kali SVG icon by identifier', () => {
    const { container } = renderButton();
    expect(container.querySelectorAll('svg').length).toBeGreaterThan(0);
    expect(container.textContent).toContain('Terminal');
  });

  it('renders a custom action on click for non-desktop variants', () => {
    const action = jest.fn();
    const { container } = renderButton({ variant: 'pinnedApp', action });

    fireEvent.click(getButton(container));

    expect(action).toHaveBeenCalledTimes(1);
  });

  it('calls onSelect for single click on desktop icons', () => {
    const onSelect = jest.fn();
    const { container } = renderButton({ onSelect });

    fireEvent.click(getButton(container));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('opens a window on double click when no action is provided', () => {
    const { container, store } = renderButton();

    fireEvent.doubleClick(getButton(container));

    const windows = store.getState().windows.openedWindows;
    expect(windows).toHaveLength(1);
    expect(windows[0].windowName).toBe('Terminal');
  });

  it('normalizes file manager windows to a stable window name', () => {
    const { container, store } = renderButton({
      iconSrc: 'KALI_FILEMANAGER',
      text: 'Files',
    });

    fireEvent.doubleClick(getButton(container));

    expect(store.getState().windows.openedWindows[0].windowName).toBe(
      'File Manager'
    );
  });

  it('opens the desktop context menu on right click', () => {
    const { container } = renderButton();

    fireEvent.contextMenu(getButton(container));

    expect(container.textContent).toContain('Terminal');
    expect(container.textContent).toContain('Open');
  });

  it('renders recommended app details', () => {
    const { container } = renderButton({
      variant: 'recommendedApp',
      details: 'Command line',
    });

    expect(container.textContent).toContain('Command line');
  });
});
