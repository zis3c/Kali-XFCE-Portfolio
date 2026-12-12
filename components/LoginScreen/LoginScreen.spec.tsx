import React from 'react';
import { act } from 'react';
import { fireEvent, render } from '@testing-library/react';
import LoginScreen from './LoginScreen';

describe('LoginScreen', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, NEXT_PUBLIC_DEMO_PASSWORD: '1234' };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('renders nothing when hidden', () => {
    const { container } = render(
      <LoginScreen isVisible={false} onLoginComplete={jest.fn()} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders the login prompt for the demo user', () => {
    const { container } = render(
      <LoginScreen isVisible={true} onLoginComplete={jest.fn()} />
    );

    expect(container.textContent).toContain('zis3c');
    expect(container.querySelectorAll('input[type="password"]')).toHaveLength(
      1
    );
  });

  it('rejects an incorrect password', () => {
    const { container } = render(
      <LoginScreen isVisible={true} onLoginComplete={jest.fn()} />
    );

    fireEvent.change(container.querySelector('input') as HTMLInputElement, {
      target: { value: 'wrong-password' },
    });
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);

    expect(container.textContent).toContain('Authentication failed');
  });

  it('completes the login sequence with the demo password', () => {
    jest.useFakeTimers();
    const onLoginComplete = jest.fn();
    const { container } = render(
      <LoginScreen isVisible={true} onLoginComplete={onLoginComplete} />
    );

    fireEvent.change(container.querySelector('input') as HTMLInputElement, {
      target: { value: '1234' },
    });
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);

    expect(container.textContent).toContain('Authenticating');

    act(() => {
      jest.advanceTimersByTime(700);
    });
    expect(container.textContent).toContain('Starting Xfce session');

    act(() => {
      jest.advanceTimersByTime(900);
    });
    expect(onLoginComplete).toHaveBeenCalledTimes(1);

    jest.useRealTimers();
  });

  it('clears the error as soon as the user types again', () => {
    const { container } = render(
      <LoginScreen isVisible={true} onLoginComplete={jest.fn()} />
    );

    const input = container.querySelector('input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'wrong' } });
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);
    expect(container.textContent).toContain('Authentication failed');

    fireEvent.change(input, { target: { value: '1' } });
    expect(container.textContent).not.toContain('Authentication failed');
  });
});
