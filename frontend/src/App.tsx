import { FormEvent, useEffect, useMemo, useState } from 'react';

type Role = 'USER' | 'ADMIN';

type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

type Task = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  userId: number;
  createdAt: string;
  updatedAt: string;
};

type SessionResponse = {
  token: string;
  user: User;
};

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1';

const defaultTaskForm = { title: '', description: '' };

function App() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [taskForm, setTaskForm] = useState(defaultTaskForm);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);

  useEffect(() => {
    void loadSession();
  }, []);

  const isAuthenticated = Boolean(user);
  const isAdmin = useMemo(() => user?.role === 'ADMIN', [user]);

  const request = async <T,>(path: string, options: RequestInit = {}, authRequired = true): Promise<T> => {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {})
      },
      credentials: 'include',
      ...options
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message ?? 'Request failed');
    }

    return payload as T;
  };

  const loadSession = async () => {
    try {
      const payload = await request<{ user: User }>('/auth/me', { method: 'GET' }, false);
      setUser(payload.user);
      await loadTasks();
    } catch {
      setUser(null);
      setToken(null);
    }
  };

  const loadTasks = async () => {
    try {
      const payload = await request<{ tasks: Task[] }>('/tasks', { method: 'GET' });
      setTasks(payload.tasks);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load tasks');
    }
  };

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setStatus('');

    try {
      const path = mode === 'register' ? '/auth/register' : '/auth/login';
      const body = mode === 'register' ? authForm : { email: authForm.email, password: authForm.password };
      const payload = await request<SessionResponse>(path, {
        method: 'POST',
        body: JSON.stringify(body)
      }, false);

      setToken(payload.token);
      setUser(payload.user);
      setStatus(mode === 'register' ? 'Registration successful' : 'Login successful');
      setAuthForm({ name: '', email: '', password: '' });
      await loadTasks();
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Authentication failed');
    }
  };

  const handleTaskSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setStatus('');

    try {
      if (editingTaskId) {
        await request<{ task: Task }>(`/tasks/${editingTaskId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            title: taskForm.title,
            description: taskForm.description || null
          })
        });
        setStatus('Task updated');
      } else {
        await request<{ task: Task }>('/tasks', {
          method: 'POST',
          body: JSON.stringify(taskForm)
        });
        setStatus('Task created');
      }

      setTaskForm(defaultTaskForm);
      setEditingTaskId(null);
      await loadTasks();
    } catch (taskError) {
      setError(taskError instanceof Error ? taskError.message : 'Unable to save task');
    }
  };

  const handleToggleTask = async (task: Task) => {
    try {
      await request<{ task: Task }>(`/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed })
      });
      await loadTasks();
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : 'Unable to update task');
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      await request(`/tasks/${taskId}`, { method: 'DELETE' });
      setStatus('Task deleted');
      await loadTasks();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete task');
    }
  };

  const handleLogout = async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }

    setToken(null);
    setUser(null);
    setTasks([]);
    setStatus('Logged out');
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />

      <main className="layout">
        <section className="hero card">
          <p className="eyebrow">Secure Task Manager</p>
          <h1>JWT auth, role-based access, and CRUD in one compact demo.</h1>
          <p className="lead">
            Use the forms below to create an account, log in, and manage your tasks. Admin accounts can see all tasks and the API stats endpoint.
          </p>

          <div className="hero-meta">
            <span>API: {API_BASE}</span>
            <span>Swagger: /api-docs</span>
            <span>Versioned: /api/v1</span>
          </div>
        </section>

        <section className="content-grid">
          <div className="card form-card">
            <div className="toggle-row">
              <button className={mode === 'login' ? 'toggle active' : 'toggle'} onClick={() => setMode('login')} type="button">
                Login
              </button>
              <button className={mode === 'register' ? 'toggle active' : 'toggle'} onClick={() => setMode('register')} type="button">
                Register
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="stack">
              {mode === 'register' && (
                <label>
                  Name
                  <input
                    value={authForm.name}
                    onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                    placeholder="Jane Doe"
                  />
                </label>
              )}

              <label>
                Email
                <input
                  type="email"
                  value={authForm.email}
                  onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                  placeholder="jane@example.com"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={authForm.password}
                  onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                  placeholder="At least 8 characters"
                />
              </label>

              <button type="submit" className="primary-button">
                {mode === 'register' ? 'Create account' : 'Sign in'}
              </button>
            </form>
          </div>

          <div className="card dashboard-card">
            <div className="dashboard-top">
              <div>
                <p className="eyebrow">Dashboard</p>
                <h2>{isAuthenticated ? `Welcome, ${user?.name}` : 'Sign in to continue'}</h2>
              </div>
              {isAuthenticated && (
                <button type="button" className="ghost-button" onClick={handleLogout}>
                  Logout
                </button>
              )}
            </div>

            {user && <p className="badge">Role: {user.role}</p>}
            {isAdmin && <p className="badge admin">Admin access enabled</p>}

            <form onSubmit={handleTaskSubmit} className="stack task-form">
              <label>
                Title
                <input
                  value={taskForm.title}
                  onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })}
                  placeholder="Ship internship assignment"
                />
              </label>

              <label>
                Description
                <textarea
                  value={taskForm.description}
                  onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })}
                  placeholder="Add implementation notes or subtasks"
                  rows={3}
                />
              </label>

              <button type="submit" className="primary-button" disabled={!isAuthenticated}>
                {editingTaskId ? 'Update task' : 'Create task'}
              </button>
            </form>

            <div className="task-list">
              {tasks.map((task) => (
                <article key={task.id} className={task.completed ? 'task completed' : 'task'}>
                  <div>
                    <h3>{task.title}</h3>
                    <p>{task.description || 'No description provided.'}</p>
                    <small>
                      #{task.id} {new Date(task.createdAt).toLocaleString()}
                    </small>
                  </div>
                  <div className="task-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setTaskForm({ title: task.title, description: task.description ?? '' });
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="secondary-button" onClick={() => handleToggleTask(task)}>
                      {task.completed ? 'Reopen' : 'Complete'}
                    </button>
                    <button type="button" className="danger-button" onClick={() => handleDeleteTask(task.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}

              {isAuthenticated && tasks.length === 0 && <p className="empty-state">No tasks yet. Create the first one.</p>}
              {!isAuthenticated && <p className="empty-state">Log in to load your dashboard and tasks.</p>}
            </div>
          </div>
        </section>

        <section className="status-bar">
          {status && <span className="success">{status}</span>}
          {error && <span className="error">{error}</span>}
        </section>
      </main>
    </div>
  );
}

export default App;
