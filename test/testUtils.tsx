import React from 'react';
import { Provider } from 'react-redux';
import { AnyAction, applyMiddleware, createStore, Store } from 'redux';
import thunk from 'redux-thunk';
import { ThemeProvider } from 'styled-components';
import { render, RenderResult } from '@testing-library/react';
import { LocalRootState, reducer } from '../store/reducers';
import { useSystemDesign } from '../design-system/useSystemDesign';
import { mockReduxStore } from './mockReduxStore';

/**
 * Create a testing store with imported reducers, middleware, and initial state
 *@param {object} initialState - Initial store for store
 *@function storeFactory
 *@returns {Store} - Redux store
 */
export const storeFactory = (
  initialState: LocalRootState
): Store<LocalRootState, AnyAction> =>
  createStore(reducer, initialState, applyMiddleware(thunk));

const { darkTheme } = useSystemDesign();

type StyledLike = { styledComponentId?: string };

const styledId = (component: unknown): string | undefined =>
  (component as StyledLike).styledComponentId;

export const renderWithProviders = (component: JSX.Element): RenderResult => {
  const store = storeFactory(mockReduxStore);

  return render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>{component}</Provider>
    </ThemeProvider>
  );
};

export const queryStyled = (
  container: HTMLElement,
  component: unknown
): Element | null => {
  const id = styledId(component);
  return id ? container.querySelector(`.${id}`) : null;
};

export const queryStyledAll = (
  container: HTMLElement,
  component: unknown
): Element[] => {
  const id = styledId(component);
  return id ? Array.from(container.querySelectorAll(`.${id}`)) : [];
};
