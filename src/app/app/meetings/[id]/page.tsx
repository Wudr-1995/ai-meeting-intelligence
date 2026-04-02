'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface ActionItem {
  id: string;
  description: string;
  owner: string | null;
  dueDate: string | null;
  completed: boolean;
}

interface Meeting {
  id: string;
  title: string;
  date: string;
  transcript: string | null;
  summary: string | null;
  decisions: string | null;
  status: string;
  audioUrl: string | null;
  actionItems: ActionItem[];
}

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggleLoading, setToggleLoading] = useState<string | null>(null);

  const fetchMeeting = useCallback(async () => {
    try {
      const res = await fetch(`/api/meetings/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setMeeting(data.meeting);
      } else if (res.status === 404) {
        setError('Meeting not found');
      } else {
        setError('Failed to load meeting');
      }
    } catch {
      setError('Failed to load meeting');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchMeeting();
  }, [fetchMeeting]);

  // Poll for updates when meeting is processing
  useEffect(() => {
    if (meeting && (meeting.status === 'pending' || meeting.status === 'transcribing' || meeting.status === 'analyzing')) {
      const interval = setInterval(fetchMeeting, 3000);
      return () => clearInterval(interval);
    }
  }, [meeting, fetchMeeting]);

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
        setMeeting(prev => {
          if (!prev) return null;
          return {
            ...prev,
            actionItems: prev.actionItems.map(item =>
              item.id === itemId ? { ...item, completed: data.actionItem.completed } : item
            ),
          };
        });
      }
    } catch (error) {
      console.error('Failed to toggle action item:', error);
    } finally {
      setToggleLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this meeting? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/meetings/${params.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        router.push('/app');
      } else {
        alert('Failed to delete meeting');
      }
    } catch (error) {
      console.error('Failed to delete meeting:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-slate-900 mb-2">{error || 'Meeting not found'}</h2>
        <Link href="/app" className="text-blue-600 hover:text-blue-700 font-medium">
          Back to meetings
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/app" className="text-sm text-slate-500 hover:text-slate-700 mb-2 inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to meetings
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">{meeting.title}</h1>
          <p className="text-slate-500 mt-1">{formatDate(meeting.date)}</p>
        </div>
        <button
          onClick={handleDelete}
          className="px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
        >
          Delete Meeting
        </button>
      </div>

      {/* Processing Status */}
      {meeting.status !== 'completed' && meeting.status !== 'failed' && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            <div>
              <p className="font-medium text-blue-900">
                {meeting.status === 'pending' && 'Waiting to process...'}
                {meeting.status === 'transcribing' && 'Transcribing audio...'}
                {meeting.status === 'analyzing' && 'Analyzing content with AI...'}
              </p>
              <p className="text-sm text-blue-700">This may take a few minutes depending on the recording length.</p>
            </div>
          </div>
        </div>
      )}

      {/* Failed Status */}
      {meeting.status === 'failed' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-red-900">Processing failed</p>
              <p className="text-sm text-red-700">There was an error processing your meeting. Please try uploading again.</p>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      {meeting.summary && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Summary
          </h2>
          <ul className="space-y-3">
            {meeting.summary.split('\n').filter(s => s.trim()).map((point, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-semibold text-blue-600">
                  {point.split('.')[0].trim()}.
                </span>
                <span className="text-slate-700">{point.replace(/^\d+\.\s*/, '')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Decisions */}
      {meeting.decisions && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Key Decisions
          </h2>
          <ul className="space-y-3">
            {meeting.decisions.split('\n').filter(d => d.trim()).map((decision, i) => (
              <li key={i} className="flex items-start gap-3">
                <svg className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-slate-700">{decision}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Items */}
      {meeting.actionItems.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Action Items
          </h2>
          <ul className="space-y-3">
            {meeting.actionItems.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50">
                <button
                  onClick={() => toggleActionItem(item.id, item.completed)}
                  disabled={toggleLoading === item.id}
                  className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    item.completed
                      ? 'bg-green-600 border-green-600'
                      : 'border-slate-300 hover:border-green-500'
                  }`}
                >
                  {item.completed && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-slate-700 ${item.completed ? 'line-through text-slate-400' : ''}`}>
                    {item.description}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                    {item.owner && (
                      <span className="inline-flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        {item.owner}
                      </span>
                    )}
                    {item.dueDate && (
                      <span className="inline-flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(item.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Transcript */}
      {meeting.transcript && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Transcript
          </h2>
          <div className="prose prose-sm max-w-none">
            <p className="text-slate-700 whitespace-pre-wrap">{meeting.transcript}</p>
          </div>
        </div>
      )}
    </div>
  );
}