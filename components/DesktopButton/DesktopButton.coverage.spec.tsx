import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { queryStyled, storeFactory } from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import DesktopButton from './DesktopButton';
import * as Styled from './DesktopButton.styles';

const { darkTheme } = useSystemDesign();

const KaliIds = [
  'KALI_TERMINAL',
  'KALI_FILEMANAGER',
  'KALI_USER',
  'KALI_FOLDER',
  'KALI_CODE',
  'KALI_MAIL',
  'KALI_SETTINGS',
  'KALI_TEXTFILE',
];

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
  return { ...result, store };
};

const getButton = (container: HTMLElement) =>
  queryStyled(container, Styled.ButtonContainer) as Element;

describe('DesktopButton coverage', () => {
  it.each(KaliIds)('renders the %s icon', (iconSrc) => {
    const { container } = renderButton({ iconSrc });
    expect(container.querySelectorAll('svg').length).toBeGreaterThan(0);
  });

  it('renders image icons for unknown sources', () => {
    const { container } = renderButton({
      iconSrc: '/assets/icons/custom.png',
    });

    const images = container.querySelectorAll('img');
    expect(images).toHaveLength(1);
    expect(images[0].getAttribute('src')).toContain(
      encodeURIComponent('/assets/icons/custom.png')
    );
  });

  it('opens and closes the context menu', () => {
    const { container } = renderButton();

    fireEvent.contextMenu(getButton(container));
    expect(container.textContent).toContain('Move to Trash');

    fireEvent.click(document.body);

    expect(container.textContent).not.toContain('Move to Trash');
  });

  it('detects FileManager components by name', () => {
    const FileManagerStub = () => null;
    Object.defineProperty(FileManagerStub, 'name', { value: 'FileManager' });
    const { container, store } = renderButton({
      iconSrc: '/assets/icons/custom.png',
      willOpenWindowWith: <FileManagerStub />,
    });

    fireEvent.doubleClick(getButton(container));

    expect(store.getState().windows.openedWindows[0].windowName).toBe(
      'File Manager'
    );
  });

  it('opens a window on double click', () => {
    const { container, store } = renderButton();

    fireEvent.doubleClick(getButton(container));

    expect(store.getState().windows.openedWindows).toHaveLength(1);
  });
});
