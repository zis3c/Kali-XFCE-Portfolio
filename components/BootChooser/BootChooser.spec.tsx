import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { queryStyledAll, renderWithProviders } from '../../test/testUtils';
import BootChooser from './BootChooser';
import * as Styled from './BootChooser.styles';

describe('BootChooser', () => {
  const setup = (
    overrides: Partial<React.ComponentProps<typeof BootChooser>> = {}
  ) => {
    const props = {
      bootHint: 'Use up/down and Enter to choose.',
      selectedBootIndex: 0,
      onSelectBootIndex: jest.fn(),
      onLaunchPortfolio: jest.fn(),
      onLaunchKali: jest.fn(),
      ...overrides,
    };
    const { container } = renderWithProviders(<BootChooser {...props} />);
    return { container, props };
  };

  it('renders both boot targets and the boot hint', () => {
    const { container } = setup();

    expect(container.textContent).toContain('Portfolio Mode (default)');
    expect(container.textContent).toContain('Kali Linux XFCE Mode');
    expect(container.textContent).toContain('Use up/down and Enter to choose.');
  });

  it('launches portfolio mode when the first target is clicked', () => {
    const { props } = setup();

    fireEvent.click(
      screen.getByRole('button', { name: 'Portfolio Mode (default)' })
    );

    expect(props.onSelectBootIndex).toHaveBeenCalledWith(0);
    expect(props.onLaunchPortfolio).toHaveBeenCalledTimes(1);
    expect(props.onLaunchKali).not.toHaveBeenCalled();
  });

  it('launches Kali mode when the second target is clicked', () => {
    const { props } = setup();

    fireEvent.click(
      screen.getByRole('button', { name: 'Kali Linux XFCE Mode' })
    );

    expect(props.onSelectBootIndex).toHaveBeenCalledWith(1);
    expect(props.onLaunchKali).toHaveBeenCalledTimes(1);
    expect(props.onLaunchPortfolio).not.toHaveBeenCalled();
  });

  it('highlights the selected boot target', () => {
    const { container } = setup({ selectedBootIndex: 1 });
    const { container: baseline } = setup({ selectedBootIndex: 0 });
    const buttons = queryStyledAll(container, Styled.Button);
    const baselineButtons = queryStyledAll(baseline, Styled.Button);

    expect(buttons[1].className).toBe(baselineButtons[0].className);
    expect(buttons[0].className).toBe(baselineButtons[1].className);
  });
});
