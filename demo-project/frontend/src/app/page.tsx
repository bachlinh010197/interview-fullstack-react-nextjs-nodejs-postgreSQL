import { Suspense } from 'react';
import { Task } from '@/types';
import TaskList from '@/components/TaskList';

const API_BASE = process.env.API_URL || 'http://localhost:3001/api';

/**
 * Server Component — fetches tasks on the server at request time.
 * Data is passed to the interactive <TaskList /> client component.
 */
async function getTasks(): Promise<Task[]> {
  try {
    const res = await fetch(`${API_BASE}/tasks`, {
      cache: 'no-store', // always fetch fresh data
    });

    if (!res.ok) throw new Error(`Failed to fetch tasks (${res.status})`);
    return res.json();
  } catch {
    // Return empty array so the page still renders when the backend is down
    return [];
  }
}

async function TaskListLoader() {
  const tasks = await getTasks();
  return <TaskList initialTasks={tasks} />;
}

function TaskListFallback() {
  return <div className="loading">Loading tasks…</div>;
}

export default function HomePage() {
  return (
    <>
      <div className="page-header">
        <h1>Tasks</h1>
      </div>

      <Suspense fallback={<TaskListFallback />}>
        <TaskListLoader />
      </Suspense>
    </>
  );
}
