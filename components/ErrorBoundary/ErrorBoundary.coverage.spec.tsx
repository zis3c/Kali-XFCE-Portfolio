import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import ErrorBoundary from './ErrorBoundary';

describe('ErrorBoundary recovery', () => {
  let consoleErrorSpy: jest.SpyInstance;
  let shouldThrow = true;

  const Recoverable = () => {
    if (shouldThrow) {
      throw new Error('once');
    }
    return <div>recovered</div>;
  };

  beforeEach(() => {
    shouldThrow = true;
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('recovers after Try again when the child stops throwing', () => {
    const { container } = render(
      <ErrorBoundary>
        <Recoverable />
      </ErrorBoundary>
    );

    expect(container.textContent).toContain('Something went wrong');

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(container.textContent).toContain('recovered');
  });
});
