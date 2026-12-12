import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { queryStyledAll, storeFactory } from '../../test/testUtils';
import { mockReduxStore } from '../../test/mockReduxStore';
import { useSystemDesign } from '../../design-system/useSystemDesign';
import { SESSION_ACTION_EVENT } from '../../utils/session-actions';
import AppCenter from './AppCenter';
import * as Styled from './AppCenter.styles';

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

const getSearchInput = (): HTMLElement =>
  screen.getByPlaceholderText('Search...');

describe('AppCenter behavior', () => {
  it('shows the favorite apps by default', () => {
    const { container } = setup();
    expect(queryStyledAll(container, Styled.AppItem)).toHaveLength(6);
  });

  it('filters apps by category', () => {
    const { container } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Development' }));

    expect(queryStyledAll(container, Styled.AppItem)).toHaveLength(3);
  });

  it('filters apps by search term', () => {
    const { container } = setup();

    fireEvent.change(getSearchInput(), { target: { value: 'chrome' } });

    expect(queryStyledAll(container, Styled.AppItem)).toHaveLength(1);
    expect(container.textContent).toContain('Google Chrome');
  });

  it('shows an empty state when nothing matches', () => {
    const { container } = setup();

    fireEvent.change(getSearchInput(), { target: { value: 'zzzz' } });

    expect(container.textContent).toContain('No applications found');
  });

  it('opens the selected app with Enter', () => {
    const { store } = setup();

    fireEvent.change(getSearchInput(), { target: { value: 'terminal' } });
    fireEvent.keyDown(getSearchInput(), { key: 'Enter' });

    expect(store.getState().windows.openedWindows).toHaveLength(1);
    expect(store.getState().windows.openedWindows[0].windowName).toContain(
      'Terminal'
    );
  });

  it('moves the active app with arrow keys', () => {
    const { container } = setup();
    const items = queryStyledAll(container, Styled.AppItem);
    const activeClassName = items[0].className;

    fireEvent.keyDown(getSearchInput(), { key: 'ArrowDown' });
    expect(queryStyledAll(container, Styled.AppItem)[1].className).toBe(
      activeClassName
    );

    fireEvent.keyDown(getSearchInput(), { key: 'ArrowUp' });
    expect(queryStyledAll(container, Styled.AppItem)[0].className).toBe(
      activeClassName
    );
  });

  it('dispatches the logout session action from the footer', () => {
    setup();
    const listener = jest.fn();
    window.addEventListener(SESSION_ACTION_EVENT, listener);

    fireEvent.click(screen.getByRole('button', { name: 'Log Out' }));

    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe('logout');

    window.removeEventListener(SESSION_ACTION_EVENT, listener);
  });

  it('dispatches the restart session action from the footer', () => {
    setup();
    const listener = jest.fn();
    window.addEventListener(SESSION_ACTION_EVENT, listener);

    fireEvent.click(screen.getByRole('button', { name: 'Restart' }));

    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe('restart');

    window.removeEventListener(SESSION_ACTION_EVENT, listener);
  });
});
