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
import DesktopApps from './DesktopApps';
import * as Styled from './DesktopApps.styles';
import * as ButtonStyled from '../DesktopButton/DesktopButton.styles';

const { darkTheme } = useSystemDesign();

const renderDesktopApps = (ui = {}) => {
  const store = storeFactory({
    ...mockReduxStore,
    ui: { ...mockReduxStore.ui, ...ui },
  });
  const result = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <DesktopApps />
      </Provider>
    </ThemeProvider>
  );
  return { ...result, store };
};

const getIcons = (container: HTMLElement) =>
  queryStyledAll(container, ButtonStyled.ButtonContainer) as HTMLElement[];

const getDraggableNode = (element: HTMLElement) =>
  element.closest('.react-draggable') as HTMLElement;

describe('DesktopApps coverage', () => {
  it('sorts icons by name and date', () => {
    const byName = renderDesktopApps({ sortDesktopIconsBy: 'name' });
    expect(getIcons(byName.container)).toHaveLength(6);

    const byDate = renderDesktopApps({ sortDesktopIconsBy: 'date' });
    expect(getIcons(byDate.container)).toHaveLength(6);
  });

  it('draws a selection box while dragging and ends on mouse up', () => {
    const { container } = renderDesktopApps();
    const desktop = queryStyled(
      container,
      Styled.DesktopContainer
    ) as HTMLElement;

    fireEvent.mouseDown(desktop, { clientX: 20, clientY: 20 });
    fireEvent.mouseMove(desktop, { clientX: 100, clientY: 100 });

    expect(queryStyledAll(container, Styled.SelectionBox)).toHaveLength(1);

    fireEvent.mouseUp(desktop);

    expect(queryStyledAll(container, Styled.SelectionBox)).toHaveLength(0);
  });

  it('clears the selection when clicking on an icon target', () => {
    const { container } = renderDesktopApps();

    fireEvent.mouseDown(getIcons(container)[0]);

    expect(queryStyledAll(container, Styled.SelectionBox)).toHaveLength(0);
  });

  it('ends selection on mouse leave', () => {
    const { container } = renderDesktopApps();
    const desktop = queryStyled(
      container,
      Styled.DesktopContainer
    ) as HTMLElement;

    fireEvent.mouseDown(desktop, { clientX: 20, clientY: 20 });
    expect(queryStyledAll(container, Styled.SelectionBox)).toHaveLength(1);

    fireEvent.mouseLeave(desktop);

    expect(queryStyledAll(container, Styled.SelectionBox)).toHaveLength(0);
  });

  it('swaps two icons when dragged onto the same grid cell', () => {
    const { container } = renderDesktopApps();
    const desktop = queryStyled(
      container,
      Styled.DesktopContainer
    ) as HTMLElement;
    Object.defineProperty(desktop, 'clientWidth', {
      value: 1000,
      configurable: true,
    });
    Object.defineProperty(desktop, 'clientHeight', {
      value: 1000,
      configurable: true,
    });

    fireEvent.mouseDown(getIcons(container)[0], { clientX: 10, clientY: 10 });
    fireEvent.mouseMove(document, { clientX: 10, clientY: 94 });
    fireEvent.mouseUp(document, { clientX: 10, clientY: 94 });

    expect(getDraggableNode(getIcons(container)[1]).style.transform).toBe(
      'translate(12px,12px)'
    );
  });

  it('toggles multi-selection with control click', () => {
    const { container } = renderDesktopApps();
    const initialClassName = getIcons(container)[0].className;

    fireEvent.click(getIcons(container)[0], { ctrlKey: true });
    expect(getIcons(container)[0].className).not.toBe(initialClassName);

    fireEvent.click(getIcons(container)[0], { ctrlKey: true });
    expect(getIcons(container)[0].className).toBe(initialClassName);
  });

  it('selects a single icon on a normal click', () => {
    const { container } = renderDesktopApps();
    const initialClassName = getIcons(container)[0].className;

    fireEvent.click(getIcons(container)[0]);

    expect(getIcons(container)[0].className).not.toBe(initialClassName);
  });
});
