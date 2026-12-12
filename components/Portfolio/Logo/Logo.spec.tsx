import React from 'react';
import { renderWithProviders } from '../../../test/testUtils';
import Logo from './Logo';

/**
 * Setup function for the component
 * @returns {RenderResult} Render result with the DOM container
 */
const setup = () => {
  return renderWithProviders(<Logo isExpanded={true} />);
};

describe('Logo', () => {
  it('should render without throwing an error', () => {
    let result: ReturnType<typeof setup>;
    expect(() => {
      result = setup();
    }).not.toThrow();
    expect(result!.container).not.toBeEmptyDOMElement();
  });

  it('should render all spans', () => {
    const { container } = setup();
    const spans = container.querySelectorAll('span');
    expect(spans).toHaveLength(4);
  });
  it('should render router link', () => {
    const { container } = setup();
    const link = container.querySelector('a');
    expect(link).not.toBeNull();
    expect(link).toHaveAttribute('href', '/portfolio');
  });
});
