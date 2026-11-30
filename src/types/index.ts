export type UserRole = 'student' | 'instructor' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  bio?: string;
  title?: string;
  learningPoints?: number;
  createdAt: string;
}

export type LessonType = 'video' | 'reading' | 'code';

export interface Lesson {
  _id: string;
  title: string;
  durationMinutes: number;
  type: LessonType;
  videoUrl?: string;
  content: string; // Markdown or rich text
  initialCode?: string;
  expectedOutput?: string;
  resources?: { name: string; url: string }[];
}

export interface CourseSubject {
  name: string;
  summary: string;
}

export interface Module {
  _id: string;
  title: string;
  description: string;
  subjects?: string[];
  order: number;
  lessons: Lesson[];
}

export interface Course {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: 'Full-Stack' | 'AI & Data' | 'Cloud & DevOps' | 'Design & UX';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  thumbnail: string;
  instructorId: string;
  instructor: {
    _id: string;
    name: string;
    avatar: string;
    title: string;
  };
  durationHours: number;
  modules: Module[];
  tags: string[];
  keySubjects?: CourseSubject[];
  isPublished: boolean;
  enrolledStudentsCount: number;
  rating: number;
  reviewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  _id: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Quiz {
  _id: string;
  courseId: string;
  moduleId?: string;
  title: string;
  description: string;
  passingScore: number; // percentage, e.g. 70
  timeLimitMinutes?: number;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  _id: string;
  quizId: string;
  userId: string;
  answers: number[]; // chosen option indexes
  score: number; // percentage
  passed: boolean;
  completedAt: string;
}

export interface RubricItem {
  criterion: string;
  maxPoints: number;
  description: string;
}

export interface Assignment {
  _id: string;
  courseId: string;
  title: string;
  description: string;
  instructions: string;
  dueDate: string;
  maxPoints: number;
  rubric: RubricItem[];
  starterFiles?: { name: string; content: string }[];
}

export interface AssignmentSubmission {
  _id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  githubUrl: string;
  liveDemoUrl?: string;
  notes: string;
  submittedAt: string;
  status: 'submitted' | 'graded';
  grade?: number;
  feedback?: string;
  gradedBy?: string;
  gradedAt?: string;
}

export interface PeerReviewCriterionScore {
  criterion: string;
  score: number;
  maxPoints: number;
  comment?: string;
}

export interface PeerReview {
  _id: string;
  assignmentId: string;
  submissionId: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string;
  scores: PeerReviewCriterionScore[];
  totalScore: number;
  overallFeedback: string;
  submittedAt: string;
}


export interface StudentProgress {
  _id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  currentLessonId?: string;
  completionPercentage: number;
  certificateIssued: boolean;
  certificateDate?: string;
}

export interface ApiLog {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  status: number;
  durationMs: number;
  requestBody?: any;
  responseBody?: any;
}

export interface LearningPointTransaction {
  id: string;
  userId: string;
  source: 'course_completed' | 'lesson_completed' | 'quiz_passed' | 'quiz_perfect' | 'assignment_graded' | 'daily_streak' | 'peer_review';
  title: string;
  points: number;
  timestamp: string;
}

export interface GamificationBadge {
  id: string;
  title: string;
  description: string;
  category: string;
  earned: boolean;
  earnedAt?: string;
  requiredPoints?: number;
}

export interface GamificationProfile {
  totalPoints: number;
  level: number;
  levelTitle: string;
  pointsToNextLevel: number;
  currentLevelMinPoints: number;
  nextLevelMinPoints: number;
  levelProgressPercentage: number;
  streakDays: number;
  history: LearningPointTransaction[];
  badges: GamificationBadge[];
}

export interface LeaderboardUser {
  id: string;
  name: string;
  avatar: string;
  title: string;
  totalPoints: number;
  coursesCompleted: number;
  quizzesMastered: number;
  streakDays: number;
  tier: string;
  country: string;
  isCurrentUser?: boolean;
}

export interface DailyStreakDay {
  date: string; // YYYY-MM-DD
  dayLabel: string; // 'Mon', 'Tue', etc.
  completed: boolean;
  minutesStudied: number;
  isToday: boolean;
  isFuture: boolean;
}

export interface DailyStreakData {
  currentStreak: number;
  longestStreak: number;
  freezesRemaining: number;
  todayCompleted: boolean;
  weeklyDays: DailyStreakDay[];
  monthlyHeatmap: { date: string; intensity: 0 | 1 | 2 | 3; minutes: number }[];
  nextMilestoneDays: number;
  nextMilestoneReward: string;
}

export type NotificationType = 'deadline' | 'peer_review' | 'course_update';

export interface AppNotification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  linkTab?: 'courses' | 'dashboard' | 'assignments' | 'manager' | 'architecture';
  targetId?: string;
  priority?: 'urgent' | 'normal';
}



