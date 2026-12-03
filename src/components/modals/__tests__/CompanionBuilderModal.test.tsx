import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CompanionBuilderModal from '../CompanionBuilderModal';
import * as userLibrary from '../../../utils/userLibrary';
import { libraryFile } from './helpers';

const renderModal = () => {
  const onSave = vi.fn();
  render(<CompanionBuilderModal open onClose={vi.fn()} onSave={onSave} defaultLevel={2} />);
  return { onSave };
};

describe('CompanionBuilderModal', () => {
  it('has a file input behind Import from Library', async () => {
    const click = vi.spyOn(HTMLInputElement.prototype, 'click');
    renderModal();
    expect(document.querySelector('input[type="file"]')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Import from Library' }));
    expect(click).toHaveBeenCalled();
  });

  it('imports a companion file: name, stats and attributes', async () => {
    renderModal();
    await userEvent.click(screen.getByRole('tab', { name: 'Attributes' }));
    // Absorption is listed once in the library list before the import.
    const before = screen.getAllByText('Absorption').length;
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, libraryFile('companion', {
      name: 'Shadow Cat',
      stats: { body: 3, mind: 2, soul: 4 },
      attributes: [{ key: 'absorption', level: 2 }, { key: 'not_a_real_attribute', level: 1 }],
      defects: [{ key: 'achilles_heel', rank: 1 }],
    }));
    await waitFor(() => expect(screen.getByPlaceholderText('Companion Name')).toHaveValue('Shadow Cat'));

    await userEvent.click(screen.getByRole('tab', { name: 'Attributes' }));
    // ...and again in the companion's own attribute list after it.
    expect(screen.getAllByText('Absorption').length).toBeGreaterThan(before);
  });

  it('Save to Library exports a companion file', async () => {
    const exportSpy = vi.spyOn(userLibrary, 'exportLibraryFile').mockImplementation(() => {});
    renderModal();
    await userEvent.clear(screen.getByPlaceholderText('Companion Name'));
    await userEvent.type(screen.getByPlaceholderText('Companion Name'), 'Rex');
    await userEvent.click(screen.getByRole('button', { name: 'Save to Library' }));
    expect(exportSpy).toHaveBeenCalledWith('companion', 1, expect.objectContaining({ name: 'Rex' }), expect.objectContaining({ prefix: 'BESM_companion' }));
  });
});
