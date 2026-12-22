import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { validateListName } from '../../lib/validation';

interface ListFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
  initialName?: string;
  mode: 'create' | 'rename';
}

export function ListFormModal({
  open,
  onClose,
  onSubmit,
  initialName = '',
  mode,
}: ListFormModalProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setError(null);
    }
  }, [open, initialName]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validateListName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(name.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save list.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'Create a new list' : 'Rename list'}
      description={
        mode === 'create'
          ? 'Group related tasks together in a dedicated list.'
          : 'Choose a clear new name for this list.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="List name"
          name="list-name"
          placeholder="e.g., Academic Tasks, Groceries, Work"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          error={error}
          autoFocus
          maxLength={120}
        />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {mode === 'create' ? 'Create list' : 'Save name'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
