import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QtyStepper } from '@/features/cart/cart-drawer';
import { ConfirmButton } from '@/components/shared/confirm-button';
import { FormField } from '@/components/shared/form-field';

describe('QtyStepper', () => {
  it('disables decrement at 1 and increment at max', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<QtyStepper value={1} max={3} onChange={onChange} />);
    expect(screen.getByLabelText('Decrease quantity')).toBeDisabled();
    await userEvent.click(screen.getByLabelText('Increase quantity'));
    expect(onChange).toHaveBeenCalledWith(2);
    rerender(<QtyStepper value={3} max={3} onChange={onChange} />);
    expect(screen.getByLabelText('Increase quantity')).toBeDisabled();
  });
});

describe('ConfirmButton', () => {
  it('only runs the action after confirmation', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<ConfirmButton title="Delete it?" confirmLabel="Yes, delete" onConfirm={onConfirm}>Delete</ConfirmButton>);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(await screen.findByText('Delete it?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

describe('FormField', () => {
  it('associates the label and announces errors', () => {
    render(<FormField id="email" label="Email" error="Required"><input id="email" /></FormField>);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });
});
