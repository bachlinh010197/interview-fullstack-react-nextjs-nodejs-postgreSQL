'use client';

import { FormEvent, useState } from 'react';
import { Task, CreateTaskInput, Priority, Status } from '@/types';
import { api } from '@/lib/api';

interface TaskFormProps {
  task?: Task | null;
  onCreated?: (task: Task) => void;
  onUpdated?: (task: Task) => void;
  onCancel: () => void;
}

export default function TaskForm({ task, onCreated, onUpdated, onCancel }: TaskFormProps) {
  const isEditing = Boolean(task);

  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [status, setStatus] = useState<Status>(task?.status ?? 'todo');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState(task?.dueDate?.slice(0, 10) ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    const payload: CreateTaskInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      dueDate: dueDate || undefined,
    };

    setSubmitting(true);
    try {
      if (isEditing && task) {
        const updated = await api.updateTask(task.id, payload);
        onUpdated?.(updated);
      } else {
        const created = await api.createTask(payload);
        onCreated?.(created);
      }
    } catch {
      setError(isEditing ? 'Failed to update task.' : 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="detail-section" style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem' }}>{isEditing ? 'Edit Task' : 'New Task'}</h3>

      {error && <div className="error-box">{error}</div>}

      <div className="form-group">
        <label htmlFor="title">Title *</label>
        <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to be done?" />
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional details…" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="dueDate">Due Date</label>
          <input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : isEditing ? 'Update Task' : 'Create Task'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
