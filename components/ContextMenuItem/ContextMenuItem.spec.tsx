import React from 'react';
import { queryStyledAll, renderWithProviders } from '../../test/testUtils';
import ContextMenuItem, { IContextMenuItem } from './ContextMenuItem';
import * as Styled from './ContextMenuItem.styles';

const setup = (props: IContextMenuItem) => {
  return renderWithProviders(<ContextMenuItem {...props} />);
};

describe('ContextMenuItem', () => {
  describe('link WITHOUT additional context menu on hover', () => {
    let container: HTMLElement;

    beforeEach(() => {
      ({ container } = setup({ id: 1, text: 'TOMATO', action: null }));
    });

    it('should render without throwing an error', () => {
      expect(container).toBeInTheDocument();
    });

    it('should render correct text content', () => {
      const contextItemText = container.querySelector('span.label');
      expect(contextItemText?.textContent).toBe('TOMATO');
    });
    it('should not render chevron icon with no hoverMenuItems', () => {
      const chevronIcon = container.querySelectorAll('svg');
      expect(chevronIcon).toHaveLength(0);
    });
    it('should not render additional context menu with no hoverMenuItems', () => {
      const hoverContextMenuItems = queryStyledAll(
        container,
        Styled.ContextMenuWrapper
      );
      expect(hoverContextMenuItems).toHaveLength(0);
    });
  });

  describe('link WITH additional context menu on hover', () => {
    let container: HTMLElement;

    beforeEach(() => {
      ({ container } = setup({
        id: 1,
        text: 'ASPARAGUS',
        action: null,
        hoverMenuItems: [{ id: 2, text: 'BANANA', action: null }],
      }));
    });

    it('should render without throwing an error', () => {
      expect(container).toBeInTheDocument();
    });

    it('should render correct text content', () => {
      const contextItemText = container.querySelector('span.label');
      expect(contextItemText?.textContent).toBe('ASPARAGUS');
    });
    it('should not render chevron icon with no hoverMenuItems', () => {
      const chevronIcon = container.querySelectorAll('svg');
      expect(chevronIcon).toHaveLength(1);
    });
  });
});
