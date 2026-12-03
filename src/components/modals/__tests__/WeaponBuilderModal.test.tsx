import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WeaponBuilderModal from '../WeaponBuilderModal';
import type { WeaponConfig } from '../WeaponBuilderModal';
import * as userLibrary from '../../../utils/userLibrary';
import { libraryFile } from './helpers';

const renderModal = (props: Partial<ComponentProps<typeof WeaponBuilderModal>> = {}) => {
  const onSave = vi.fn();
  render(
    <WeaponBuilderModal open onClose={vi.fn()} level={2} effectiveLevel={2} onSave={onSave} {...props} />
  );
  return { onSave };
};

const existing: Partial<WeaponConfig> = {
  id: 'w1',
  name: 'Energy Sword',
  baseDamageLevel: 2,
  weaponAttributes: [{ key: 'absorption', level: 1 }],
  weaponDefects: [],
};

describe('WeaponBuilderModal', () => {
  it('loads an existing weapon', () => {
    renderModal({ existingConfig: existing });
    expect(screen.getByLabelText(/Weapon Name/)).toHaveValue('Energy Sword');
  });

  it('Import from Library opens the file picker', async () => {
    const click = vi.spyOn(HTMLInputElement.prototype, 'click');
    renderModal();
    await userEvent.click(screen.getByRole('button', { name: 'Import from Library' }));
    expect(click).toHaveBeenCalled();
  });

  it('imports a weapon file into the form', async () => {
    renderModal();
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, libraryFile('weapon', { name: 'Ki Blast', weaponType: 'energy', baseDamageLevel: 3 }));
    await waitFor(() => expect(screen.getByLabelText(/Weapon Name/)).toHaveValue('Ki Blast'));
    expect(screen.getByLabelText(/Weapon Type/)).toHaveValue('energy');
  });

  it('ignores a file of the wrong type', async () => {
    renderModal({ existingConfig: existing });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, libraryFile('item', { name: 'Ring' }));
    await waitFor(() => expect(input.value).toBe(''));
    expect(screen.getByLabelText(/Weapon Name/)).toHaveValue('Energy Sword');
  });

  it('Save to Library exports the weapon', async () => {
    const exportSpy = vi.spyOn(userLibrary, 'exportLibraryFile').mockImplementation(() => {});
    renderModal({ existingConfig: existing });
    await userEvent.click(screen.getByRole('button', { name: 'Save to Library' }));
    expect(exportSpy).toHaveBeenCalledWith(
      'weapon',
      1,
      expect.objectContaining({ name: 'Energy Sword', baseDamageLevel: 2 }),
      expect.objectContaining({ prefix: 'BESM_weapon', baseName: 'Energy Sword' }),
    );
  });

  it('Save Weapon is disabled until the weapon has a name, then saves', async () => {
    const { onSave } = renderModal();
    const save = screen.getByRole('button', { name: 'Save Weapon' });
    expect(save).toBeDisabled();
    await userEvent.type(screen.getByLabelText(/Weapon Name/), 'Lightning');
    await userEvent.click(save);
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ name: 'Lightning' }));
  });

  it('opens the Enhancements modal for a weapon attribute', async () => {
    renderModal({ existingConfig: existing });
    await userEvent.click(screen.getByRole('tab', { name: 'Attributes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add Enhancement' }));
    expect(screen.getByRole('heading', { name: 'Enhancements for Absorption' })).toBeInTheDocument();
  });

  it('opens the Limiters modal for a weapon attribute', async () => {
    renderModal({ existingConfig: existing });
    await userEvent.click(screen.getByRole('tab', { name: 'Attributes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add Limiter' }));
    expect(screen.getByRole('heading', { name: 'Select Limiters for Absorption' })).toBeInTheDocument();
  });
});
