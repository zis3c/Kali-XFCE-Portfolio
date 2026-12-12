import React from 'react';
import { act } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { storeFactory } from '../../../test/testUtils';
import { mockReduxStore } from '../../../test/mockReduxStore';
import { useSystemDesign } from '../../../design-system/useSystemDesign';
import FileManager from './FileManager';

const { darkTheme } = useSystemDesign();

const setup = (startPath = '/home/zis3c') => {
  const store = storeFactory(mockReduxStore);
  const result = render(
    <ThemeProvider theme={darkTheme}>
      <Provider store={store}>
        <FileManager startPath={startPath} />
      </Provider>
    </ThemeProvider>
  );
  return { ...result, store };
};

const root = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;
const entry = (name: string): HTMLElement => {
  const node = screen
    .getAllByText(name)
    .find((candidate) => !candidate.closest('button'));
  if (!node) throw new Error(`File entry not found: ${name}`);
  return node as HTMLElement;
};
const input = (container: HTMLElement): HTMLInputElement =>
  container.querySelector('input') as HTMLInputElement;
const button = (label: string) => screen.getByRole('button', { name: label });

const makeFolder = (container: HTMLElement, name: string) => {
  fireEvent.click(button('New Folder'));
  fireEvent.change(input(container), { target: { value: name } });
  fireEvent.keyDown(input(container), { key: 'Enter' });
};

describe('FileManager coverage', () => {
  it('opens a text file in the editor window', () => {
    const { store } = setup();

    fireEvent.doubleClick(entry('about.txt'));

    expect(store.getState().windows.openedWindows).toHaveLength(1);
    expect(store.getState().windows.openedWindows[0].windowName).toContain(
      'about.txt'
    );
  });

  it('opens the inline rename editor with F2 and cancels with Escape', () => {
    const { container } = setup();
    makeFolder(container, 'RenameMe');

    fireEvent.click(entry('RenameMe'));
    fireEvent.keyDown(root(container), { key: 'F2' });

    expect(container.textContent).toContain('Rename to:');

    fireEvent.keyDown(input(container), { key: 'Escape' });

    expect(container.textContent).not.toContain('Rename to:');
  });

  it('opens the new folder editor with Ctrl+Shift+N and cancels', () => {
    const { container } = setup();

    fireEvent.keyDown(root(container), {
      key: 'N',
      ctrlKey: true,
      shiftKey: true,
    });

    expect(container.textContent).toContain('New folder name:');

    fireEvent.click(button('Cancel'));

    expect(container.textContent).not.toContain('New folder name:');
  });

  it('deletes a selected empty folder with the Delete key', () => {
    const { container } = setup();
    makeFolder(container, 'DeleteMe');

    fireEvent.click(entry('DeleteMe'));
    fireEvent.keyDown(root(container), { key: 'Delete' });

    expect(container.textContent).toContain('Deleted: DeleteMe');
  });

  it('reports a cancelled rename when the name is unchanged', () => {
    const { container } = setup();
    makeFolder(container, 'CancelMe');

    fireEvent.click(entry('CancelMe'));
    fireEvent.click(button('Rename'));
    fireEvent.keyDown(input(container), { key: 'Enter' });

    expect(container.textContent).toContain('Rename canceled');
  });

  it('reports a failed create when the folder already exists', () => {
    const { container } = setup();

    fireEvent.click(button('New Folder'));
    fireEvent.change(input(container), { target: { value: 'Projects' } });
    fireEvent.keyDown(input(container), { key: 'Enter' });

    expect(container.textContent).toContain('Create folder failed');
  });

  it('opens created empty folders and shows the empty state', () => {
    const { container } = setup();
    makeFolder(container, 'EmptyFolder');

    fireEvent.doubleClick(entry('EmptyFolder'));

    expect(container.textContent).toContain('Folder is empty');
  });

  it('navigates up with Backspace and back home with the Home button', () => {
    const { container } = setup('/home/zis3c/Projects');

    fireEvent.keyDown(root(container), { key: 'Backspace' });
    expect(container.textContent).toContain('/home/zis3c');

    fireEvent.click(screen.getByText('Home'));
    expect(container.textContent).toContain('/home/zis3c');
  });

  it('opens the selected item with Enter', () => {
    const { container, store } = setup();

    fireEvent.click(entry('about.txt'));
    fireEvent.keyDown(root(container), { key: 'Enter' });

    expect(store.getState().windows.openedWindows).toHaveLength(1);
  });

  it('does not open a file editor when nothing is selected', () => {
    const { container, store } = setup();

    fireEvent.keyDown(root(container), { key: 'Enter' });
    fireEvent.keyDown(root(container), { key: 'Delete' });
    fireEvent.keyDown(root(container), { key: 'F2' });

    expect(store.getState().windows.openedWindows).toHaveLength(0);
  });

  it('keeps the inline editor inactive while it is open', () => {
    const { container } = setup();

    fireEvent.keyDown(root(container), {
      key: 'N',
      ctrlKey: true,
      shiftKey: true,
    });

    act(() => {
      fireEvent.keyDown(root(container), { key: 'Delete' });
    });

    expect(container.textContent).toContain('New folder name:');
  });
});
