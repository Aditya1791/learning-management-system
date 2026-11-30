import React, { useState, useEffect, useRef } from 'react';
import { AppNotification, NotificationType } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ActiveTab } from './Navbar';
import {
  Bell,
  Clock,
  Calendar,
  MessageSquare,
  BookOpen,
  Sparkles,
  Check,
  CheckCheck,
  ExternalLink,
  Filter,
  X,
  AlertCircle,
} from 'lucide-react';

interface NotificationCenterProps {
  onNavigateTab: (tab: ActiveTab, targetId?: string) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ onNavigateTab }) => {
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | NotificationType>('all');
  const [loading, setLoading] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    setLoading(true);
    const res = await api.getNotifications(currentUser._id);
    if (res.success && res.data) {
      setNotifications(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, [currentUser._id]);

  // Click outside listener to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const res = await api.markNotificationAsRead(id);
    if (res.success && res.data) {
      setNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, isRead: true } : n))
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    const res = await api.markAllNotificationsAsRead(currentUser._id);
    if (res.success) {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }
  };

  const handleNotificationClick = (notif: AppNotification) => {
    if (!notif.isRead) {
      api.markNotificationAsRead(notif._id);
      setNotifications(prev =>
        prev.map(n => (n._id === notif._id ? { ...n, isRead: true } : n))
      );
    }
    setIsOpen(false);
    if (notif.linkTab) {
      onNavigateTab(notif.linkTab, notif.targetId);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeFilter === 'all') return true;
    return n.type === activeFilter;
  });

  const deadlineCount = notifications.filter(n => n.type === 'deadline').length;
  const reviewCount = notifications.filter(n => n.type === 'peer_review').length;
  const updateCount = notifications.filter(n => n.type === 'course_update').length;

  const formatTimestamp = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  };

  return (
    <div className="relative shrink-0" ref={containerRef}>
      {/* Trigger Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        aria-label="Notification center"
        title="View upcoming deadlines, peer reviews, and course announcements"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center font-mono tabular-nums leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Floating Notification Center Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 sm:w-[420px] bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden flex flex-col max-h-[85vh]">
          {/* Header */}
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-slate-900">Notifications</span>
              {unreadCount > 0 ? (
                <span className="text-[11px] font-mono text-rose-700 font-semibold bg-rose-50 px-2 py-0.5 rounded border border-rose-200 tabular-nums">
                  {unreadCount} unread
                </span>
              ) : (
                <span className="text-[11px] text-slate-500 font-medium">All caught up</span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-200/60 transition-colors cursor-pointer"
                  title="Mark all notifications as read"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-slate-500" />
                  <span>Mark all read</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-800 rounded transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="px-3 py-2 bg-slate-50/60 border-b border-slate-200 flex items-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({notifications.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('deadline')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
                activeFilter === 'deadline'
                  ? 'bg-white text-amber-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-3 h-3 text-amber-600" />
              <span>Deadlines ({deadlineCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('peer_review')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
                activeFilter === 'peer_review'
                  ? 'bg-white text-indigo-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3 h-3 text-indigo-600" />
              <span>Reviews ({reviewCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('course_update')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
                activeFilter === 'course_update'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3 h-3 text-emerald-600" />
              <span>Updates ({updateCount})</span>
            </button>
          </div>

          {/* Notifications Scroll List */}
          <div className="overflow-y-auto divide-y divide-slate-100 flex-1 max-h-[380px]">
            {loading ? (
              <div className="py-12 text-center">
                <div className="inline-block w-5 h-5 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
                <p className="mt-2 text-xs text-slate-500">Checking alerts...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-12 px-6 text-center">
                <Check className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-800">No notifications in this view</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  You are completely caught up with all deadlines, peer reviews, and course announcements.
                </p>
              </div>
            ) : (
              filteredNotifications.map(notif => {
                const isDeadline = notif.type === 'deadline';
                const isPeerReview = notif.type === 'peer_review';
                const isCourseUpdate = notif.type === 'course_update';

                return (
                  <div
                    key={notif._id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-3.5 text-xs transition-colors cursor-pointer flex items-start gap-3 relative ${
                      notif.isRead
                        ? 'bg-white hover:bg-slate-50/80 text-slate-600'
                        : 'bg-indigo-50/30 hover:bg-indigo-50/60 text-slate-900 font-medium'
                    }`}
                  >
                    {/* Category Icon */}
                    <div className="mt-0.5 shrink-0">
                      {isDeadline && (
                        <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                          <Clock className="w-3.5 h-3.5" />
                        </div>
                      )}
                      {isPeerReview && (
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center">
                          <MessageSquare className="w-3.5 h-3.5" />
                        </div>
                      )}
                      {isCourseUpdate && (
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                          <BookOpen className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-bold text-slate-900 text-xs truncate">
                          {notif.title}
                        </span>
                        {notif.priority === 'urgent' && (
                          <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider shrink-0 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200">
                            Urgent
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                        {notif.message}
                      </p>

                      <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400">
                        <span className="capitalize font-medium text-slate-500">
                          {notif.type.replace('_', ' ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTimestamp(notif.timestamp)}</span>
                        {notif.linkTab && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-indigo-600 font-semibold flex items-center gap-0.5">
                              <span>Open in {notif.linkTab}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Unread dot / Mark read toggle */}
                    <div className="absolute top-3.5 right-3.5 flex items-center gap-1">
                      {!notif.isRead ? (
                        <button
                          type="button"
                          onClick={e => handleMarkAsRead(e, notif._id)}
                          className="w-5 h-5 rounded-full hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                          title="Mark as read"
                        >
                          <div className="w-2 h-2 rounded-full bg-indigo-600" />
                        </button>
                      ) : (
                        <div className="w-4 h-4 text-slate-300 flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span>Deadlines, reviews & curriculum alerts</span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onNavigateTab('assignments');
              }}
              className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
            >
              View Assessments Roster →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
