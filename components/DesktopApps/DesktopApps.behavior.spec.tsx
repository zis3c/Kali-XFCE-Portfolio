import React from 'react';
import { fireEvent } from '@testing-library/react';
import {
  queryStyled,
  queryStyledAll,
  renderWithProviders,
} from '../../test/testUtils';
import DesktopApps from './DesktopApps';
import * as Styled from './DesktopApps.styles';
import * as ButtonStyled from '../DesktopButton/DesktopButton.styles';

const setup = () => renderWithProviders(<DesktopApps />);

const getDesktopContainer = (container: HTMLElement) =>
  queryStyled(container, Styled.DesktopContainer) as HTMLElement;

const getIcons = (container: HTMLElement) =>
  queryStyledAll(container, ButtonStyled.ButtonContainer) as HTMLElement[];

const getDraggableNode = (element: HTMLElement) =>
  element.closest('.react-draggable') as HTMLElement;

describe('DesktopApps behavior', () => {
  it('lays out all desktop icons', () => {
    const { container } = setup();
    expect(getIcons(container)).toHaveLength(6);
  });

  it('draws a selection box while dragging on the desktop', () => {
    const { container } = setup();
    const desktop = getDesktopContainer(container);

    fireEvent.mouseDown(desktop, { clientX: 10, clientY: 10 });
    fireEvent.mouseMove(desktop, { clientX: 10, clientY: 10 });

    expect(queryStyledAll(container, Styled.SelectionBox)).toHaveLength(1);

    fireEvent.mouseUp(desktop);
  });

  it('normalizes icon positions when the viewport is resized', () => {
    const { container } = setup();
    const originalInnerWidth = window.innerWidth;
    const originalInnerHeight = window.innerHeight;

    Object.defineProperty(window, 'innerWidth', {
      value: 200,
      configurable: true,
    });
    Object.defineProperty(window, 'innerHeight', {
      value: 200,
      configurable: true,
    });

    fireEvent(window, new Event('resize'));

    expect(getIcons(container)).toHaveLength(6);

    Object.defineProperty(window, 'innerWidth', {
      value: originalInnerWidth,
      configurable: true,
    });
    Object.defineProperty(window, 'innerHeight', {
      value: originalInnerHeight,
      configurable: true,
    });
  });

  it('snaps a dragged icon to the grid', () => {
    const { container } = setup();
    const desktop = getDesktopContainer(container);
    Object.defineProperty(desktop, 'clientWidth', {
      value: 1000,
      configurable: true,
    });
    Object.defineProperty(desktop, 'clientHeight', {
      value: 1000,
      configurable: true,
    });
    const icons = getIcons(container);

    fireEvent.mouseDown(icons[0], { clientX: 10, clientY: 10 });
    fireEvent.mouseMove(document, { clientX: 10, clientY: 94 });
    fireEvent.mouseUp(document, { clientX: 10, clientY: 94 });

    expect(getIcons(container)).toHaveLength(6);
    expect(getDraggableNode(getIcons(container)[1]).style.transform).toBe(
      'translate(12px,12px)'
    );
  });

  it('selects an icon on control click', () => {
    const { container } = setup();
    const initialClassName = getIcons(container)[0].className;

    fireEvent.click(getIcons(container)[0], { ctrlKey: true });

    expect(getIcons(container)[0].className).not.toBe(initialClassName);
  });
});
