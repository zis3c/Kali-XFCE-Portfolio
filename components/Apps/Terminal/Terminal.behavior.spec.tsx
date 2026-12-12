import React from 'react';
import { act } from 'react';
import { fireEvent } from '@testing-library/react';
import {
  queryStyled,
  queryStyledAll,
  renderWithProviders,
} from '../../../test/testUtils';
import Terminal from './Terminal';
import * as Styled from './Terminal.styles';

let container: HTMLElement;

const setup = () => {
  window.localStorage.clear();
  container = renderWithProviders(<Terminal />).container;
  return container;
};

const input = (): HTMLInputElement =>
  queryStyled(container, Styled.Input) as HTMLInputElement;
const form = (): HTMLFormElement =>
  container.querySelector('form') as HTMLFormElement;

const submit = async (value: string, advanceMs = 400) => {
  fireEvent.change(input(), { target: { value } });
  await act(async () => {
    fireEvent.submit(form());
    jest.advanceTimersByTime(advanceMs);
    await Promise.resolve();
    await Promise.resolve();
  });
};

describe('Terminal behavior', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
    window.localStorage.clear();
  });

  it('shows the boot banner', () => {
    setup();

    expect(container.textContent).toContain('Last login');
    expect(container.textContent).toContain(
      "Type 'help' for available commands."
    );
    expect(container.textContent).toContain('zis3c@kali');
  });

  it('runs whoami', async () => {
    setup();

    await submit('whoami');

    expect(container.textContent).toContain('zis3c');
  });

  it('runs an unknown command and reports an error', async () => {
    setup();

    await submit('definitely-not-a-command');

    expect(container.textContent).toContain('definitely-not-a-command');
  });

  it('clears the screen with the clear command', async () => {
    setup();
    expect(container.textContent).toContain('Last login');

    await submit('clear');

    expect(container.textContent).not.toContain('Last login');
  });

  it('autocompletes a command with Tab', () => {
    setup();

    fireEvent.change(input(), { target: { value: 'whoam' } });
    fireEvent.keyDown(input(), { key: 'Tab' });

    expect(input().value).toBe('whoami ');
  });

  it('clears the screen with Ctrl+L', () => {
    setup();

    fireEvent.keyDown(input(), { key: 'l', ctrlKey: true });

    expect(container.textContent).not.toContain('Last login');
  });

  it('switches terminal themes', () => {
    setup();

    fireEvent.change(queryStyled(container, Styled.ThemeSelect) as Element, {
      target: { value: 'Green Phosphor' },
    });

    expect(
      (queryStyled(container, Styled.ThemeSelect) as HTMLSelectElement).value
    ).toBe('Green Phosphor');
  });

  it('adds a new tab', () => {
    setup();

    fireEvent.click(
      queryStyled(container, Styled.AddTabButton) as HTMLButtonElement
    );

    expect(queryStyledAll(container, Styled.TabButton)).toHaveLength(2);
  });

  it('enters a root shell with the sudo password and exits', async () => {
    setup();

    await submit('sudo');
    expect(container.textContent).toContain('[sudo] password for zis3c');

    ['1', '2', '3', '4'].forEach((key) => {
      fireEvent.keyDown(input(), { key });
    });

    await submit('', 400);
    expect(container.textContent).toContain('root shell activated');

    await submit('exit');
    expect(container.textContent).toContain('logout');
  });

  it('recalls previous commands with the arrow keys', async () => {
    setup();

    await submit('whoami');

    fireEvent.keyDown(input(), { key: 'ArrowUp' });

    expect(input().value).toBe('whoami');
  });

  it('cancels the current line with Ctrl+C', () => {
    setup();

    fireEvent.change(input(), { target: { value: 'ls' } });
    fireEvent.keyDown(input(), { key: 'c', ctrlKey: true });

    expect(input().value).toBe('');
    expect(container.textContent).toContain('ls^C');
  });
});
