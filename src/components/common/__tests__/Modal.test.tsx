import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../Modal';

// A parent that passes a new onClose on every render, like the builder modals do.
const Harness = ({ onClose }: { onClose: () => void }) => {
  const [text, setText] = useState('');
  return (
    <Modal isOpen title="Test" onClose={() => onClose()}>
      <input aria-label="Name" value={text} onChange={(e) => setText(e.target.value)} />
    </Modal>
  );
};

describe('Modal', () => {
  it('renders nothing when closed', () => {
    render(<Modal isOpen={false} title="Hidden" onClose={vi.fn()}>body</Modal>);
    expect(screen.queryByText('body')).toBeNull();
  });

  it('moves focus into the modal when it opens', async () => {
    render(<Harness onClose={vi.fn()} />);
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
  });

  it('keeps focus in a field while typing, even when onClose changes every render', async () => {
    render(<Harness onClose={vi.fn()} />);
    const input = screen.getByLabelText('Name');
    await userEvent.click(input);
    await userEvent.type(input, 'Lightning');
    expect(input).toHaveValue('Lightning');
    expect(input).toHaveFocus();
  });

  it('closes on Escape using the latest onClose', async () => {
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await userEvent.type(screen.getByLabelText('Name'), 'abc');
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close on Escape when closeOnEscape is false', async () => {
    const onClose = vi.fn();
    render(<Modal isOpen title="T" onClose={onClose} closeOnEscape={false}>x</Modal>);
    await userEvent.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });
});
