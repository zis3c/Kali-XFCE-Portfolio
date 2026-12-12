import React from 'react';
import { render } from '@testing-library/react';
import * as Icons from './KaliIcons';

interface IconProps {
  size?: number;
  color?: string;
  className?: string;
}

const icons = Object.entries(Icons) as Array<
  [string, React.ComponentType<IconProps>]
>;

describe('KaliIcons', () => {
  it.each(icons)('renders %s with defaults', (_name, Icon) => {
    const { container } = render(<Icon />);
    expect(container.querySelectorAll('svg').length).toBeGreaterThan(0);
  });

  it.each(icons)('renders %s with explicit props', (_name, Icon) => {
    const { container } = render(
      <Icon size={11} color="#abcdef" className="test-icon" />
    );
    const svg = container.querySelector('svg') as SVGElement;

    expect(svg.getAttribute('width')).toBe('11');
    expect(svg.getAttribute('class')).toBe('test-icon');
  });
});
