import React from 'react';
import { act, render } from '@testing-library/react';
import NotificationDaemon from './NotificationDaemon';
import { notifyDesktop } from '../../utils/notifications';

describe('NotificationDaemon behavior', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('renders a toast for desktop notifications and removes it', () => {
    const { container } = render(<NotificationDaemon />);
    expect(container).toBeEmptyDOMElement();

    act(() => {
      notifyDesktop({ title: 'Thunar', message: 'Folder created' });
    });

    expect(container.textContent).toContain('Thunar');
    expect(container.textContent).toContain('Folder created');

    act(() => {
      jest.advanceTimersByTime(3200);
    });

    expect(container).toBeEmptyDOMElement();
  });
});
