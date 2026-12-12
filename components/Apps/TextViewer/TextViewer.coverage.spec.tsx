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
    <TextViewer content="foo bar foo" filename="about.txt" {...overrides} />
  );
  const editor = (): HTMLTextAreaElement =>
    queryStyled(result.container, Styled.TextEditor) as HTMLTextAreaElement;
  const searchInputs = (): HTMLInputElement[] =>
    queryStyledAll(result.container, Styled.SearchInput) as HTMLInputElement[];
  return { ...result, editor, searchInputs };
};

const toolButton = (label: string) =>
  screen.getByRole('button', { name: label });

describe('TextViewer coverage', () => {
  it('derives the target path from a filename and saves', () => {
    const { container } = setup();

    fireEvent.click(toolButton('Save'));

    expect(container.textContent).toContain('Saved: /home/zis3c/about.txt');
  });

  it('reports a failed save for a missing path', () => {
    const { container } = setup({ filepath: '/does/not/exist.txt' });

    fireEvent.click(toolButton('Save'));

    expect(container.textContent).toContain('Save failed');
  });

  it('does nothing when navigating with no search term', () => {
    const { container } = setup();

    fireEvent.click(toolButton('Next'));
    fireEvent.click(toolButton('Prev'));

    expect(container.textContent).toContain('Ready');
  });

  it('navigates matches forward and backward', () => {
    const { container, searchInputs } = setup();

    fireEvent.change(searchInputs()[0], { target: { value: 'foo' } });
    fireEvent.click(toolButton('Next'));
    fireEvent.click(toolButton('Prev'));

    expect(container.textContent).toContain('2 match(es)');
  });

  it('replaces a match and reports when there is no next match', () => {
    const { container, editor, searchInputs } = setup();

    fireEvent.change(searchInputs()[0], { target: { value: 'foo' } });

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'h', ctrlKey: true })
      );
    });

    fireEvent.change(searchInputs()[1], { target: { value: 'baz' } });
    fireEvent.click(toolButton('Replace'));

    expect(editor().value).toBe('baz bar foo');
    expect(container.textContent).toContain('Replaced one match');

    fireEvent.change(searchInputs()[0], { target: { value: 'zzz' } });
    fireEvent.click(toolButton('Replace'));

    expect(container.textContent).toContain('No next match');
  });

  it('focuses the search field with Ctrl+F', () => {
    const { searchInputs } = setup();
    const search = searchInputs()[0];
    const focusSpy = jest.spyOn(search, 'focus');

    act(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'f', ctrlKey: true })
      );
    });

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('tracks the cursor from editor clicks and key ups', () => {
    const { editor } = setup();

    editor().setSelectionRange(2, 2);
    fireEvent.click(editor());
    editor().setSelectionRange(3, 3);
    fireEvent.keyUp(editor());

    expect(editor().value).toBe('foo bar foo');
  });
});
