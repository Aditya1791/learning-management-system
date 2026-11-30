import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, UserCheck, ChevronDown, Award, Terminal } from 'lucide-react';
import { NotificationCenter } from './NotificationCenter';

export type ActiveTab = 'courses' | 'dashboard' | 'assignments' | 'manager' | 'architecture';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenCertificateModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const { currentUser, allUsers, switchUser } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand title, one line */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => onSelectTab('courses')}
            className="flex items-center gap-2.5 text-left text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm tracking-tight">
              M
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              MERN LMS Platform
            </span>
          </button>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <button
            onClick={() => onSelectTab('courses')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              activeTab === 'courses'
                ? 'text-slate-950 font-semibold border-b-2 border-slate-950'
                : 'hover:text-slate-900'
            }`}
          >
            Course Catalog
          </button>

          <button
            onClick={() => onSelectTab('dashboard')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              activeTab === 'dashboard'
                ? 'text-slate-950 font-semibold border-b-2 border-slate-950'
                : 'hover:text-slate-900'
            }`}
          >
            Student Dashboard
          </button>

          <button
            onClick={() => onSelectTab('assignments')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              activeTab === 'assignments'
                ? 'text-slate-950 font-semibold border-b-2 border-slate-950'
                : 'hover:text-slate-900'
            }`}
          >
            Assessments & Rubrics
          </button>

          <button
            onClick={() => onSelectTab('manager')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
              activeTab === 'manager'
                ? 'text-slate-950 font-semibold border-b-2 border-slate-950'
                : 'hover:text-slate-900'
            }`}
          >
            Course Studio
          </button>

          <button
            onClick={() => onSelectTab('architecture')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 flex items-center gap-1.5 ${
              activeTab === 'architecture'
                ? 'text-indigo-600 font-semibold border-b-2 border-indigo-600'
                : 'hover:text-indigo-600 text-slate-700'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-indigo-500" />
            <span>MERN Inspector</span>
          </button>
        </nav>

        {/* Zone 3: Notification Center & Active Persona Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <NotificationCenter onNavigateTab={onSelectTab} />

          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              title="Switch User Role to test Student, Instructor, or Admin"
            >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-5 h-5 rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
            <span className="font-semibold text-slate-900 max-w-[120px] truncate">
              {currentUser.name}
            </span>
            <span className="text-slate-500 capitalize">
              ({currentUser.role})
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-semibold text-slate-900">Switch Persona</p>
                <p className="text-[11px] text-slate-500">Test different RBAC authorization roles</p>
              </div>
              {allUsers.map(user => (
                <button
                  key={user._id}
                  onClick={() => {
                    switchUser(user._id);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                    currentUser._id === user._id
                      ? 'bg-slate-100 font-semibold text-slate-950'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-6 h-6 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-slate-900 font-medium">{user.name}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{user.role} · {user.title}</p>
                  </div>
                  {currentUser._id === user._id && (
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  </header>
  );
};
