import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { queryStyled, renderWithProviders } from '../../test/testUtils';
import Window, { Props } from './Window';
import * as Styled from './Window.styles';

const setup = (overrides: Partial<Props> = {}) => {
  const props: Props = {
    size: { height: 300, width: 400 },
    windowIcon: '/icon.svg',
    windowName: 'Terminal',
    closeWindow: jest.fn(),
    isOpen: true,
    isActive: true,
    focusWindow: jest.fn(),
    minimizeWindow: jest.fn(),
    ...overrides,
  };
  const result = renderWithProviders(<Window {...props} />);
  return { ...result, props };
};

describe('Window behavior', () => {
  it('renders the window title and content', () => {
    const { container } = renderWithProviders(
      <Window
        size={{ height: 300, width: 400 }}
        windowIcon="/icon.svg"
        windowName="Files"
        closeWindow={jest.fn()}
        isOpen
        isActive
        focusWindow={jest.fn()}
        minimizeWindow={jest.fn()}
      >
        <span>content</span>
      </Window>
    );

    expect(queryStyled(container, Styled.WindowTitle)).toHaveTextContent(
      'Files'
    );
    expect(container.textContent).toContain('content');
  });

  it('minimizes and closes the window', () => {
    const { props } = setup();

    fireEvent.click(screen.getByTitle('Minimize'));
    fireEvent.click(screen.getByTitle('Close'));

    expect(props.minimizeWindow).toHaveBeenCalledTimes(1);
    expect(props.closeWindow).toHaveBeenCalledTimes(1);
  });

  it('toggles maximize and restore', () => {
    setup();

    fireEvent.click(screen.getByTitle('Maximize'));

    expect(screen.getByTitle('Restore')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Restore'));

    expect(screen.getByTitle('Maximize')).toBeInTheDocument();
  });

  it('focuses on mouse down and stores drag and resize changes', () => {
    const { container, props } = setup();
    Object.defineProperty(container, 'clientWidth', {
      value: 2000,
      configurable: true,
    });
    Object.defineProperty(container, 'clientHeight', {
      value: 2000,
      configurable: true,
    });
    const rnd = container.querySelector('.react-draggable') as HTMLElement;
    const titleBar = queryStyled(container, Styled.TitleBar) as HTMLElement;
    const initialTransform = rnd.style.transform;

    fireEvent.mouseDown(titleBar, { clientX: 0, clientY: 0 });

    expect(props.focusWindow).toHaveBeenCalledTimes(1);

    fireEvent.mouseMove(document, { clientX: 40, clientY: 60 });
    fireEvent.mouseUp(document, { clientX: 40, clientY: 60 });

    expect(rnd.style.transform).not.toBe(initialTransform);

    const resizeHandle = container.querySelector(
      'div[style*="se-resize"]'
    ) as HTMLElement;
    expect(resizeHandle).not.toBeNull();
    const initialSize = `${rnd.style.width}x${rnd.style.height}`;

    fireEvent.mouseDown(resizeHandle, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(document, { clientX: 100, clientY: 50 });
    fireEvent.mouseUp(document, { clientX: 100, clientY: 50 });

    expect(`${rnd.style.width}x${rnd.style.height}`).not.toBe(initialSize);
  });
});
