import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Task } from '@/types';

const API_BASE = process.env.API_URL || 'http://localhost:3001/api';

const STATUS_LABELS: Record<string, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

const PRIORITY_LABELS: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

/**
 * Server Component — fetches a single task by ID on the server.
 */
async function getTask(id: string): Promise<Task | null> {
  try {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      cache: 'no-store',
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to fetch task (${res.status})`);
    return res.json();
  } catch {
    return null;
  }
}

interface TaskDetailPageProps {
  params: { id: string };
}

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const task = await getTask(params.id);

  if (!task) {
    notFound();
  }

  return (
    <>
      <div className="page-header">
        <h1>{task.title}</h1>
        <Link href="/" className="btn btn-ghost">
          ← Back to list
        </Link>
      </div>

      <div className="detail-section">
        <div className="detail-row">
          <span className="detail-label">Status</span>
          <span className={`badge badge-${task.status}`}>
            {STATUS_LABELS[task.status]}
          </span>
        </div>

        <div className="detail-row">
          <span className="detail-label">Priority</span>
          <span className={`badge badge-${task.priority}`}>
            {PRIORITY_LABELS[task.priority]}
          </span>
        </div>

        {task.description && (
          <div className="detail-row">
            <span className="detail-label">Description</span>
            <span>{task.description}</span>
          </div>
        )}

        {task.dueDate && (
          <div className="detail-row">
            <span className="detail-label">Due Date</span>
            <span>{new Date(task.dueDate).toLocaleDateString()}</span>
          </div>
        )}

        <div className="detail-row">
          <span className="detail-label">Created</span>
          <span>{new Date(task.createdAt).toLocaleString()}</span>
        </div>

        <div className="detail-row">
          <span className="detail-label">Updated</span>
          <span>{new Date(task.updatedAt).toLocaleString()}</span>
        </div>
      </div>
    </>
  );
}
