import React from 'react';
import { act, fireEvent, screen } from '@testing-library/react';
import {
  queryStyled,
  queryStyledAll,
  renderWithProviders,
} from '../../../test/testUtils';
import TextViewer from './TextViewer';
import * as Styled from './TextViewer.styles';

const setup = (
  overrides: Partial<React.ComponentProps<typeof TextViewer>> = {}
) => {
  const result = renderWithProviders(
    <TextViewer content={'alpha\nbeta'} filename="notes.txt" {...overrides} />
  );
  const editor = (): HTMLTextAreaElement =>
    queryStyled(result.container, Styled.TextEditor) as HTMLTextAreaElement;
  const searchInputs = (): HTMLInputElement[] =>
    queryStyledAll(result.container, Styled.SearchInput) as HTMLInputElement[];
  return { ...result, editor, searchInputs };
};

describe('TextViewer', () => {
  it('renders the file contents and line count', () => {
    const { container, editor } = setup();

    expect(editor().value).toBe('alpha\nbeta');
    expect(container.textContent).toContain('notes.txt - 2 lines');
  });

  it('saves the edited content to the virtual filesystem', () => {
    const { container, editor } = setup({
      filepath: '/home/zis3c/about.txt',
    });

    fireEvent.change(editor(), { target: { value: 'updated' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(container.textContent).toContain('Saved: /home/zis3c/about.txt');
  });

  it('reports when the document has no writable path', () => {
    const { container } = setup({ filepath: undefined, filename: 'untitled' });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(container.textContent).toContain('No writable path');
  });

  it('counts matches and replaces the next occurrence', () => {
    const { container, editor, searchInputs } = setup({
      content: 'foo bar foo',
    });

    fireEvent.change(searchInputs()[0], { target: { value: 'foo' } });
    expect(container.textContent).toContain('2 match(es)');

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    fireEvent.change(searchInputs()[0], { target: { value: 'foo' } });
    editor().setSelectionRange(0, 0);
    fireEvent.keyUp(editor());

    expect(container.textContent).toContain('2 match(es)');
  });

  it('toggles the replace field with Ctrl+H', () => {
    const { searchInputs } = setup();

    expect(searchInputs()).toHaveLength(1);

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'h', ctrlKey: true })
      );
    });

    expect(searchInputs()).toHaveLength(2);
  });

  it('saves with Ctrl+S', () => {
    const { container } = setup({ filepath: '/home/zis3c/about.txt' });

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 's', ctrlKey: true })
      );
    });

    expect(container.textContent).toContain('Saved: /home/zis3c/about.txt');
  });
});
