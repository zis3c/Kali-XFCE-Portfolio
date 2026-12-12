import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { storeFactory } from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import AppCenter from './AppCenter';

const { darkTheme } = useSystemDesign();

const setup = () => {
  const store = storeFactory(mockReduxStore);
  const { container } = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <AppCenter />
      </Provider>
    </ThemeProvider>
  );
  return { container, store };
};

const clickCategory = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const clickApp = (name: string) => fireEvent.click(screen.getByText(name));

describe('AppCenter coverage', () => {
  it('opens every favorite app action', () => {
    const { store } = setup();

    for (const name of [
      'Thunar File Manager',
      'Mousepad',
      'Google Chrome',
      'Projects',
      'Contact',
    ]) {
      clickApp(name);
    }

    expect(
      store.getState().windows.openedWindows.length
    ).toBeGreaterThanOrEqual(4);
  });

  it('opens terminal from favorites', () => {
    const { store } = setup();

    clickApp('Terminal Emulator');

    expect(store.getState().windows.openedWindows).toHaveLength(1);
    expect(store.getState().windows.openedWindows[0].windowName).toContain(
      'Terminal'
    );
  });

  it('opens development apps', () => {
    const { store } = setup();
    clickCategory('Development');

    clickApp('Skills');
    clickApp('Projects');

    expect(store.getState().windows.openedWindows.length).toBe(2);
  });

  it('opens internet apps', () => {
    const { store } = setup();
    clickCategory('Internet');

    clickApp('Google Chrome');

    expect(store.getState().windows.openedWindows).toHaveLength(1);
  });

  it('handles the settings manager no-op action', () => {
    const { store } = setup();
    clickCategory('Settings');

    clickApp('Settings Manager');

    expect(store.getState().windows.openedWindows).toHaveLength(0);
  });

  it('opens the selected app with Enter', () => {
    const { store } = setup();

    fireEvent.change(screen.getByPlaceholderText('Search...'), {
      target: { value: 'mousepad' },
    });
    fireEvent.keyDown(screen.getByPlaceholderText('Search...'), {
      key: 'Enter',
    });

    expect(store.getState().windows.openedWindows).toHaveLength(1);
    expect(store.getState().windows.openedWindows[0].windowName).toContain(
      'Mousepad'
    );
  });
});
