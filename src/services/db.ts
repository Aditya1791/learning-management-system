import {
  User,
  Course,
  Assignment,
  Quiz,
  QuizAttempt,
  AssignmentSubmission,
  StudentProgress,
  ApiLog,
  PeerReview,
  AppNotification,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_COURSES,
  INITIAL_QUIZZES,
  INITIAL_ASSIGNMENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_PROGRESS,
  INITIAL_PEER_REVIEWS,
  INITIAL_NOTIFICATIONS,
} from '../data/initialData';

const STORAGE_KEY_PREFIX = 'mern_lms_v2_';

function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(STORAGE_KEY_PREFIX + key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (err) {
    console.warn(`Failed to read ${key} from storage:`, err);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to write ${key} to storage:`, err);
  }
}

class DatabaseStore {
  private users: User[] = loadFromStorage('users', INITIAL_USERS);
  private courses: Course[] = loadFromStorage('courses', INITIAL_COURSES);
  private quizzes: Quiz[] = loadFromStorage('quizzes', INITIAL_QUIZZES);
  private quizAttempts: QuizAttempt[] = loadFromStorage('quiz_attempts', []);
  private assignments: Assignment[] = loadFromStorage('assignments', INITIAL_ASSIGNMENTS);
  private submissions: AssignmentSubmission[] = loadFromStorage('submissions', INITIAL_SUBMISSIONS);
  private peerReviews: PeerReview[] = loadFromStorage('peer_reviews', INITIAL_PEER_REVIEWS);
  private progress: StudentProgress[] = loadFromStorage('progress', INITIAL_PROGRESS);
  private notifications: AppNotification[] = loadFromStorage('notifications', INITIAL_NOTIFICATIONS);
  private apiLogs: ApiLog[] = [];
  private logListeners: ((logs: ApiLog[]) => void)[] = [];

  constructor() {
    // Initial system boot log
    this.logApiCall('GET', '/api/health', 200, 12, null, { status: 'healthy', database: 'MongoDB Atlas Simulated' });
  }

  // --- API Logger for MERN Inspector ---
  public logApiCall(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: string,
    status: number,
    durationMs: number,
    requestBody?: any,
    responseBody?: any
  ): void {
    const log: ApiLog = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toLocaleTimeString(),
      method,
      endpoint,
      status,
      durationMs,
      requestBody,
      responseBody,
    };
    this.apiLogs = [log, ...this.apiLogs.slice(0, 49)];
    this.logListeners.forEach(fn => fn(this.apiLogs));
  }

  public subscribeToLogs(listener: (logs: ApiLog[]) => void): () => void {
    this.logListeners.push(listener);
    listener(this.apiLogs);
    return () => {
      this.logListeners = this.logListeners.filter(l => l !== listener);
    };
  }

  public getLogs(): ApiLog[] {
    return this.apiLogs;
  }

  // --- Users & Auth ---
  public getUsers(): User[] {
    return this.users;
  }

  public getUserById(id: string): User | undefined {
    return this.users.find(u => u._id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(userData: Omit<User, '_id' | 'createdAt'>): User {
    const newUser: User = {
      ...userData,
      _id: 'usr_' + Date.now().toString(36),
      createdAt: new Date().toISOString(),
    };
    this.users.push(newUser);
    saveToStorage('users', this.users);
    return newUser;
  }

  // --- Courses ---
  public getCourses(): Course[] {
    return this.courses;
  }

  public getCourseById(id: string): Course | undefined {
    return this.courses.find(c => c._id === id);
  }

  public createCourse(courseData: Omit<Course, '_id' | 'createdAt' | 'updatedAt' | 'rating' | 'reviewsCount' | 'enrolledStudentsCount'>): Course {
    const newCourse: Course = {
      ...courseData,
      _id: 'crs_' + Date.now().toString(36),
      rating: 5.0,
      reviewsCount: 1,
      enrolledStudentsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.courses.unshift(newCourse);
    saveToStorage('courses', this.courses);
    return newCourse;
  }

  public updateCourse(id: string, updates: Partial<Course>): Course | undefined {
    const index = this.courses.findIndex(c => c._id === id);
    if (index === -1) return undefined;
    this.courses[index] = {
      ...this.courses[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveToStorage('courses', this.courses);
    return this.courses[index];
  }

  public deleteCourse(id: string): boolean {
    const initialLength = this.courses.length;
    this.courses = this.courses.filter(c => c._id !== id);
    if (this.courses.length !== initialLength) {
      saveToStorage('courses', this.courses);
      return true;
    }
    return false;
  }

  // --- Progress & Enrollment ---
  public getProgress(userId: string, courseId: string): StudentProgress | undefined {
    return this.progress.find(p => p.userId === userId && p.courseId === courseId);
  }

  public getAllUserProgress(userId: string): StudentProgress[] {
    return this.progress.filter(p => p.userId === userId);
  }

  public enrollInCourse(userId: string, courseId: string): StudentProgress {
    let existing = this.getProgress(userId, courseId);
    if (existing) return existing;

    const course = this.getCourseById(courseId);
    const firstLessonId = course?.modules[0]?.lessons[0]?._id;

    const newProgress: StudentProgress = {
      _id: 'prg_' + Date.now().toString(36),
      userId,
      courseId,
      enrolledAt: new Date().toISOString(),
      completedLessonIds: [],
      currentLessonId: firstLessonId,
      completionPercentage: 0,
      certificateIssued: false,
    };
    this.progress.push(newProgress);
    saveToStorage('progress', this.progress);

    // Increment enrolled count on course
    if (course) {
      this.updateCourse(courseId, {
        enrolledStudentsCount: (course.enrolledStudentsCount || 0) + 1,
      });
    }

    return newProgress;
  }

  public toggleLessonCompletion(userId: string, courseId: string, lessonId: string): StudentProgress {
    let prog = this.getProgress(userId, courseId);
    if (!prog) {
      prog = this.enrollInCourse(userId, courseId);
    }

    const course = this.getCourseById(courseId);
    const totalLessons = course?.modules.reduce((acc, m) => acc + m.lessons.length, 0) || 1;

    let completed = [...prog.completedLessonIds];
    if (completed.includes(lessonId)) {
      completed = completed.filter(id => id !== lessonId);
    } else {
      completed.push(lessonId);
    }

    const percentage = Math.min(100, Math.round((completed.length / totalLessons) * 100));
    const isCompleted = percentage >= 100;

    prog.completedLessonIds = completed;
    prog.currentLessonId = lessonId;
    prog.completionPercentage = percentage;
    if (isCompleted && !prog.certificateIssued) {
      prog.certificateIssued = true;
      prog.certificateDate = new Date().toISOString();
    }

    saveToStorage('progress', this.progress);
    return prog;
  }

  // --- Quizzes ---
  public getQuizzesByCourse(courseId: string): Quiz[] {
    return this.quizzes.filter(q => q.courseId === courseId);
  }

  public getQuizById(id: string): Quiz | undefined {
    return this.quizzes.find(q => q._id === id);
  }

  public createQuiz(quiz: Omit<Quiz, '_id'>): Quiz {
    const newQuiz: Quiz = {
      ...quiz,
      _id: 'qiz_' + Date.now().toString(36),
    };
    this.quizzes.push(newQuiz);
    saveToStorage('quizzes', this.quizzes);
    return newQuiz;
  }

  public recordQuizAttempt(attempt: Omit<QuizAttempt, '_id' | 'completedAt'>): QuizAttempt {
    const newAttempt: QuizAttempt = {
      ...attempt,
      _id: 'atm_' + Date.now().toString(36),
      completedAt: new Date().toISOString(),
    };
    this.quizAttempts.push(newAttempt);
    saveToStorage('quiz_attempts', this.quizAttempts);
    return newAttempt;
  }

  public getQuizAttempts(userId: string, quizId?: string): QuizAttempt[] {
    return this.quizAttempts.filter(
      a => a.userId === userId && (!quizId || a.quizId === quizId)
    );
  }

  // --- Assignments ---
  public getAssignmentsByCourse(courseId: string): Assignment[] {
    return this.assignments.filter(a => a.courseId === courseId);
  }

  public getAllAssignments(): Assignment[] {
    return this.assignments;
  }

  public getAssignmentById(id: string): Assignment | undefined {
    return this.assignments.find(a => a._id === id);
  }

  public createAssignment(data: Omit<Assignment, '_id'>): Assignment {
    const newAsg: Assignment = {
      ...data,
      _id: 'asg_' + Date.now().toString(36),
    };
    this.assignments.push(newAsg);
    saveToStorage('assignments', this.assignments);
    return newAsg;
  }

  // --- Submissions ---
  public getSubmissions(assignmentId?: string, studentId?: string): AssignmentSubmission[] {
    return this.submissions.filter(
      s => (!assignmentId || s.assignmentId === assignmentId) && (!studentId || s.studentId === studentId)
    );
  }

  public getSubmissionById(id: string): AssignmentSubmission | undefined {
    return this.submissions.find(s => s._id === id);
  }

  public submitAssignment(data: Omit<AssignmentSubmission, '_id' | 'submittedAt' | 'status'>): AssignmentSubmission {
    // Check if existing
    const existingIndex = this.submissions.findIndex(
      s => s.assignmentId === data.assignmentId && s.studentId === data.studentId
    );

    const submission: AssignmentSubmission = {
      ...data,
      _id: existingIndex !== -1 ? this.submissions[existingIndex]._id : 'sub_' + Date.now().toString(36),
      submittedAt: new Date().toISOString(),
      status: 'submitted',
    };

    if (existingIndex !== -1) {
      this.submissions[existingIndex] = submission;
    } else {
      this.submissions.push(submission);
    }

    saveToStorage('submissions', this.submissions);
    return submission;
  }

  public gradeSubmission(submissionId: string, grade: number, feedback: string, instructorName: string): AssignmentSubmission | undefined {
    const sub = this.getSubmissionById(submissionId);
    if (!sub) return undefined;

    sub.status = 'graded';
    sub.grade = grade;
    sub.feedback = feedback;
    sub.gradedBy = instructorName;
    sub.gradedAt = new Date().toISOString();

    saveToStorage('submissions', this.submissions);
    return sub;
  }

  // --- Peer Reviews ---
  public getPeerReviews(submissionId?: string, reviewerId?: string): PeerReview[] {
    return this.peerReviews.filter(
      pr => (!submissionId || pr.submissionId === submissionId) && (!reviewerId || pr.reviewerId === reviewerId)
    );
  }

  public createPeerReview(data: Omit<PeerReview, '_id' | 'submittedAt'>): PeerReview {
    const existingIndex = this.peerReviews.findIndex(
      pr => pr.submissionId === data.submissionId && pr.reviewerId === data.reviewerId
    );

    const newReview: PeerReview = {
      ...data,
      _id: existingIndex !== -1 ? this.peerReviews[existingIndex]._id : 'pr_' + Date.now().toString(36),
      submittedAt: new Date().toISOString(),
    };

    if (existingIndex !== -1) {
      this.peerReviews[existingIndex] = newReview;
    } else {
      this.peerReviews.unshift(newReview);
      // Award +50 Learning Points for peer evaluation
      const reviewer = this.users.find(u => u._id === data.reviewerId);
      if (reviewer) {
        reviewer.learningPoints = (reviewer.learningPoints || 0) + 50;
        saveToStorage('users', this.users);
      }
    }

    saveToStorage('peer_reviews', this.peerReviews);
    return newReview;
  }

  // --- Notifications ---
  public getNotifications(userId: string): AppNotification[] {
    return this.notifications.filter(n => n.userId === userId || n.userId === 'all');
  }

  public markNotificationAsRead(id: string): AppNotification | undefined {
    const notif = this.notifications.find(n => n._id === id);
    if (notif) {
      notif.isRead = true;
      saveToStorage('notifications', this.notifications);
    }
    return notif;
  }

  public markAllNotificationsAsRead(userId: string): void {
    this.notifications.forEach(n => {
      if (n.userId === userId || n.userId === 'all') {
        n.isRead = true;
      }
    });
    saveToStorage('notifications', this.notifications);
  }

  // --- Reset to Demo Data ---
  public resetToDefaults(): void {
    this.users = [...INITIAL_USERS];
    this.courses = [...INITIAL_COURSES];
    this.quizzes = [...INITIAL_QUIZZES];
    this.quizAttempts = [];
    this.assignments = [...INITIAL_ASSIGNMENTS];
    this.submissions = [...INITIAL_SUBMISSIONS];
    this.peerReviews = [...INITIAL_PEER_REVIEWS];
    this.progress = [...INITIAL_PROGRESS];
    this.notifications = [...INITIAL_NOTIFICATIONS];

    saveToStorage('users', this.users);
    saveToStorage('courses', this.courses);
    saveToStorage('quizzes', this.quizzes);
    saveToStorage('quiz_attempts', this.quizAttempts);
    saveToStorage('assignments', this.assignments);
    saveToStorage('submissions', this.submissions);
    saveToStorage('peer_reviews', this.peerReviews);
    saveToStorage('progress', this.progress);
    saveToStorage('notifications', this.notifications);
  }
}

export const db = new DatabaseStore();
