import React from 'react';
import { screen } from '@testing-library/react';
import DesktopLayout from './DesktopLayout';
import { renderWithProviders } from '../../test/testUtils';

jest.mock('next/head', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe('DesktopLayout wrapper component', () => {
  const setup = () =>
    renderWithProviders(
      <DesktopLayout title="Some Title" entranceAnimationDelay={777}>
        <h1>🍏Apples are nutritious🍏</h1>
      </DesktopLayout>
    );

  it('should render with no errors', () => {
    const { container } = setup();
    expect(container.firstChild).not.toBeNull();
  });

  it('should render correct title', () => {
    const { container } = setup();
    const head = container.querySelector('title');

    expect(head).not.toBeNull();
    expect(head).toHaveTextContent('Some Title');
  });
  it('should render wrapped children', () => {
    setup();
    const children = screen.getByRole('heading', {
      level: 1,
      name: '🍏Apples are nutritious🍏',
    });
    expect(children).toBeInTheDocument();
  });
  it('should render System Tray', () => {
    setup();
    const navbar = screen.getByTitle('Applications');
    expect(navbar).toBeInTheDocument();
  });
});
