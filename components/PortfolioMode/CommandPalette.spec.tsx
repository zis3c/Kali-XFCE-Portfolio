import React from 'react';
import { fireEvent } from '@testing-library/react';
import {
  renderWithProviders,
  queryStyled,
  queryStyledAll,
} from '../../test/testUtils';
import CommandPalette from './CommandPalette';
import * as Styled from './PortfolioMode.styles';

const actions = [
  { label: 'Go to About', run: jest.fn() },
  { label: 'Toggle Theme', run: jest.fn() },
];

const setup = (isOpen = true) => {
  const onClose = jest.fn();
  const { container } = renderWithProviders(
    <CommandPalette
      isOpen={isOpen}
      actions={actions}
      paletteIndex={1}
      onClose={onClose}
    />
  );
  return { container, onClose };
};

describe('CommandPalette', () => {
  it('renders nothing when closed', () => {
    const { container } = setup(false);
    expect(container).toBeEmptyDOMElement();
  });

  it('runs the selected action and closes', () => {
    const { container, onClose } = setup();

    const items = queryStyledAll(container, Styled.PaletteItem);
    expect(items).toHaveLength(actions.length);
    expect(items[1].className).not.toBe(items[0].className);

    fireEvent.click(items[0] as HTMLElement);

    expect(actions[0].run).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes from the overlay and keeps the panel click contained', () => {
    const { container, onClose } = setup();

    fireEvent.click(queryStyled(container, Styled.PalettePanel) as HTMLElement);
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(
      queryStyled(container, Styled.PaletteOverlay) as HTMLElement
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
