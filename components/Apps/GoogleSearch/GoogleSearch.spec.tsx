import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test/testUtils';
import GoogleSearch from './GoogleSearch';

const setup = (searchQuery?: string) => {
  const { container } = renderWithProviders(
    <GoogleSearch searchQuery={searchQuery} />
  );
  const input = (): HTMLInputElement =>
    container.querySelector('input') as HTMLInputElement;
  const frameSrc = (): string | null =>
    (container.querySelector('iframe') as HTMLIFrameElement).getAttribute(
      'src'
    );
  const navButtons = (): HTMLElement[] =>
    Array.from(container.querySelectorAll('button')).filter((node) =>
      /^[<>]$/.test(node.textContent || '')
    );
  return { container, input, frameSrc, navButtons };
};

describe('GoogleSearch', () => {
  it('loads the Google homepage by default', () => {
    const { frameSrc } = setup();

    expect(frameSrc()).toBe('https://www.google.com/webhp?igu=1');
  });

  it('builds a search URL from the initial query', () => {
    const { frameSrc } = setup('kali linux');

    expect(frameSrc()).toBe('https://www.google.com/search?q=kali%20linux');
  });

  it('navigates to a typed URL on Enter', () => {
    const { input, frameSrc } = setup();

    fireEvent.change(input(), { target: { value: 'example.com' } });
    fireEvent.keyDown(input(), { key: 'Enter' });

    expect(frameSrc()).toBe('https://example.com');
  });

  it('turns free text into a Google search', () => {
    const { input, frameSrc } = setup();

    fireEvent.change(input(), { target: { value: 'nmap cheatsheet' } });
    fireEvent.keyDown(input(), { key: 'Enter' });

    expect(frameSrc()).toBe(
      'https://www.google.com/search?q=nmap%20cheatsheet'
    );
  });

  it('navigates with the Go button', () => {
    const { input, frameSrc } = setup();

    fireEvent.change(input(), { target: { value: 'https://kali.org' } });
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));

    expect(frameSrc()).toBe('https://kali.org');
  });

  it('supports back and forward navigation', () => {
    const { input, frameSrc, navButtons } = setup();

    fireEvent.change(input(), { target: { value: 'example.com' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(frameSrc()).toBe('https://example.com');

    fireEvent.click(navButtons()[0]);
    expect(frameSrc()).toBe('https://www.google.com/webhp?igu=1');

    fireEvent.click(navButtons()[1]);
    expect(frameSrc()).toBe('https://example.com');
  });

  it('shows history suggestions while typing', () => {
    const { container, input } = setup();

    fireEvent.change(input(), { target: { value: 'example.com' } });
    fireEvent.keyDown(input(), { key: 'Enter' });
    fireEvent.focus(input());

    expect(container.textContent).toContain('https://example.com');
  });
});
