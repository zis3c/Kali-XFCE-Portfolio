import React from 'react';
import { act } from 'react';
import { render } from '@testing-library/react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type MediaListener = (event: MediaQueryListEvent) => void;

const listeners: MediaListener[] = [];
const addListener = jest.fn((listener: MediaListener) => {
  listeners.push(listener);
});
const removeListener = jest.fn((listener: MediaListener) => {
  const index = listeners.indexOf(listener);
  if (index >= 0) listeners.splice(index, 1);
});

const matchMediaMock = (matches: boolean) =>
  jest.fn().mockImplementation(() => ({
    matches,
    addListener,
    removeListener,
  }));

const Harness = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  return <div data-reduced={prefersReducedMotion} />;
};

describe('usePrefersReducedMotion', () => {
  beforeEach(() => {
    listeners.length = 0;
    jest.clearAllMocks();
  });

  it('detects that motion is allowed', () => {
    window.matchMedia = matchMediaMock(true);
    const { container } = render(<Harness />);

    expect(container.querySelector('div')?.getAttribute('data-reduced')).toBe(
      'false'
    );
    expect(addListener).toHaveBeenCalledTimes(1);
  });

  it('detects that motion is reduced', () => {
    window.matchMedia = matchMediaMock(false);
    const { container } = render(<Harness />);

    expect(container.querySelector('div')?.getAttribute('data-reduced')).toBe(
      'true'
    );
  });

  it('updates when the media query changes', () => {
    window.matchMedia = matchMediaMock(false);
    const { container } = render(<Harness />);

    act(() => {
      listeners[0]({ matches: true } as MediaQueryListEvent);
    });

    expect(container.querySelector('div')?.getAttribute('data-reduced')).toBe(
      'false'
    );
  });

  it('removes the listener on unmount', () => {
    window.matchMedia = matchMediaMock(false);
    const { unmount } = render(<Harness />);

    unmount();

    expect(removeListener).toHaveBeenCalledTimes(1);
  });
});
