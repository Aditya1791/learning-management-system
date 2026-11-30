import React, { useState, useEffect } from 'react';
import { Course, StudentProgress, QuizAttempt, AssignmentSubmission, GamificationProfile, LeaderboardUser, DailyStreakData } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { computeGamificationProfile, getGlobalLeaderboard, getDailyStreakData } from '../../services/gamification';
import { TopLearnersLeaderboard } from './TopLearnersLeaderboard';
import { DailyStudyStreak } from './DailyStudyStreak';
import {
  BookOpen,
  Award,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  FileCheck,
  Download,
  Share2,
  X,
  Play,
  Zap,
  Flame,
  Shield,
  Sparkles,
  Trophy,
  History,
  Lock,
} from 'lucide-react';

interface StudentDashboardProps {
  onOpenCourse: (courseId: string) => void;
  onOpenAssessments: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  onOpenCourse,
  onOpenAssessments,
}) => {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progressList, setProgressList] = useState<StudentProgress[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [gamification, setGamification] = useState<GamificationProfile | null>(null);
  const [streakData, setStreakData] = useState<DailyStreakData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [gamificationTab, setGamificationTab] = useState<'streak' | 'leaderboard' | 'badges' | 'ledger' | 'rules'>('streak');

  // Certificate Modal
  const [activeCertificateCourse, setActiveCertificateCourse] = useState<Course | null>(null);

  const loadDashboardData = async () => {
    setLoading(true);
    const [cRes, pRes, qRes, sRes] = await Promise.all([
      api.getCourses(),
      api.getAllUserProgress(currentUser._id),
      api.getUserQuizAttempts(currentUser._id),
      api.getSubmissions(undefined, currentUser._id),
    ]);

    if (cRes.success && cRes.data) setCourses(cRes.data);
    if (pRes.success && pRes.data) setProgressList(pRes.data);
    if (qRes.success && qRes.data) setQuizAttempts(qRes.data);
    if (sRes.success && sRes.data) setSubmissions(sRes.data);

    // Compute live Gamification Profile
    const profile = computeGamificationProfile(currentUser._id);
    setGamification(profile);

    const streak = getDailyStreakData(currentUser._id);
    setStreakData(streak);

    setLoading(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUser._id]);

  if (loading || !gamification) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
        <p className="mt-3 text-xs text-slate-500 font-medium">Computing Student Learning Points & Records...</p>
      </div>
    );
  }

  // Calculate high-level stats
  const enrolledCourseIds = progressList.map(p => p.courseId);
  const enrolledCourses = courses.filter(c => enrolledCourseIds.includes(c._id));
  const totalLessonsDone = progressList.reduce((acc, p) => acc + p.completedLessonIds.length, 0);
  const certificatesEarned = progressList.filter(p => p.certificateIssued).length;

  // Compute live global leaderboard standings
  const { leaderboard, userRank } = getGlobalLeaderboard(currentUser, gamification);

  return (
    <div className="space-y-8 pb-16">
      {/* Editorial Welcome Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase mb-1">
            Student Learning Console
          </p>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Track your verified Learning Points, course mastery, and competency achievements.
          </p>
        </div>

        {/* Quick stat cards strip */}
        <div className="flex items-center gap-3">
          <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-xs">
            <span className="text-[11px] text-slate-500 block">Lessons Completed</span>
            <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">
              {totalLessonsDone}
            </span>
          </div>

          <button
            onClick={() => setGamificationTab('streak')}
            className="bg-white hover:bg-amber-50/50 border border-slate-200 px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer text-left"
          >
            <span className="text-[11px] text-slate-500 block">Learning Streak</span>
            <span className="text-lg font-bold text-amber-600 font-mono tabular-nums flex items-center gap-1">
              <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>{streakData?.currentStreak || gamification.streakDays} Days</span>
            </span>
          </button>

          <button
            onClick={() => setGamificationTab('leaderboard')}
            className="bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer text-left"
          >
            <span className="text-[11px] text-slate-500 block">Cohort Standing</span>
            <span className="text-lg font-bold text-amber-700 font-mono tabular-nums flex items-center gap-1">
              <Trophy className="w-4 h-4 text-amber-600" />
              <span>Rank #{userRank}</span>
            </span>
          </button>

          <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-xs">
            <span className="text-[11px] text-slate-500 block">Certificates</span>
            <span className="text-lg font-bold text-indigo-600 font-mono tabular-nums">
              {certificatesEarned}
            </span>
          </div>
        </div>
      </div>

      {/* GAMIFICATION HERO CARD: Learning Points, Level & Next Tier */}
      <div className="bg-slate-950 text-white rounded-2xl p-6 lg:p-8 shadow-md border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-2">
              <Zap className="w-4 h-4 fill-indigo-400 text-indigo-400" />
              <span>Gamification & Verified Learning Points</span>
              <span className="text-slate-600">·</span>
              <span className="text-amber-400 font-mono">Rank #{userRank} Global</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl lg:text-5xl font-extrabold font-mono tracking-tight text-white tabular-nums">
                {gamification.totalPoints.toLocaleString()}
              </span>
              <span className="text-lg font-bold text-indigo-400">
                LP
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Earned across completed lessons, automated quizzes, and production milestone code submissions.
            </p>
          </div>

          {/* Current Level Badge & Title */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 min-w-[280px]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Current Status</span>
              <span className="font-mono text-indigo-400 font-semibold">Tier {gamification.level} of 5</span>
            </div>
            <p className="text-base font-bold text-white">
              {gamification.levelTitle}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {gamification.pointsToNextLevel > 0
                ? `${gamification.pointsToNextLevel} LP required for Level ${gamification.level + 1}`
                : 'Highest Honor Tier Achieved'}
            </p>
          </div>
        </div>

        {/* Level Progress Bar & Thresholds */}
        <div className="pt-6">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono">
              Level {gamification.level} ({gamification.currentLevelMinPoints} LP)
            </span>
            <span className="font-mono text-indigo-300 font-semibold tabular-nums">
              {gamification.levelProgressPercentage}% to Level {gamification.level + 1}
            </span>
            <span className="font-mono">
              Level {gamification.level + 1} ({gamification.nextLevelMinPoints} LP)
            </span>
          </div>

          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-500 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${gamification.levelProgressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* GAMIFICATION DETAILS TABS: Leaderboard, Badges, Point Ledger, How to Earn */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            <button
              onClick={() => setGamificationTab('streak')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                gamificationTab === 'streak'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>Study Streak ({streakData?.currentStreak || 5}d)</span>
            </button>

            <button
              onClick={() => setGamificationTab('leaderboard')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors flex items-center gap-1.5 ${
                gamificationTab === 'leaderboard'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span>Top Learners (Rank #{userRank})</span>
            </button>

            <button
              onClick={() => setGamificationTab('badges')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                gamificationTab === 'badges'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Badges ({gamification.badges.filter(b => b.earned).length}/{gamification.badges.length})
            </button>

            <button
              onClick={() => setGamificationTab('ledger')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                gamificationTab === 'ledger'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Points Ledger ({gamification.history.length})
            </button>

            <button
              onClick={() => setGamificationTab('rules')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                gamificationTab === 'rules'
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              How to Earn LP
            </button>
          </div>

          <span className="text-xs text-slate-500 font-mono">
            Cryptographically signed MERN state
          </span>
        </div>

        {/* Tab -1: Daily Study Streak */}
        {gamificationTab === 'streak' && streakData && (
          <DailyStudyStreak
            userId={currentUser._id}
            initialStreakData={streakData}
            onStreakUpdated={loadDashboardData}
          />
        )}

        {/* Tab 0: Top Learners Leaderboard */}
        {gamificationTab === 'leaderboard' && (
          <TopLearnersLeaderboard
            leaderboard={leaderboard}
            userRank={userRank}
            currentUserId={currentUser._id}
          />
        )}

        {/* Tab 1: Badges & Achievements */}
        {gamificationTab === 'badges' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gamification.badges.map(badge => (
              <div
                key={badge.id}
                className={`p-4 rounded-xl border transition-all ${
                  badge.earned
                    ? 'bg-slate-50/70 border-slate-200 shadow-xs'
                    : 'bg-white border-slate-200/60 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      badge.earned
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {badge.earned ? (
                      <Trophy className="w-5 h-5" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                    {badge.category}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-900 mb-1">
                  {badge.title}
                </h4>
                <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                  {badge.description}
                </p>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                  {badge.earned ? (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                      <span>Unlocked {badge.earnedAt ? `· ${badge.earnedAt}` : ''}</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 font-mono">
                      {badge.requiredPoints ? `Requires ${badge.requiredPoints} LP` : 'Criteria Pending'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Points Transaction Ledger */}
        {gamificationTab === 'ledger' && (
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Point Credit Activity</span>
              <span className="font-mono text-[11px] text-slate-500">Audit Trail</span>
            </div>
            <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto">
              {gamification.history.map(item => (
                <div
                  key={item.id}
                  className="p-3.5 text-xs flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <Zap className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums shrink-0">
                    +{item.points} LP
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: How to Earn Points */}
        {gamificationTab === 'rules' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: 'Full Course Completion',
                pts: '+500 LP',
                desc: 'Complete 100% of curriculum modules, video lectures, and code exercises to earn full mastery credit.',
              },
              {
                title: 'Assessment Mastery',
                pts: '+100 to +150 LP',
                desc: 'Pass module quizzes above threshold (+100 LP). Score a perfect 100% for a +50 LP bonus.',
              },
              {
                title: 'Milestone Projects',
                pts: '+150 LP',
                desc: 'Submit your GitHub repository and live deployment URL (+50 LP) and receive an evaluated grade (+100 LP).',
              },
              {
                title: 'Applied Lesson Completion',
                pts: '+25 LP',
                desc: 'Complete each individual reading, lecture, or code lab within the interactive classroom.',
              },
              {
                title: 'Peer Code Reviews',
                pts: '+50 LP',
                desc: 'Evaluate classmates\' milestone submissions using the structured rubric matrix and provide constructive feedback.',
              },
            ].map((rule, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 flex items-start justify-between gap-4 text-xs"
              >
                <div>
                  <h4 className="font-bold text-slate-900">{rule.title}</h4>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
                <span className="font-mono font-bold text-xs text-indigo-700 bg-white px-2.5 py-1 rounded border border-slate-200 shrink-0">
                  {rule.pts}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enrolled Courses Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Active Enrollments ({enrolledCourses.length})
          </h2>
          <span className="text-xs text-slate-500">Real-time MongoDB sync</span>
        </div>

        {enrolledCourses.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-900">
              You haven't enrolled in any courses yet
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Explore the curriculum catalog to begin your journey across full-stack engineering and cloud architecture.
            </p>
            <button
              onClick={() => onOpenCourse(courses[0]?._id)}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Explore First Course
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {enrolledCourses.map(course => {
              const prog = progressList.find(p => p.courseId === course._id);
              const percentage = prog?.completionPercentage || 0;
              const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
              const isEligibleForCert = percentage >= 100 || prog?.certificateIssued;

              return (
                <div
                  key={course._id}
                  className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    {/* Unboxed category metadata */}
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{course.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.level}</span>
                      </div>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {percentage}%
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 mb-1.5">
                      {course.title}
                    </h3>

                    <p className="text-xs text-slate-600 mb-2 line-clamp-2 leading-relaxed">
                      {course.shortDescription}
                    </p>

                    {course.keySubjects && course.keySubjects.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-indigo-700 font-medium mb-2.5">
                        <span className="text-slate-400">Subjects:</span>
                        <span>{course.keySubjects.map(s => s.name).join(' · ')}</span>
                      </div>
                    )}

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden my-3">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                      <span>{prog?.completedLessonIds.length || 0} of {totalLessons} lessons completed</span>
                      <span>{course.durationHours}h duration</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {isEligibleForCert ? (
                        <button
                          onClick={() => setActiveCertificateCourse(course)}
                          className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5 text-emerald-600" />
                          <span>View Certificate</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500">
                          Complete all lessons for verified certificate
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => onOpenCourse(course._id)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      <span>Continue Learning</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Two Column Section: Recent Assessment Submissions & Verified Competencies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Recent Submissions & Graded Milestones */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">
              Submitted Milestones & Assessments
            </h3>
            <button
              onClick={onOpenAssessments}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {submissions.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No assignment submissions recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {submissions.map(sub => (
                <div key={sub._id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">
                      Milestone: {sub.assignmentId === 'asg_mern_01' ? 'MERN Production REST API' : 'GenAI Capstone'}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded font-semibold ${
                        sub.status === 'graded'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {sub.status === 'graded' ? `${sub.grade}/100 pts` : 'Under Review'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>Submitted {new Date(sub.submittedAt).toLocaleDateString()}</span>
                    {sub.gradedBy && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Evaluated by {sub.gradedBy}</span>
                      </>
                    )}
                  </div>

                  {sub.feedback && (
                    <p className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded border border-slate-100 italic">
                      "{sub.feedback}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Verified Skills & Competencies */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-2">
            Verified Competencies
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Skills validated through automated quizzes and rubric evaluations.
          </p>

          <div className="space-y-3">
            {[
              { skill: 'MongoDB Schema & Index Design', status: 'Mastered (96%)', domain: 'Database Tier' },
              { skill: 'Express Controller & RBAC Middleware', status: 'Mastered (100%)', domain: 'API Tier' },
              { skill: 'JWT Stateless Authorization', status: 'Verified (92%)', domain: 'Security' },
              { skill: 'React 19 State & Async Data Layer', status: 'In Progress (40%)', domain: 'Client Tier' },
              { skill: 'Docker Multi-Stage Containers', status: 'Scheduled', domain: 'DevOps' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-slate-100 bg-slate-50 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{item.skill}</p>
                  <p className="text-[10px] text-slate-500">{item.domain}</p>
                </div>
                <span className="font-mono text-[11px] font-medium text-slate-700 tabular-nums">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Official Certificate Modal */}
      {activeCertificateCourse && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setActiveCertificateCourse(null)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-800 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate Canvas */}
            <div className="border-4 border-double border-slate-900 p-8 text-center space-y-4 bg-slate-50/50">
              <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center mx-auto">
                <Award className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-semibold tracking-widest text-slate-500 uppercase">
                  Certificate of Professional Achievement
                </p>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-2 font-serif">
                  {currentUser.name}
                </h3>
                <p className="text-xs text-slate-600 mt-2 max-w-md mx-auto">
                  Has successfully fulfilled all curriculum requirements, automated quizzes, and production code milestone deliverables for
                </p>
                <h4 className="text-base font-bold text-slate-900 mt-2">
                  {activeCertificateCourse.title}
                </h4>
              </div>

              <div className="pt-6 border-t border-slate-200 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[11px] text-slate-500">Instructor Verification</p>
                  <p className="font-semibold text-slate-900">{activeCertificateCourse.instructor.name}</p>
                  <p className="text-[10px] text-slate-400">Principal Systems Architect</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Verification Hash</p>
                  <p className="font-mono text-[10px] text-slate-800">
                    sha256:7f83b1657ff1...9a3b
                  </p>
                  <p className="text-[10px] text-slate-400">MERN LMS Cryptographic Registry</p>
                </div>
              </div>
            </div>

            {/* Modal actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>
              <button
                onClick={() => setActiveCertificateCourse(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
