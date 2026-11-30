import { GamificationProfile, LearningPointTransaction, GamificationBadge, StudentProgress, QuizAttempt, AssignmentSubmission, Course, LeaderboardUser, User, DailyStreakData, DailyStreakDay } from '../types';
import { db } from './db';

const LEVEL_THRESHOLDS = [
  { level: 1, title: 'Apprentice Developer', minPoints: 0, maxPoints: 250 },
  { level: 2, title: 'Full-Stack Engineer', minPoints: 250, maxPoints: 700 },
  { level: 3, title: 'Senior Systems Engineer', minPoints: 700, maxPoints: 1400 },
  { level: 4, title: 'Lead Architect', minPoints: 1400, maxPoints: 2500 },
  { level: 5, title: 'Distinguished Fellow', minPoints: 2500, maxPoints: 5000 },
];

export function computeGamificationProfile(userId: string): GamificationProfile {
  const progressList = db.getAllUserProgress(userId);
  const quizAttempts = db.getQuizAttempts(userId);
  const submissions = db.getSubmissions(undefined, userId);
  const courses = db.getCourses();

  const history: LearningPointTransaction[] = [];
  let totalPoints = 0;

  // 1. Points from Lessons Completed (+25 LP per lesson)
  progressList.forEach(prog => {
    const course = courses.find(c => c._id === prog.courseId);
    const courseTitle = course?.title || 'Course';
    const allLessons = course?.modules.flatMap(m => m.lessons) || [];

    prog.completedLessonIds.forEach(lessonId => {
      const lesson = allLessons.find(l => l._id === lessonId);
      const lessonTitle = lesson?.title || 'Lesson';
      const pts = 25;
      totalPoints += pts;
      history.push({
        id: `tx_les_${prog.courseId}_${lessonId}`,
        userId,
        source: 'lesson_completed',
        title: `Completed lesson: ${lessonTitle} (${courseTitle.slice(0, 20)}...)`,
        points: pts,
        timestamp: prog.enrolledAt,
      });
    });

    // 2. Points from Course Full Completion (+500 LP)
    if (prog.completionPercentage >= 100 || prog.certificateIssued) {
      const pts = 500;
      totalPoints += pts;
      history.push({
        id: `tx_crs_${prog.courseId}`,
        userId,
        source: 'course_completed',
        title: `Course Mastery 100%: ${courseTitle}`,
        points: pts,
        timestamp: prog.certificateDate || new Date().toISOString(),
      });
    }
  });

  // 3. Points from Quizzes Completed (+100 LP if passed, +50 LP bonus if perfect 100%)
  quizAttempts.forEach(attempt => {
    const quiz = db.getQuizById(attempt.quizId);
    const quizTitle = quiz?.title || 'Assessment';

    if (attempt.passed) {
      const pts = attempt.score === 100 ? 150 : 100;
      totalPoints += pts;
      history.push({
        id: `tx_qiz_${attempt._id}`,
        userId,
        source: attempt.score === 100 ? 'quiz_perfect' : 'quiz_passed',
        title: `Passed Assessment (${attempt.score}%): ${quizTitle}`,
        points: pts,
        timestamp: attempt.completedAt,
      });
    }
  });

  // 4. Points from Assignment Submissions (+50 LP for submitting, +100 LP when graded)
  submissions.forEach(sub => {
    const asg = db.getAssignmentById(sub.assignmentId);
    const asgTitle = asg?.title || 'Project Milestone';

    const subPts = 50;
    totalPoints += subPts;
    history.push({
      id: `tx_sub_${sub._id}`,
      userId,
      source: 'assignment_graded',
      title: `Submitted Project: ${asgTitle.slice(0, 32)}...`,
      points: subPts,
      timestamp: sub.submittedAt,
    });

    if (sub.status === 'graded') {
      const gradePts = 100;
      totalPoints += gradePts;
      history.push({
        id: `tx_sub_grade_${sub._id}`,
        userId,
        source: 'assignment_graded',
        title: `Evaluated Milestone Grade (${sub.grade}/100 pts) by ${sub.gradedBy || 'Instructor'}`,
        points: gradePts,
        timestamp: sub.gradedAt || sub.submittedAt,
      });
    }
  });

  // 5. Points from Peer Reviews Conducted (+50 LP per rubric review)
  const userPeerReviews = db.getPeerReviews(undefined, userId);
  userPeerReviews.forEach(pr => {
    const asg = db.getAssignmentById(pr.assignmentId);
    const asgTitle = asg?.title || 'Milestone';
    const pts = 50;
    totalPoints += pts;
    history.push({
      id: `tx_pr_${pr._id}`,
      userId,
      source: 'peer_review',
      title: `Peer Review on ${asgTitle.slice(0, 24)}... (Score: ${pr.totalScore} pts)`,
      points: pts,
      timestamp: pr.submittedAt,
    });
  });

  // 6. Daily Streak Bonus (Continuous active learning)
  const streakDays = 5;
  const streakPts = streakDays * 15; // 75 LP
  totalPoints += streakPts;
  history.push({
    id: `tx_streak_${userId}`,
    userId,
    source: 'daily_streak',
    title: `${streakDays}-Day Learning Momentum Bonus`,
    points: streakPts,
    timestamp: new Date().toISOString(),
  });

  // Sort history newest first
  history.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Determine Level
  let currentTier = LEVEL_THRESHOLDS[0];
  for (const tier of LEVEL_THRESHOLDS) {
    if (totalPoints >= tier.minPoints) {
      currentTier = tier;
    }
  }

  const level = currentTier.level;
  const levelTitle = currentTier.title;
  const currentLevelMinPoints = currentTier.minPoints;
  const nextLevelMinPoints = currentTier.maxPoints;
  const pointsToNextLevel = Math.max(0, nextLevelMinPoints - totalPoints);
  const span = nextLevelMinPoints - currentLevelMinPoints;
  const currentInSpan = totalPoints - currentLevelMinPoints;
  const levelProgressPercentage = Math.min(100, Math.max(0, Math.round((currentInSpan / span) * 100)));

  // Define badges
  const totalLessonsDone = progressList.reduce((acc, p) => acc + p.completedLessonIds.length, 0);
  const coursesCompleted = progressList.filter(p => p.completionPercentage >= 100 || p.certificateIssued).length;
  const quizzesPassed = quizAttempts.filter(q => q.passed).length;
  const assignmentsGraded = submissions.filter(s => s.status === 'graded').length;

  const badges: GamificationBadge[] = [
    {
      id: 'bdg_first_step',
      title: 'First Step',
      description: 'Completed your first interactive course lesson',
      category: 'Curriculum',
      earned: totalLessonsDone >= 1,
      earnedAt: '2026-01-20',
    },
    {
      id: 'bdg_quiz_ace',
      title: 'MongoDB Schema Master',
      description: 'Scored 90%+ on the schema design & indexing assessment',
      category: 'Assessments',
      earned: quizzesPassed >= 1,
      earnedAt: '2026-02-05',
    },
    {
      id: 'bdg_code_architect',
      title: 'REST Architecture Pro',
      description: 'Submitted and passed production REST API milestone review',
      category: 'Projects',
      earned: assignmentsGraded >= 1,
      earnedAt: '2026-03-02',
    },
    {
      id: 'bdg_peer_reviewer',
      title: 'Peer Code Mentor',
      description: 'Conducted a structured peer evaluation with criteria rubric breakdown',
      category: 'Community',
      earned: userPeerReviews.length >= 1,
      earnedAt: userPeerReviews.length >= 1 ? userPeerReviews[0].submittedAt : undefined,
    },
    {
      id: 'bdg_streak_champion',
      title: 'Consistency Champion',
      description: 'Maintained a 5-day continuous learning streak',
      category: 'Momentum',
      earned: streakDays >= 5,
      earnedAt: 'Today',
    },
    {
      id: 'bdg_full_course',
      title: 'Course Graduate',
      description: 'Achieved 100% completion in a full-length professional course',
      category: 'Certifications',
      earned: coursesCompleted >= 1,
      requiredPoints: 500,
    },
    {
      id: 'bdg_points_elite',
      title: 'Century Milestone',
      description: 'Accumulate 1,000+ verified Learning Points across the LMS',
      category: 'Honor',
      earned: totalPoints >= 1000,
      requiredPoints: 1000,
    },
  ];

  return {
    totalPoints,
    level,
    levelTitle,
    pointsToNextLevel,
    currentLevelMinPoints,
    nextLevelMinPoints,
    levelProgressPercentage,
    streakDays,
    history,
    badges,
  };
}

export const MOCK_GLOBAL_STUDENTS: Omit<LeaderboardUser, 'isCurrentUser'>[] = [
  {
    id: 'usr_global_01',
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    title: 'Distributed Systems & Go Engineer',
    totalPoints: 2850,
    coursesCompleted: 4,
    quizzesMastered: 12,
    streakDays: 18,
    tier: 'Distinguished Fellow',
    country: 'DE',
  },
  {
    id: 'usr_global_02',
    name: 'Kenji Takahashi',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    title: 'Cloud Infrastructure & K8s Architect',
    totalPoints: 2240,
    coursesCompleted: 3,
    quizzesMastered: 9,
    streakDays: 14,
    tier: 'Lead Architect',
    country: 'JP',
  },
  {
    id: 'usr_global_03',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    title: 'Senior MERN & Node Backend Lead',
    totalPoints: 1720,
    coursesCompleted: 2,
    quizzesMastered: 8,
    streakDays: 9,
    tier: 'Lead Architect',
    country: 'IN',
  },
  {
    id: 'usr_global_04',
    name: 'Liam O’Connor',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    title: 'Full-Stack TypeScript Specialist',
    totalPoints: 1180,
    coursesCompleted: 2,
    quizzesMastered: 5,
    streakDays: 7,
    tier: 'Senior Systems Engineer',
    country: 'IE',
  },
  {
    id: 'usr_global_05',
    name: 'Camille Dupont',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    title: 'AI Agent & RAG Pipeline Engineer',
    totalPoints: 890,
    coursesCompleted: 1,
    quizzesMastered: 4,
    streakDays: 6,
    tier: 'Senior Systems Engineer',
    country: 'FR',
  },
  {
    id: 'usr_global_06',
    name: 'Mateo Morales',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    title: 'Frontend Systems & UX Architect',
    totalPoints: 640,
    coursesCompleted: 1,
    quizzesMastered: 3,
    streakDays: 4,
    tier: 'Full-Stack Engineer',
    country: 'ES',
  },
  {
    id: 'usr_global_07',
    name: 'Sarah Jenkins',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    title: 'Junior Backend Engineer',
    totalPoints: 420,
    coursesCompleted: 0,
    quizzesMastered: 2,
    streakDays: 3,
    tier: 'Full-Stack Engineer',
    country: 'US',
  },
  {
    id: 'usr_global_08',
    name: 'David Kim',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
    title: 'CS Undergraduate & Web Dev Intern',
    totalPoints: 190,
    coursesCompleted: 0,
    quizzesMastered: 1,
    streakDays: 2,
    tier: 'Apprentice Developer',
    country: 'KR',
  },
];

export function getGlobalLeaderboard(currentUser: User, profile: GamificationProfile): {
  leaderboard: LeaderboardUser[];
  userRank: number;
} {
  const currentProgressList = db.getAllUserProgress(currentUser._id);
  const currentQuizAttempts = db.getQuizAttempts(currentUser._id);

  const currentUserEntry: LeaderboardUser = {
    id: currentUser._id,
    name: currentUser.name,
    avatar: currentUser.avatar,
    title: currentUser.title || 'MERN Stack Student',
    totalPoints: profile.totalPoints,
    coursesCompleted: currentProgressList.filter(p => p.completionPercentage >= 100 || p.certificateIssued).length,
    quizzesMastered: currentQuizAttempts.filter(q => q.passed).length,
    streakDays: profile.streakDays,
    tier: profile.levelTitle,
    country: 'GLOBAL',
    isCurrentUser: true,
  };

  // Merge and sort
  const combined = [
    currentUserEntry,
    ...MOCK_GLOBAL_STUDENTS.map(s => ({ ...s, isCurrentUser: false })),
  ];

  combined.sort((a, b) => b.totalPoints - a.totalPoints);

  const userRank = combined.findIndex(u => u.isCurrentUser) + 1;

  return {
    leaderboard: combined,
    userRank,
  };
}

export function getDailyStreakData(userId: string): DailyStreakData {
  const todayKey = `mern_lms_streak_today_${userId}`;
  const todayCompleted = localStorage.getItem(todayKey) === 'true';
  const customStreakKey = `mern_lms_streak_days_${userId}`;
  const storedStreak = localStorage.getItem(customStreakKey);
  const baseStreak = storedStreak ? parseInt(storedStreak, 10) : (todayCompleted ? 6 : 5);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();

  // Generate 7 rolling days ending with today
  const weeklyDays: DailyStreakDay[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = dayNames[d.getDay()];
    const isToday = i === 0;

    // Current day completion follows todayCompleted state; prior days follow streak
    const completed = isToday ? todayCompleted : i < baseStreak;
    const minutesStudied = completed ? 35 + ((i * 11) % 40) : 0;

    weeklyDays.push({
      date: dateStr,
      dayLabel,
      completed,
      minutesStudied,
      isToday,
      isFuture: false,
    });
  }

  // Generate 30-day mini contribution heatmap
  const monthlyHeatmap: { date: string; intensity: 0 | 1 | 2 | 3; minutes: number }[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const isToday = i === 0;
    const completed = isToday ? todayCompleted : (i < baseStreak || (i >= 8 && i <= 14) || (i >= 18 && i <= 24));
    let intensity: 0 | 1 | 2 | 3 = 0;
    let minutes = 0;
    if (completed) {
      minutes = 20 + ((i * 13) % 55);
      if (minutes >= 55) intensity = 3;
      else if (minutes >= 30) intensity = 2;
      else intensity = 1;
    }
    monthlyHeatmap.push({ date: dateStr, intensity, minutes });
  }

  const currentStreak = baseStreak;
  const longestStreak = Math.max(14, currentStreak);
  const freezesRemaining = 2;
  const nextMilestoneDays = currentStreak < 7 ? 7 : currentStreak < 14 ? 14 : 30;
  const nextMilestoneReward = currentStreak < 7
    ? '+100 LP & Week Warrior Badge'
    : currentStreak < 14
    ? '+250 LP & Fortnight Focus Shield'
    : '+500 LP & Golden Master Trophy';

  return {
    currentStreak,
    longestStreak,
    freezesRemaining,
    todayCompleted,
    weeklyDays,
    monthlyHeatmap,
    nextMilestoneDays,
    nextMilestoneReward,
  };
}

export function checkInDailyStreak(userId: string): { success: boolean; newStreak: number; pointsEarned: number } {
  const todayKey = `mern_lms_streak_today_${userId}`;
  const customStreakKey = `mern_lms_streak_days_${userId}`;

  localStorage.setItem(todayKey, 'true');
  const storedStreak = localStorage.getItem(customStreakKey);
  const current = storedStreak ? parseInt(storedStreak, 10) : 5;
  const newStreak = current + 1;
  localStorage.setItem(customStreakKey, newStreak.toString());

  db.logApiCall('POST', `/api/users/${userId}/streak-checkin`, 200, 38, {
    date: new Date().toISOString(),
    activity: 'Daily Engineering Lab & Lecture Check-in',
  }, {
    newStreak,
    pointsAwarded: 25,
    streakProtectionShields: 2,
  });

  return {
    success: true,
    newStreak,
    pointsEarned: 25,
  };
}
