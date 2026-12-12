import React from 'react';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '../../../test/testUtils';
import { resetVfs } from '../../../utils/filesystem';
import FileManager from './FileManager';

const setup = (startPath?: string) =>
  renderWithProviders(<FileManager startPath={startPath} />);

const fileEntry = (name: string): HTMLElement => {
  const entry = screen
    .getAllByText(name)
    .find((node) => !node.closest('button'));
  if (!entry) throw new Error(`File entry not found: ${name}`);
  return entry as HTMLElement;
};

const input = (container: HTMLElement): HTMLInputElement =>
  container.querySelector('input') as HTMLInputElement;

describe('FileManager', () => {
  beforeEach(() => {
    resetVfs();
  });

  it('lists the home directory contents', () => {
    const { container } = setup();

    expect(container.textContent).toContain('about.txt');
    expect(container.textContent).toContain('Documents');
    expect(container.textContent).toContain('items');
  });

  it('navigates using the sidebar', () => {
    const { container } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Documents' }));

    expect(container.textContent).toContain('/home/zis3c/Documents');
  });

  it('creates a new folder from the toolbar', () => {
    const { container } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'New Folder' }));
    fireEvent.change(input(container), { target: { value: 'Notes' } });
    fireEvent.keyDown(input(container), { key: 'Enter' });

    expect(container.textContent).toContain('Folder created: Notes');
    expect(container.textContent).toContain('Notes');
  });

  it('rejects an empty folder name', () => {
    const { container } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'New Folder' }));
    fireEvent.change(input(container), { target: { value: '   ' } });
    fireEvent.keyDown(input(container), { key: 'Enter' });

    expect(container.textContent).toContain('Folder name cannot be empty');
  });

  it('renames a selected file', () => {
    const { container } = setup();

    fireEvent.click(fileEntry('about.txt'));
    fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
    fireEvent.change(input(container), { target: { value: 'profile.txt' } });
    fireEvent.keyDown(input(container), { key: 'Enter' });

    expect(container.textContent).toContain('Renamed to: profile.txt');
    expect(container.textContent).toContain('profile.txt');
  });

  it('deletes an empty folder', () => {
    const { container } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'New Folder' }));
    fireEvent.change(input(container), { target: { value: 'Temp' } });
    fireEvent.keyDown(input(container), { key: 'Enter' });

    fireEvent.click(fileEntry('Temp'));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(container.textContent).toContain('Deleted: Temp');
  });

  it('protects non-empty folders from deletion', () => {
    const { container } = setup('/home/zis3c');

    fireEvent.click(fileEntry('Projects'));
    fireEvent.doubleClick(fileEntry('Projects'));

    fireEvent.click(fileEntry('CloudSentinel'));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(container.textContent).toContain('Delete failed');
  });

  it('goes back after navigating', () => {
    const { container } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Documents' }));
    fireEvent.click(screen.getByTitle('Go back'));

    expect(container.textContent).toContain('/home/zis3c');
  });
});
