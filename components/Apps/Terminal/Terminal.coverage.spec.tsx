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

const TAB_META_KEY = 'kali_terminal_tabs_v1';
const STATE_KEY = 'kali_terminal_state_v1_tab_';

let container: HTMLElement;

const setup = () => {
  container = renderWithProviders(<Terminal />).container;
  return container;
};

const input = (): HTMLInputElement =>
  queryStyled(container, Styled.Input) as HTMLInputElement;
const form = (): HTMLFormElement =>
  container.querySelector('form') as HTMLFormElement;

const run = async (value: string) => {
  fireEvent.change(input(), { target: { value } });
  await act(async () => {
    fireEvent.submit(form());
    for (let i = 0; i < 10; i += 1) {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
    }
  });
};

const typeKey = (key: string) => {
  act(() => {
    fireEvent.keyDown(input(), { key });
  });
};

describe('Terminal coverage', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    window.localStorage.clear();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
    window.localStorage.clear();
  });

  it('restores persisted tabs and terminal state', () => {
    window.localStorage.setItem(
      TAB_META_KEY,
      JSON.stringify([{ id: 2, label: 'Restored' }])
    );
    window.localStorage.setItem(
      `${STATE_KEY}2`,
      JSON.stringify({
        history: [{ type: 'output', content: 'RESTORED' }],
        commandHistory: ['pwd'],
        currentPath: '/root',
        isRoot: true,
        selectedTheme: 'Light Console',
        previousUserPath: '~',
      })
    );

    setup();

    expect(container.textContent).toContain('Restored');
    expect(container.textContent).toContain('RESTORED');
    expect(container.textContent).toContain('root@kali');
    expect(
      (queryStyled(container, Styled.ThemeSelect) as HTMLSelectElement).value
    ).toBe('Light Console');
  });

  it('resets when persisted tabs are corrupt', () => {
    window.localStorage.setItem(TAB_META_KEY, 'not-json');

    setup();

    expect(container.textContent).toContain('Last login');
  });

  it('resets when a persisted tab payload is corrupt', () => {
    window.localStorage.setItem(
      TAB_META_KEY,
      JSON.stringify([{ id: 1, label: 'Tab 1' }])
    );
    window.localStorage.setItem(`${STATE_KEY}1`, 'not-json');

    setup();

    expect(container.textContent).toContain('Last login');
  });

  it('streams heavy command output', async () => {
    setup();

    await run('nmap --version');

    expect(container.textContent?.toLowerCase()).toContain('nmap');
  });

  it('blocks root-only paths for non-root users', async () => {
    setup();

    await run('cat /etc/shadow');
    expect(container.textContent).toContain('Permission denied');

    await run('ls /root');
    expect(container.textContent).toContain("cannot access '/root'");

    await run('cd /root');
    expect(container.textContent).toContain("cannot access '/root'");
  });

  it('prints the command history', async () => {
    setup();

    await run('whoami');
    await run('cat ~/.bash_history');

    expect(container.textContent).toContain('1  whoami');
  });

  it('handles wrong and correct sudo passwords', async () => {
    setup();

    await run('sudo');
    typeKey('Enter');
    typeKey('9');
    await run('');

    expect(container.textContent).toContain('Sorry, try again.');

    await run('sudo');
    typeKey('1');
    typeKey('2');
    typeKey('3');
    typeKey('4');
    typeKey('Backspace');
    typeKey('4');
    await run('');

    expect(container.textContent).toContain('root shell activated');

    await run('exit');
    expect(container.textContent).toContain('logout');
  });

  it('echoes empty commands and handles !! history', async () => {
    setup();

    await run('');
    await run('!!');

    expect(container.textContent).toContain('bash: !!: event not found');

    await run('whoami');
    await run('!!');

    expect(container.textContent).toContain('zis3c@kali');
  });

  it('runs chained commands and clear chains', async () => {
    setup();

    await run('whoami; pwd');
    expect(container.textContent).toContain('/home/zis3c');

    await run('whoami; clear');
    expect(container.textContent).not.toContain('Last login');

    await run('whoami;;pwd');
    expect(container.textContent).toContain('zis3c');
  });

  it('supports line editing keyboard shortcuts', () => {
    setup();
    const node = input();
    const rangeSpy = jest.spyOn(node, 'setSelectionRange');

    fireEvent.change(node, { target: { value: 'abcdef' } });
    node.setSelectionRange(3, 3);
    fireEvent.keyDown(node, { key: 'u', ctrlKey: true });
    expect(input().value).toBe('def');

    fireEvent.change(input(), { target: { value: 'one two' } });
    node.setSelectionRange(7, 7);
    fireEvent.keyDown(input(), { key: 'w', ctrlKey: true });
    expect(input().value).toBe('one');

    fireEvent.change(input(), { target: { value: 'abcdef' } });
    node.setSelectionRange(3, 3);
    fireEvent.keyDown(input(), { key: 'k', ctrlKey: true });
    expect(input().value).toBe('abc');

    fireEvent.keyDown(input(), { key: 'a', ctrlKey: true });
    fireEvent.keyDown(input(), { key: 'e', ctrlKey: true });
    expect(rangeSpy).toHaveBeenCalled();
  });

  it('recalls commands with arrows and resets on ArrowDown', async () => {
    setup();
    await run('whoami');

    fireEvent.keyDown(input(), { key: 'ArrowUp' });
    expect(input().value).toBe('whoami');

    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    expect(input().value).toBe('');
  });

  it('lists multiple command matches after repeated Tab', () => {
    setup();

    fireEvent.change(input(), { target: { value: 'c' } });
    act(() => {
      fireEvent.keyDown(input(), { key: 'Tab' });
    });
    act(() => {
      fireEvent.keyDown(input(), { key: 'Tab' });
    });

    expect(container.textContent).toContain('clear  cd  cat');

    fireEvent.keyDown(input(), { key: 'x' });
  });

  it('autocompletes files and directories with Tab', () => {
    setup();

    fireEvent.change(input(), { target: { value: 'cat ab' } });
    fireEvent.keyDown(input(), { key: 'Tab' });
    expect(input().value).toBe('cat about.txt ');

    fireEvent.change(input(), { target: { value: 'cd Proj' } });
    fireEvent.keyDown(input(), { key: 'Tab' });
    expect(input().value).toBe('cd Projects/');

    fireEvent.change(input(), { target: { value: 'cd zzz' } });
    fireEvent.keyDown(input(), { key: 'Tab' });
    expect(input().value).toBe('cd zzz');
  });

  it('focuses the input when the terminal is clicked', () => {
    setup();
    const node = input();
    const focusSpy = jest.spyOn(node, 'focus');

    fireEvent.click(queryStyled(container, Styled.Container) as Element);

    expect(focusSpy).toHaveBeenCalled();
  });

  it('switches between tabs', () => {
    setup();
    const tabs = () =>
      queryStyledAll(container, Styled.TabButton) as HTMLElement[];
    const activeClass = tabs()[0].className;

    fireEvent.click(
      queryStyled(container, Styled.AddTabButton) as HTMLButtonElement
    );
    expect(tabs()).toHaveLength(2);
    expect(tabs()[0].className).not.toBe(activeClass);

    fireEvent.click(tabs()[0]);
    expect(tabs()[0].className).toBe(activeClass);
  });

  it('persists the terminal state to storage', async () => {
    setup();
    await run('pwd');

    expect(window.localStorage.getItem(TAB_META_KEY)).toContain('Tab 1');
    expect(window.localStorage.getItem(`${STATE_KEY}1`)).toContain(
      'commandHistory'
    );
  });
});
