import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskItem } from '../components/tasks/TaskItem';
import type { Task } from '../types/database';

const sampleTask: Task = {
  id: 'task-1',
  list_id: 'list-1',
  user_id: 'user-1',
  title: 'Complete assignment',
  is_completed: false,
  due_date: null,
  position: 0,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

describe('TaskItem', () => {
  it('renders task title and toggles completion', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn().mockResolvedValue(undefined);
    const onUpdate = vi.fn().mockResolvedValue(undefined);
    const onDelete = vi.fn().mockResolvedValue(undefined);

    render(
      <ul>
        <TaskItem task={sampleTask} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
      </ul>,
    );

    expect(screen.getByText('Complete assignment')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox'));
    expect(onToggle).toHaveBeenCalledWith(sampleTask);
  });

  it('applies strikethrough styling for completed tasks', () => {
    render(
      <ul>
        <TaskItem
          task={{ ...sampleTask, is_completed: true }}
          onToggle={vi.fn()}
          onUpdate={vi.fn()}
          onDelete={vi.fn()}
        />
      </ul>,
    );

    expect(screen.getByText('Complete assignment')).toHaveClass('line-through');
  });
});
