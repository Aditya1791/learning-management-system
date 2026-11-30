import React, { useState, useMemo } from 'react';
import { LeaderboardUser } from '../../types';
import { Trophy, Medal, Flame, BookOpen, Search, ArrowUpRight, CheckCircle2, User } from 'lucide-react';

interface TopLearnersLeaderboardProps {
  leaderboard: LeaderboardUser[];
  userRank: number;
  currentUserId: string;
}

export const TopLearnersLeaderboard: React.FC<TopLearnersLeaderboardProps> = ({
  leaderboard,
  userRank,
  currentUserId,
}) => {
  const [timeframe, setTimeframe] = useState<'all' | 'month' | 'week'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Adjust points based on selected timeframe simulation
  const adjustedList = useMemo(() => {
    let factor = 1.0;
    if (timeframe === 'month') factor = 0.42;
    if (timeframe === 'week') factor = 0.16;

    let items = leaderboard.map(u => ({
      ...u,
      displayPoints: Math.round(u.totalPoints * factor),
    }));

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        u =>
          u.name.toLowerCase().includes(q) ||
          u.title.toLowerCase().includes(q) ||
          u.tier.toLowerCase().includes(q)
      );
    }

    return items;
  }, [leaderboard, timeframe, searchQuery]);

  const currentUserData = leaderboard.find(u => u.id === currentUserId);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
            <Trophy className="w-4 h-4 text-amber-600" />
            <span>Global Academic Standings</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Top Learners Leaderboard
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare your verified Learning Points against peers across the global MERN engineering cohort.
          </p>
        </div>

        {/* User Rank Callout */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 shrink-0">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-xs">
            #{userRank}
          </div>
          <div>
            <div className="text-[11px] text-slate-500">Your Current Rank</div>
            <div className="text-xs font-bold text-slate-900">
              Top {Math.max(1, Math.round((userRank / leaderboard.length) * 100))}% of Cohort
            </div>
          </div>
        </div>
      </div>

      {/* Control bar: Timeframe Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Timeframe segmented controls */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            onClick={() => setTimeframe('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              timeframe === 'all'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All-Time
          </button>
          <button
            onClick={() => setTimeframe('month')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              timeframe === 'month'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => setTimeframe('week')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              timeframe === 'week'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            This Week
          </button>
        </div>

        {/* Peer Search */}
        <div className="relative sm:w-64">
          <input
            type="text"
            placeholder="Search students, titles..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2" />
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
              <tr>
                <th className="p-3 w-16 text-center">Rank</th>
                <th className="p-3">Student</th>
                <th className="p-3">Mastery Tier</th>
                <th className="p-3 text-center">Courses</th>
                <th className="p-3 text-center">Quizzes</th>
                <th className="p-3 text-center">Streak</th>
                <th className="p-3 text-right">Learning Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {adjustedList.map((student, idx) => {
                const rank = idx + 1;
                const isUser = student.id === currentUserId;

                // Rank badge colors
                let rankVisual = (
                  <span className="font-mono text-slate-500 font-semibold tabular-nums">
                    #{rank}
                  </span>
                );
                if (rank === 1) {
                  rankVisual = (
                    <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-mono font-bold text-xs mx-auto">
                      1
                    </div>
                  );
                } else if (rank === 2) {
                  rankVisual = (
                    <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-mono font-bold text-xs mx-auto">
                      2
                    </div>
                  );
                } else if (rank === 3) {
                  rankVisual = (
                    <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-800 flex items-center justify-center font-mono font-bold text-xs mx-auto">
                      3
                    </div>
                  );
                }

                return (
                  <tr
                    key={student.id}
                    className={`transition-colors ${
                      isUser
                        ? 'bg-indigo-50/80 hover:bg-indigo-50 font-semibold'
                        : 'hover:bg-slate-50/60 text-slate-700'
                    }`}
                  >
                    {/* Rank */}
                    <td className="p-3 text-center whitespace-nowrap">
                      {rankVisual}
                    </td>

                    {/* Student Info */}
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`truncate text-xs ${isUser ? 'text-indigo-950 font-bold' : 'text-slate-900'}`}>
                              {student.name}
                            </span>
                            {isUser && (
                              <span className="px-1.5 py-0.2 bg-indigo-600 text-white rounded text-[10px] font-bold">
                                YOU
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400 font-mono">
                              {student.country}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">
                            {student.title}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Tier */}
                    <td className="p-3 text-slate-600 whitespace-nowrap">
                      <span className="text-[11px]">
                        {student.tier}
                      </span>
                    </td>

                    {/* Courses Completed */}
                    <td className="p-3 text-center font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {student.coursesCompleted}
                    </td>

                    {/* Quizzes Mastered */}
                    <td className="p-3 text-center font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {student.quizzesMastered}
                    </td>

                    {/* Streak */}
                    <td className="p-3 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-amber-700">
                        <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                        <span>{student.streakDays}d</span>
                      </div>
                    </td>

                    {/* Learning Points */}
                    <td className="p-3 text-right whitespace-nowrap font-mono tabular-nums text-xs">
                      <span className={`font-bold ${isUser ? 'text-indigo-700' : 'text-slate-900'}`}>
                        {student.displayPoints.toLocaleString()} LP
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Info & Motivation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 pt-2">
        <div className="flex items-center gap-2">
          <span>Points update automatically as you complete lessons, quizzes, and project reviews.</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600">
          <span>Next Rank Target:</span>
          <span className="font-bold text-slate-900">
            {userRank > 1
              ? `+${Math.max(10, (leaderboard[userRank - 2]?.totalPoints || 0) - (currentUserData?.totalPoints || 0) + 15)} LP to pass #${userRank - 1}`
              : 'You are #1 on the leaderboard!'}
          </span>
        </div>
      </div>
    </div>
  );
};
