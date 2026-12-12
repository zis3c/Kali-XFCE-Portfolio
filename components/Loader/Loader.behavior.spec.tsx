import React from 'react';
import { act } from 'react';
import { render } from '@testing-library/react';
import Loader from './Loader';
import { queryStyledAll } from '../../test/testUtils';
import * as Styled from './Loader.styles';

describe('Loader behavior', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('streams the boot sequence over time', () => {
    const { container } = render(
      <Loader
        isOnScreen={true}
        loadingDuration={1400}
        onBootComplete={jest.fn()}
      />
    );

    expect(queryStyledAll(container, Styled.BootLine)).toHaveLength(0);

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(queryStyledAll(container, Styled.BootLine).length).toBeGreaterThan(
      0
    );
    expect(container.textContent).toContain('Linux version');
  });

  it('calls onBootComplete when the duration elapses', () => {
    const onBootComplete = jest.fn();
    render(
      <Loader
        isOnScreen={true}
        loadingDuration={1400}
        onBootComplete={onBootComplete}
      />
    );

    act(() => {
      jest.advanceTimersByTime(1400);
    });

    expect(onBootComplete).toHaveBeenCalledTimes(1);
  });

  it('can be skipped with Enter', () => {
    const onBootComplete = jest.fn();
    render(
      <Loader
        isOnScreen={true}
        loadingDuration={3000}
        onBootComplete={onBootComplete}
      />
    );

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });

    expect(onBootComplete).toHaveBeenCalledTimes(1);
  });

  it('can be skipped with a click', () => {
    const onBootComplete = jest.fn();
    render(
      <Loader
        isOnScreen={true}
        loadingDuration={3000}
        onBootComplete={onBootComplete}
      />
    );

    act(() => {
      window.dispatchEvent(new MouseEvent('click'));
    });

    expect(onBootComplete).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when not on screen', () => {
    const { container } = render(
      <Loader
        isOnScreen={false}
        loadingDuration={3000}
        onBootComplete={jest.fn()}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });
});
