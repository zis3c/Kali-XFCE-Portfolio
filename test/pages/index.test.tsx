import React from 'react';
import { act } from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '../../test/testUtils';
import { SESSION_ACTION_EVENT } from '../../utils/session-actions';
import Home from '../../pages/index';

const setup = () => renderWithProviders(<Home title="zis3c@kali" />);

const bootPortfolio = () =>
  screen.getByRole('button', { name: 'Portfolio Mode (default)' });
const bootKali = () =>
  screen.getByRole('button', { name: 'Kali Linux XFCE Mode' });
const portfolioNav = () =>
  screen.queryByRole('navigation', { name: 'Portfolio sections' });
const loader = () => screen.queryByText(/Starting Kali Linux XFCE Desktop/);

describe('Home', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
  });

  it('starts on the boot chooser', () => {
    setup();

    expect(bootPortfolio()).toBeInTheDocument();
    expect(portfolioNav()).toBeNull();
  });

  it('enters portfolio mode and returns to the chooser', () => {
    setup();

    fireEvent.click(bootPortfolio());
    expect(portfolioNav()).not.toBeNull();

    fireEvent.click(
      screen.getByRole('button', { name: 'Open system boot menu' })
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Return to Boot Menu' })
    );

    expect(portfolioNav()).toBeNull();
    expect(bootPortfolio()).toBeInTheDocument();
  });

  it('boots into Kali mode', () => {
    setup();

    fireEvent.click(bootKali());

    expect(loader()).not.toBeNull();
  });

  it('restarts back to the boot menu from a session action', () => {
    setup();

    fireEvent.click(bootKali());

    act(() => {
      window.dispatchEvent(
        new CustomEvent(SESSION_ACTION_EVENT, { detail: 'restart' })
      );
    });

    expect(loader()).toBeNull();
    expect(bootPortfolio()).toBeInTheDocument();
  });

  it('supports keyboard navigation and BIOS hints on the boot menu', () => {
    setup();

    fireEvent.click(bootPortfolio());
    fireEvent.click(
      screen.getByRole('button', { name: 'Open system boot menu' })
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Return to Boot Menu' })
    );

    const activeClass = bootPortfolio().className;

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    });
    expect(bootKali().className).toBe(activeClass);

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2' }));
    });
    expect(screen.getByText(/BIOS setup is protected/)).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F8' }));
    });
    expect(
      screen.getByText(/Advanced boot options opened/)
    ).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });
    expect(loader()).not.toBeNull();
  });

  it('launches Portfolio Mode when pressing Enter on default boot option', () => {
    setup();

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });

    expect(portfolioNav()).not.toBeNull();
  });
});
