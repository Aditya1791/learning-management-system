import React, { useState } from 'react';
import { DailyStreakData } from '../../types';
import { checkInDailyStreak } from '../../services/gamification';
import {
  Flame,
  Shield,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Award,
  ChevronRight,
  TrendingUp,
  Zap,
} from 'lucide-react';

interface DailyStudyStreakProps {
  userId: string;
  initialStreakData: DailyStreakData;
  onStreakUpdated: () => void;
}

export const DailyStudyStreak: React.FC<DailyStudyStreakProps> = ({
  userId,
  initialStreakData,
  onStreakUpdated,
}) => {
  const [streakData, setStreakData] = useState<DailyStreakData>(initialStreakData);
  const [checkingIn, setCheckingIn] = useState<boolean>(false);
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ date: string; minutes: number } | null>(null);

  const handleCheckIn = () => {
    setCheckingIn(true);
    const result = checkInDailyStreak(userId);
    if (result.success) {
      setStreakData(prev => ({
        ...prev,
        currentStreak: result.newStreak,
        todayCompleted: true,
        weeklyDays: prev.weeklyDays.map(d =>
          d.isToday ? { ...d, completed: true, minutesStudied: 45 } : d
        ),
      }));

      setCelebrationMessage(
        `Momentum Secured! 5-day streak extended to ${result.newStreak} days! +${result.pointsEarned} LP added to your profile.`
      );
      onStreakUpdated();
      setTimeout(() => setCelebrationMessage(null), 4000);
    }
    setCheckingIn(false);
  };

  const progressToMilestone = Math.min(
    100,
    Math.round((streakData.currentStreak / streakData.nextMilestoneDays) * 100)
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
            <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>Habit & Consistency Engine</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Daily Study Streak
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Consistent daily engineering practice reinforces concept retention and accelerates MERN mastery.
          </p>
        </div>

        {/* Protection & Record Badges */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs">
            <Shield className="w-4 h-4 text-indigo-600 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 block">Streak Shields</span>
              <span className="font-semibold text-slate-900 font-mono">
                {streakData.freezesRemaining} Active
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs">
            <TrophyIcon className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 block">Personal Record</span>
              <span className="font-semibold text-slate-900 font-mono">
                {streakData.longestStreak} Days
              </span>
            </div>
          </div>
        </div>
      </div>

      {celebrationMessage && (
        <div className="p-3.5 bg-amber-50 text-amber-900 text-xs rounded-xl border border-amber-200 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
          <span className="font-medium">{celebrationMessage}</span>
        </div>
      )}

      {/* Main Streak Counter & 7-Day Rolling Visual Bar */}
      <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shrink-0">
              <Flame className="w-9 h-9 fill-white" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl lg:text-4xl font-extrabold text-slate-900 font-mono tabular-nums">
                  {streakData.currentStreak}
                </span>
                <span className="text-base font-bold text-slate-700">
                  Day Study Streak
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {streakData.todayCompleted
                  ? "Today's engineering session is logged and verified! Keep the momentum."
                  : 'Study any lesson or log your session today to preserve your streak.'}
              </p>
            </div>
          </div>

          {/* Daily Check-in / Logger Button */}
          <div className="shrink-0">
            {streakData.todayCompleted ? (
              <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Today's Streak Secured</span>
              </div>
            ) : (
              <button
                disabled={checkingIn}
                onClick={handleCheckIn}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>{checkingIn ? 'Recording...' : "Log Today's Study (+25 LP)"}</span>
              </button>
            )}
          </div>
        </div>

        {/* 7-Day Visual Progression Nodes */}
        <div className="pt-6">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold text-slate-700">Weekly Consistency Track</span>
            <span className="text-slate-500 text-[11px] font-mono">Past 7 Days</span>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-4">
            {streakData.weeklyDays.map((day, idx) => {
              return (
                <div
                  key={day.date}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-between text-center transition-all ${
                    day.isToday
                      ? day.completed
                        ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/40 shadow-xs'
                        : 'bg-white border-amber-300 ring-2 ring-amber-300/30'
                      : day.completed
                      ? 'bg-white border-slate-200 shadow-xs'
                      : 'bg-slate-100/60 border-slate-200/60 opacity-60'
                  }`}
                >
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                    {day.dayLabel}
                  </span>

                  {/* Node icon */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                      day.completed
                        ? 'bg-amber-100 text-amber-600'
                        : day.isToday
                        ? 'bg-slate-100 text-slate-400 border border-dashed border-amber-300'
                        : 'bg-slate-100 text-slate-300'
                    }`}
                  >
                    {day.completed ? (
                      <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                    ) : day.isToday ? (
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-slate-300" />
                    )}
                  </div>

                  <span className="text-[10px] font-mono font-medium text-slate-600 tabular-nums">
                    {day.completed ? `${day.minutesStudied}m` : day.isToday ? 'Pending' : 'Rest'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Two Column Grid: 28-Day Heatmap & Next Milestone Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 28-Day Mini Heatmap (7 cols) */}
        <div className="lg:col-span-7 border border-slate-200 rounded-xl p-4 bg-white space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900">4-Week Study Matrix</span>
            <span className="text-[11px] text-slate-500 font-mono">
              {hoveredCell ? `${hoveredCell.date}: ${hoveredCell.minutes} min` : 'Hover day for session length'}
            </span>
          </div>

          {/* 4-Week Grid (4 rows x 7 columns) */}
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {streakData.monthlyHeatmap.map((cell, idx) => {
              let colorClass = 'bg-slate-100 hover:border-slate-300';
              if (cell.intensity === 1) colorClass = 'bg-amber-200 hover:bg-amber-300';
              if (cell.intensity === 2) colorClass = 'bg-amber-400 hover:bg-amber-500';
              if (cell.intensity === 3) colorClass = 'bg-amber-600 hover:bg-amber-700';

              return (
                <div
                  key={cell.date + '_' + idx}
                  onMouseEnter={() => setHoveredCell({ date: cell.date, minutes: cell.minutes })}
                  onMouseLeave={() => setHoveredCell(null)}
                  className={`h-6 rounded border border-transparent transition-colors cursor-pointer ${colorClass}`}
                  title={`${cell.date}: ${cell.minutes} minutes`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
            <span>28 days ago</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <div className="w-2.5 h-2.5 rounded bg-slate-100" />
              <div className="w-2.5 h-2.5 rounded bg-amber-200" />
              <div className="w-2.5 h-2.5 rounded bg-amber-400" />
              <div className="w-2.5 h-2.5 rounded bg-amber-600" />
              <span>More</span>
            </div>
            <span>Today</span>
          </div>
        </div>

        {/* Right: Milestone Target Card (5 cols) */}
        <div className="lg:col-span-5 border border-slate-200 rounded-xl p-4 bg-white space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900">Next Milestone</span>
            <span className="font-mono text-xs font-bold text-amber-700">
              {streakData.nextMilestoneDays} Days
            </span>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
              <span>Progress</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {streakData.currentStreak} / {streakData.nextMilestoneDays} days ({progressToMilestone}%)
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressToMilestone}%` }}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-700">
            <Award className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Milestone Reward:</p>
              <p className="text-[11px] text-slate-600">{streakData.nextMilestoneReward}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function TrophyIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
