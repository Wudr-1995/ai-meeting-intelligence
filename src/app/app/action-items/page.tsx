'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface ActionItem {
  id: string;
  description: string;
  owner: string | null;
  dueDate: string | null;
  completed: boolean;
  meeting: {
    id: string;
    title: string;
    date: string;
  };
}

export default function ActionItemsPage() {
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'open' | 'completed'>('open');
  const [toggleLoading, setToggleLoading] = useState<string | null>(null);

  const fetchActionItems = useCallback(async () => {
    try {
      const res = await fetch('/api/action-items');
      if (res.ok) {
        const data = await res.json();
        setActionItems(data.actionItems);
      }
    } catch (error) {
      console.error('Failed to fetch action items:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActionItems();
  }, [fetchActionItems]);

  const toggleActionItem = async (itemId: string, currentCompleted: boolean) => {
    setToggleLoading(itemId);
    try {
      const res = await fetch(`/api/action-items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !currentCompleted }),
      });

      if (res.ok) {
        const data = await res.json();
        setActionItems(prev =>
          prev.map(item =>
            item.id === itemId ? data.actionItem : item
          )
        );
      }
    } catch (error) {
      console.error('Failed to toggle action item:', error);
    } finally {
      setToggleLoading(null);
    }
  };

  const filteredItems = actionItems.filter(item => {
    if (filter === 'open') return !item.completed;
    if (filter === 'completed') return item.completed;
    return true;
  });

  const openCount = actionItems.filter(i => !i.completed).length;
  const completedCount = actionItems.filter(i => i.completed).length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isOverdue = (dueDate: string | null) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Action Items</h1>
        <p className="text-slate-500 mt-1">Track all action items across your meetings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => setFilter('all')}
          className={`p-4 rounded-xl border transition-colors ${
            filter === 'all'
              ? 'bg-blue-50 border-blue-200 text-blue-900'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <div className="text-2xl font-bold">{actionItems.length}</div>
          <div className="text-sm">Total</div>
        </button>
        <button
          onClick={() => setFilter('open')}
          className={`p-4 rounded-xl border transition-colors ${
            filter === 'open'
              ? 'bg-yellow-50 border-yellow-200 text-yellow-900'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <div className="text-2xl font-bold">{openCount}</div>
          <div className="text-sm">Open</div>
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`p-4 rounded-xl border transition-colors ${
            filter === 'completed'
              ? 'bg-green-50 border-green-200 text-green-900'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <div className="text-2xl font-bold">{completedCount}</div>
          <div className="text-sm">Completed</div>
        </button>
      </div>

      {/* Action Items List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              {filter === 'all' ? 'No action items yet' : filter === 'open' ? 'No open action items' : 'No completed action items'}
            </h3>
            <p className="text-slate-500">
              {filter === 'open'
                ? 'Great job! All your action items are complete.'
                : 'Action items from your meetings will appear here.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {filteredItems.map((item) => (
              <li key={item.id} className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => toggleActionItem(item.id, item.completed)}
                    disabled={toggleLoading === item.id}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors mt-0.5 ${
                      item.completed
                        ? 'bg-green-600 border-green-600'
                        : 'border-slate-300 hover:border-green-500'
                    }`}
                  >
                    {item.completed && (
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-slate-900 ${item.completed ? 'line-through text-slate-400' : ''}`}>
                      {item.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
                      <Link
                        href={`/app/meetings/${item.meeting.id}`}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        {item.meeting.title}
                      </Link>
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-500">{formatDate(item.meeting.date)}</span>
                      {item.owner && (
                        <>
                          <span className="text-slate-300">|</span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            {item.owner}
                          </span>
                        </>
                      )}
                      {item.dueDate && (
                        <>
                          <span className="text-slate-300">|</span>
                          <span className={`inline-flex items-center gap-1 ${
                            isOverdue(item.dueDate) && !item.completed ? 'text-red-600' : 'text-slate-500'
                          }`}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {formatDate(item.dueDate)}
                            {isOverdue(item.dueDate) && !item.completed && ' (overdue)'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}