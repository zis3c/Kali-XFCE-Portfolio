import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ExitConfirmModal from './ExitConfirmModal';

const setup = (themeMode: 'terminal' | 'paper' = 'terminal') => {
  const onCancel = jest.fn();
  const onConfirm = jest.fn();
  const { container } = render(
    <ExitConfirmModal
      isOpen={true}
      themeMode={themeMode}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
  return { container, onCancel, onConfirm };
};

describe('ExitConfirmModal', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <ExitConfirmModal
        isOpen={false}
        themeMode="terminal"
        onCancel={jest.fn()}
        onConfirm={jest.fn()}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('confirms leaving portfolio mode', () => {
    const { container, onConfirm } = setup();

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(container.textContent).toContain('Leave Portfolio Mode?');
    fireEvent.click(
      screen.getByRole('button', { name: /return to boot menu/i })
    );

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('cancels leaving portfolio mode', () => {
    const { onCancel } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape', () => {
    const { onCancel } = setup();

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes when the backdrop is clicked but not the card', () => {
    const { onCancel } = setup();
    const dialogNode = screen.getByRole('dialog');

    fireEvent.click(dialogNode);
    expect(onCancel).not.toHaveBeenCalled();

    fireEvent.click(dialogNode.parentElement as HTMLElement);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('renders the light theme variant', () => {
    const { container } = setup('paper');

    expect(container.textContent).toContain('Return to the boot menu?');
  });
});
