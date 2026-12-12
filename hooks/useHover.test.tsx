import React, { useRef } from 'react';
import { act } from 'react';
import { render } from '@testing-library/react';
import useHover from './useHover';

const Harness = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isHovering = useHover(ref);
  return <div ref={ref} data-hover={isHovering} />;
};

const NullRefHarness = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isHovering = useHover(ref);
  return <span data-hover={isHovering} />;
};

describe('useHover', () => {
  it('tracks mouse enter, move, and leave', () => {
    const { container } = render(<Harness />);
    const node = container.querySelector('div') as HTMLDivElement;

    act(() => {
      node.dispatchEvent(new MouseEvent('mouseenter'));
    });
    expect(node.getAttribute('data-hover')).toBe('true');

    act(() => {
      node.dispatchEvent(new MouseEvent('mousemove'));
    });
    expect(node.getAttribute('data-hover')).toBe('true');

    act(() => {
      node.dispatchEvent(new MouseEvent('mouseleave'));
    });
    expect(node.getAttribute('data-hover')).toBe('false');
  });

  it('does nothing when the ref is empty', () => {
    const { container } = render(<NullRefHarness />);
    const node = container.querySelector('span') as HTMLSpanElement;

    expect(node.getAttribute('data-hover')).toBe('false');
  });
});
