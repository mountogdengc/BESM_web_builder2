import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ItemBuilderModal from '../ItemBuilderModal';
import type { ItemConfig } from '../ItemBuilderModal';
import { getAttributeByKey } from '../../../data/attributesLibrary';
import { libraryFile } from './helpers';

const absorption = getAttributeByKey('absorption')!;

const savedItem: ItemConfig = {
  id: 'item-1',
  name: 'Flaming Sword',
  description: 'Hot.',
  itemAttributes: [{
    id: 'a1', template: absorption, level: 2, cpCost: 0, notes: '', source: 'custom', isCustom: true,
    customInputs: {}, enhancements: [], defects: [], limiters: [], selectedOptions: [],
  }],
  itemDefects: [],
  spentCP: 0,
};

describe('ItemBuilderModal', () => {
  it('loads a saved item back in', () => {
    render(<ItemBuilderModal open onClose={vi.fn()} onSave={vi.fn()} existingConfig={savedItem} />);
    expect(screen.getByPlaceholderText('e.g., Flaming Sword')).toHaveValue('Flaming Sword');
    expect(screen.getAllByText('Absorption').length).toBeGreaterThan(0);
  });

  it('saves with the original id and costs at half the net attribute CP', async () => {
    const onSave = vi.fn();
    render(<ItemBuilderModal open onClose={vi.fn()} onSave={onSave} existingConfig={savedItem} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save Item' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      id: 'item-1',
      name: 'Flaming Sword',
      spentCP: Math.floor((absorption.cost_per_level! * 2) / 2),
    }));
  });

  it('starts empty without a saved item', () => {
    render(<ItemBuilderModal open onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.getByPlaceholderText('e.g., Flaming Sword')).toHaveValue('');
  });

  it('imports an item file', async () => {
    render(<ItemBuilderModal open onClose={vi.fn()} onSave={vi.fn()} />);
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, libraryFile('item', { name: 'Ring of Warding', itemAttributes: [{ key: 'absorption', level: 1 }] }));
    await waitFor(() => expect(screen.getByPlaceholderText('e.g., Flaming Sword')).toHaveValue('Ring of Warding'));
  });
});
