'use client';

import { useState, useMemo } from 'react';
import { Task, Status, Priority } from '@/types';
import { api } from '@/lib/api';
import TaskForm from './TaskForm';

interface TaskListProps {
  initialTasks: Task[];
}

const STATUS_LABELS: Record<Status, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export default function TaskList({ initialTasks }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ── Derived filtered list (memoised) ───────────────
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      return true;
    });
  }, [tasks, statusFilter, priorityFilter]);

  // ── Handlers ───────────────────────────────────────
  async function handleDelete(id: string) {
    if (!confirm('Delete this task?')) return;
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError('Failed to delete task.');
    }
  }

  function handleCreated(task: Task) {
    setTasks((prev) => [task, ...prev]);
    setShowForm(false);
  }

  function handleUpdated(updated: Task) {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setEditingTask(null);
  }

  // ── Render ─────────────────────────────────────────
  return (
    <div>
      {error && (
        <div className="error-box">
          {error}
          <button className="btn btn-ghost" style={{ marginLeft: 8 }} onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      {/* Toolbar: filters + add button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div className="filters" style={{ marginBottom: 0 }}>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as Status | 'all')}>
            <option value="all">All Statuses</option>
            {(Object.keys(STATUS_LABELS) as Status[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>

          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}>
            <option value="all">All Priorities</option>
            {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </div>

        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditingTask(null); }}>
          + New Task
        </button>
      </div>

      {/* Inline form for create / edit */}
      {(showForm || editingTask) && (
        <TaskForm
          task={editingTask}
          onCreated={handleCreated}
          onUpdated={handleUpdated}
          onCancel={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}

      {/* Task cards */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          {tasks.length === 0
            ? 'No tasks yet — create one to get started!'
            : 'No tasks match the current filters.'}
        </div>
      ) : (
        filteredTasks.map((task) => (
          <div key={task.id} className="task-card">
            <div className="task-card-body">
              <div className="task-card-title">
                <a href={`/tasks/${task.id}`}>{task.title}</a>
              </div>
              <div className="task-card-meta">
                <span className={`badge badge-${task.status}`}>{STATUS_LABELS[task.status]}</span>
                <span className={`badge badge-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
                {task.dueDate && <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-ghost" onClick={() => { setEditingTask(task); setShowForm(false); }}>
                Edit
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(task.id)}>
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
