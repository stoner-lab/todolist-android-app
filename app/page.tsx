'use client';

import { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import DatePicker from 'react-datepicker';
import 'react-calendar/dist/Calendar.css';
import 'react-datepicker/dist/react-datepicker.css';
import { addDays, addMonths, addWeeks, addYears } from 'date-fns';

type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  recurrence: Recurrence;
  interval?: number;
  dueDate?: string;
  createdAt: string;
  completedAt?: string;
  seriesId?: string;
};

type SectionKey = 'previous' | 'today' | 'future' | 'completedToday' | 'completed';

const initialSections: Record<SectionKey, boolean> = {
  previous: true,
  today: true,
  future: true,
  completedToday: true,
  completed: false,
};

const buttonBase =
  'inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98]';

function startOfDay(date: Date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function formatDate(value?: string, withTime = false) {
  if (!value) return 'No date';
  return new Date(value).toLocaleString(
    'en-US',
    withTime ? { dateStyle: 'short', timeStyle: 'short' } : { dateStyle: 'medium' }
  );
}

function sortByNewestDate(items: Todo[], key: 'dueDate' | 'completedAt') {
  return [...items].sort((left, right) => {
    const leftTime = left[key] ? new Date(left[key] as string).getTime() : 0;
    const rightTime = right[key] ? new Date(right[key] as string).getTime() : 0;
    return rightTime - leftTime;
  });
}

export default function Page() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [newText, setNewText] = useState('');
  const [newDueDate, setNewDueDate] = useState<Date | null>(null);
  const [newRecurrence, setNewRecurrence] = useState<Recurrence>('none');
  const [newInterval, setNewInterval] = useState(1);
  const [sectionsVisible, setSectionsVisible] = useState(initialSections);
  const [deleteModal, setDeleteModal] = useState<{ show: boolean; todo: Todo | null }>({
    show: false,
    todo: null,
  });
  const [editModal, setEditModal] = useState<{ show: boolean; todo: Todo | null; text: string }>({
    show: false,
    todo: null,
    text: '',
  });

  useEffect(() => {
    const stored = localStorage.getItem('todos');
    if (!stored) return;

    try {
      setTodos(JSON.parse(stored));
    } catch {
      localStorage.removeItem('todos');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const getNextDueDate = (todo: Pick<Todo, 'dueDate' | 'recurrence' | 'interval'>): Date | null => {
    if (!todo.dueDate) return null;

    const current = new Date(todo.dueDate);

    switch (todo.recurrence) {
      case 'daily':
        return addDays(current, 1);
      case 'weekly':
        return addWeeks(current, 1);
      case 'monthly':
        return addMonths(current, 1);
      case 'yearly':
        return addYears(current, 1);
      case 'custom':
        return addDays(current, todo.interval || 1);
      default:
        return null;
    }
  };

  const addTodo = () => {
    const trimmedText = newText.trim();
    if (!trimmedText) return;

    const now = new Date();
    const rootId = now.getTime().toString();
    const rootDueDate = (newDueDate || now).toISOString();
    const seriesId = newRecurrence === 'none' ? undefined : rootId;

    const createdTodos: Todo[] = [
      {
        id: rootId,
        text: trimmedText,
        completed: false,
        recurrence: newRecurrence,
        interval: newRecurrence === 'custom' ? newInterval : undefined,
        dueDate: rootDueDate,
        createdAt: now.toISOString(),
        seriesId,
      },
    ];

    if (newRecurrence !== 'none') {
      let currentDueDate = rootDueDate;

      for (let index = 1; index < 365; index += 1) {
        const nextDueDate = getNextDueDate({
          dueDate: currentDueDate,
          recurrence: newRecurrence,
          interval: newRecurrence === 'custom' ? newInterval : undefined,
        });

        if (!nextDueDate) break;

        currentDueDate = nextDueDate.toISOString();
        createdTodos.push({
          id: `${rootId}-${index}`,
          text: trimmedText,
          completed: false,
          recurrence: 'none',
          dueDate: currentDueDate,
          createdAt: now.toISOString(),
          seriesId: rootId,
        });
      }
    }

    setTodos((current) => [...current, ...createdTodos]);
    setNewText('');
    setNewDueDate(null);
    setNewRecurrence('none');
    setNewInterval(1);
  };

  const toggleTodo = (id: string) => {
    setTodos((current) =>
      current.map((todo) => {
        if (todo.id !== id) return todo;

        const completed = !todo.completed;
        return {
          ...todo,
          completed,
          completedAt: completed ? new Date().toISOString() : undefined,
        };
      })
    );
  };

  const deleteTodo = (id: string) => {
    const foundTodo = todos.find((todo) => todo.id === id) || null;
    if (!foundTodo) return;
    setDeleteModal({ show: true, todo: foundTodo });
  };

  const confirmDelete = (action: 'all' | 'single' | 'cancel') => {
    if (!deleteModal.todo) return;

    if (action === 'cancel') {
      setDeleteModal({ show: false, todo: null });
      return;
    }

    if (action === 'all' && deleteModal.todo.seriesId) {
      setTodos((current) => current.filter((todo) => todo.seriesId !== deleteModal.todo?.seriesId));
    } else {
      setTodos((current) => current.filter((todo) => todo.id !== deleteModal.todo?.id));
    }

    setDeleteModal({ show: false, todo: null });
  };

  const editTodo = (id: string, text: string) => {
    setTodos((current) => current.map((todo) => (todo.id === id ? { ...todo, text } : todo)));
  };

  const openEdit = (todo: Todo) => {
    setEditModal({ show: true, todo, text: todo.text });
  };

  const confirmEdit = () => {
    const trimmedText = editModal.text.trim();
    if (editModal.todo && trimmedText) {
      editTodo(editModal.todo.id, trimmedText);
    }
    setEditModal({ show: false, todo: null, text: '' });
  };

  const toggleSection = (section: SectionKey) => {
    setSectionsVisible((current) => ({ ...current, [section]: !current[section] }));
  };

  const getTasksForDate = (date: Date) =>
    todos.filter((todo) => {
      if (!todo.dueDate) return false;
      return startOfDay(new Date(todo.dueDate)).getTime() === startOfDay(date).getTime();
    });

  const today = startOfDay(new Date());
  const tomorrow = addDays(today, 1);
  const futureLimit = addDays(today, 3);

  const previousTodos = sortByNewestDate(
    todos.filter((todo) => !todo.completed && todo.dueDate && new Date(todo.dueDate) < today),
    'dueDate'
  );
  const todayTodos = sortByNewestDate(
    todos.filter(
      (todo) => !todo.completed && todo.dueDate && startOfDay(new Date(todo.dueDate)).getTime() === today.getTime()
    ),
    'dueDate'
  );
  const futureTodos = sortByNewestDate(
    todos.filter((todo) => {
      if (todo.completed || !todo.dueDate) return false;
      const dueDate = startOfDay(new Date(todo.dueDate));
      return dueDate >= tomorrow && dueDate <= futureLimit;
    }),
    'dueDate'
  );
  const completedTodayTodos = sortByNewestDate(
    todos.filter(
      (todo) => todo.completed && todo.completedAt && startOfDay(new Date(todo.completedAt)).getTime() === today.getTime()
    ),
    'completedAt'
  );
  const completedTodos = sortByNewestDate(
    todos.filter(
      (todo) => todo.completed && todo.completedAt && startOfDay(new Date(todo.completedAt)).getTime() !== today.getTime()
    ),
    'completedAt'
  );

  const renderTodo = (todo: Todo) => (
    <li
      key={todo.id}
      className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => toggleTodo(todo.id)}
          className="mt-1 h-5 w-5 shrink-0 accent-sky-600"
        />
        <div className="min-w-0 flex-1">
          <p className={`text-[15px] leading-6 ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
            {todo.text}
          </p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
            {todo.dueDate && <span className="rounded-full bg-slate-100 px-2.5 py-1">Due: {formatDate(todo.dueDate)}</span>}
            {todo.recurrence !== 'none' && (
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">
                Repeat: {todo.recurrence === 'custom' ? `every ${todo.interval} days` : todo.recurrence}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => openEdit(todo)}
            className="rounded-full bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800"
          >
            Edit
          </button>
          <button
            onClick={() => deleteTodo(todo.id)}
            className="rounded-full bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700"
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );

  const renderSection = (key: SectionKey, title: string, items: Todo[]) => (
    <section className="space-y-3">
      <button
        type="button"
        onClick={() => toggleSection(key)}
        className="flex w-full items-center justify-between rounded-[20px] bg-slate-900 px-4 py-3 text-left text-white"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.12em]">{title}</p>
        <div className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold">
          {items.length} {sectionsVisible[key] ? '-' : '+'}
        </div>
      </button>

      {sectionsVisible[key] && (
        <ul className="space-y-3">
          {items.length > 0 ? items.map(renderTodo) : <li className="px-1 text-sm text-slate-500">No tasks here.</li>}
        </ul>
      )}
    </section>
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 pb-10 pt-4 sm:px-6">
        <section className="flex items-center justify-between rounded-[24px] border border-slate-200 bg-white px-4 py-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
            <p className="mt-1 text-sm text-slate-500">Simple Android task manager</p>
          </div>
        </section>

        <section className="sticky top-3 z-20 mt-4 rounded-[24px] border border-slate-200 bg-white p-2 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setView('list')}
              className={`${buttonBase} ${view === 'list' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              List
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`${buttonBase} ${view === 'calendar' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              Calendar
            </button>
          </div>
        </section>

        <section className="mt-4 rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-5">
          <div className="space-y-3">
            <input
              type="text"
              value={newText}
              onChange={(event) => setNewText(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && addTodo()}
              className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-[15px] outline-none ring-0 transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white"
              placeholder="Add a task..."
            />

            <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
              <DatePicker
                selected={newDueDate}
                onChange={(date: Date | null) => setNewDueDate(date)}
                placeholderText="Choose date"
                dateFormat="dd/MM/yyyy"
                className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-[15px] outline-none transition focus:border-sky-400 focus:bg-white"
              />

              <select
                value={newRecurrence}
                onChange={(event) => setNewRecurrence(event.target.value as Recurrence)}
                className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-[15px] outline-none transition focus:border-sky-400 focus:bg-white"
              >
                <option value="none">No repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {newRecurrence === 'custom' && (
              <input
                type="number"
                min="1"
                value={newInterval}
                onChange={(event) => setNewInterval(Number(event.target.value) || 1)}
                className="w-full rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-4 text-[15px] outline-none transition focus:border-sky-400 focus:bg-white"
                placeholder="Repeat every how many days?"
              />
            )}

            <button
              onClick={addTodo}
              className="w-full rounded-[22px] bg-sky-500 px-4 py-4 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(14,165,233,0.35)] transition hover:bg-sky-600 active:scale-[0.99]"
            >
              Add task
            </button>
          </div>
        </section>

        {view === 'list' ? (
          <section className="mt-5 space-y-4">
            {renderSection('previous', 'Overdue', previousTodos)}
            {renderSection('today', 'Today', todayTodos)}
            {renderSection('future', 'Next 3 Days', futureTodos)}
            {renderSection('completedToday', 'Completed Today', completedTodayTodos)}
            {renderSection('completed', 'Completed Earlier', completedTodos)}
          </section>
        ) : (
          <section className="mt-5 rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-5">
            <div className="mb-4 text-lg font-semibold">Task Calendar</div>
            <Calendar
              onClickDay={(date) => {
                const tasks = getTasksForDate(date);
                if (tasks.length === 0) return;

                const details = tasks.map((todo) => `${todo.completed ? '[x]' : '[ ]'} ${todo.text}`).join('\n');
                window.alert(`Tasks on ${date.toLocaleDateString('en-US')}:\n\n${details}`);
              }}
              tileContent={({ date, view: calendarView }) => {
                if (calendarView !== 'month') return null;
                const tasks = getTasksForDate(date);
                if (tasks.length === 0) return null;

                const doneCount = tasks.filter((todo) => todo.completed).length;
                return (
                  <div className="mt-1 flex justify-center">
                    <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                      {doneCount}/{tasks.length}
                    </span>
                  </div>
                );
              }}
              className="mobile-calendar w-full border-none bg-transparent"
            />
          </section>
        )}
      </div>

      {deleteModal.show && deleteModal.todo && (
        <div className="fixed inset-0 z-50 flex items-end bg-slate-950/45 p-4 sm:items-center sm:justify-center">
          <div className="w-full max-w-md rounded-[24px] bg-white p-5 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-900">Delete task</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{deleteModal.todo.text}</p>

            <div className="mt-5 space-y-2">
              {deleteModal.todo.seriesId && (
                <button
                  onClick={() => confirmDelete('all')}
                  className="w-full rounded-[18px] bg-rose-600 px-4 py-3 text-sm font-semibold text-white"
                >
                  Delete entire series
                </button>
              )}
              <button
                onClick={() => confirmDelete('single')}
                className="w-full rounded-[18px] bg-amber-500 px-4 py-3 text-sm font-semibold text-white"
              >
                Delete this task
              </button>
              <button
                onClick={() => confirmDelete('cancel')}
                className="w-full rounded-[18px] bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {editModal.show && (
        <div className="fixed inset-0 z-50 flex items-end bg-slate-950/45 p-4 sm:items-center sm:justify-center">
          <div className="w-full max-w-md rounded-[24px] bg-white p-5 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-900">Edit task</h3>
            <input
              type="text"
              value={editModal.text}
              onChange={(event) => setEditModal((current) => ({ ...current, text: event.target.value }))}
              onKeyDown={(event) => event.key === 'Enter' && confirmEdit()}
              className="mt-4 w-full rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-[15px] outline-none transition focus:border-sky-400 focus:bg-white"
              autoFocus
            />

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                onClick={confirmEdit}
                className="rounded-[18px] bg-sky-500 px-4 py-3 text-sm font-semibold text-white"
              >
                Save
              </button>
              <button
                onClick={() => setEditModal({ show: false, todo: null, text: '' })}
                className="rounded-[18px] bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}