import React from 'react';
import { act } from 'react';
import { render } from '@testing-library/react';
import { useGetMouseCoordinates } from './useGetMouseCoordinates';

const Harness = () => {
  const { x, y } = useGetMouseCoordinates();
  return <div data-x={x} data-y={y} />;
};

describe('useGetMouseCoordinates', () => {
  it('tracks context menu clicks and removes the listener', () => {
    const { container, unmount } = render(<Harness />);
    const node = container.querySelector('div') as HTMLDivElement;

    expect(node.getAttribute('data-x')).toBe('0');

    act(() => {
      document.dispatchEvent(
        new MouseEvent('contextmenu', { clientX: 12, clientY: 34 })
      );
    });

    expect(node.getAttribute('data-x')).toBe('12');
    expect(node.getAttribute('data-y')).toBe('34');

    unmount();
  });
});
