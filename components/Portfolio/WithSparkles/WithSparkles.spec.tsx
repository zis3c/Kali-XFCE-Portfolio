import React from 'react';
import { renderWithProviders } from '../../../test/testUtils';
import WithSparkles from './WithSparkles';

describe('Portfolio WithSparkles', () => {
  beforeEach(() => {
    window.matchMedia = jest.fn().mockReturnValue({
      matches: true,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    });
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('renders the wrapped children and initial sparkles', () => {
    const { container } = renderWithProviders(
      <WithSparkles color="#00ffaa">
        <strong>portfolio</strong>
      </WithSparkles>
    );

    expect(container.textContent).toBe('portfolio');
    expect(container.querySelectorAll('svg')).toHaveLength(3);
  });

  it('renders with reduced motion enabled', () => {
    window.matchMedia = jest.fn().mockReturnValue({
      matches: false,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    });

    const { container } = renderWithProviders(
      <WithSparkles color="#00ffaa">
        <strong>reduced</strong>
      </WithSparkles>
    );

    expect(container.textContent).toBe('reduced');
    expect(container.querySelectorAll('svg')).toHaveLength(3);
  });
});
