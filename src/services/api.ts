import { db } from './db';
import {
  User,
  Course,
  Quiz,
  QuizAttempt,
  Assignment,
  AssignmentSubmission,
  StudentProgress,
  PeerReview,
  AppNotification,
} from '../types';

// Helper to simulate realistic network delay
const delay = (ms: number = 75) => new Promise(resolve => setTimeout(resolve, ms));

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const api = {
  // Auth
  async login(email: string): Promise<ApiResponse<{ user: User; token: string }>> {
    const start = performance.now();
    await delay(120);
    const user = db.getUserByEmail(email);
    if (!user) {
      db.logApiCall('POST', '/api/auth/login', 401, Math.round(performance.now() - start), { email }, { error: 'Invalid credentials' });
      return { success: false, error: 'User not found with this email' };
    }
    const token = `jwt_mock_${user._id}_${Date.now()}`;
    db.logApiCall('POST', '/api/auth/login', 200, Math.round(performance.now() - start), { email }, { success: true, token, user: { _id: user._id, role: user.role } });
    return { success: true, data: { user, token } };
  },

  async register(data: { name: string; email: string; role: 'student' | 'instructor' }): Promise<ApiResponse<{ user: User; token: string }>> {
    const start = performance.now();
    await delay(150);
    const existing = db.getUserByEmail(data.email);
    if (existing) {
      db.logApiCall('POST', '/api/auth/register', 400, Math.round(performance.now() - start), data, { error: 'Email already exists' });
      return { success: false, error: 'A user with this email address already exists.' };
    }
    const user = db.createUser({
      name: data.name,
      email: data.email,
      role: data.role,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      title: data.role === 'instructor' ? 'Course Instructor' : 'Enrolled Student',
      bio: 'Lifelong learner on the MERN LMS platform.',
    });
    const token = `jwt_mock_${user._id}_${Date.now()}`;
    db.logApiCall('POST', '/api/auth/register', 201, Math.round(performance.now() - start), data, { success: true, user: { _id: user._id, role: user.role } });
    return { success: true, data: { user, token } };
  },

  async getCurrentUser(userId: string): Promise<ApiResponse<User>> {
    const start = performance.now();
    await delay(40);
    const user = db.getUserById(userId);
    if (!user) {
      db.logApiCall('GET', '/api/auth/me', 404, Math.round(performance.now() - start), null, { error: 'Not found' });
      return { success: false, error: 'User not found' };
    }
    db.logApiCall('GET', '/api/auth/me', 200, Math.round(performance.now() - start), null, { user: { _id: user._id, name: user.name } });
    return { success: true, data: user };
  },

  // Courses
  async getCourses(filters?: { category?: string; level?: string; search?: string }): Promise<ApiResponse<Course[]>> {
    const start = performance.now();
    await delay(80);
    let courses = db.getCourses();

    if (filters?.category && filters.category !== 'All') {
      courses = courses.filter(c => c.category === filters.category);
    }
    if (filters?.level && filters.level !== 'All') {
      courses = courses.filter(c => c.level === filters.level);
    }
    if (filters?.search?.trim()) {
      const q = filters.search.toLowerCase();
      courses = courses.filter(
        c =>
          c.title.toLowerCase().includes(q) ||
          c.shortDescription.toLowerCase().includes(q) ||
          c.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    db.logApiCall('GET', '/api/courses', 200, Math.round(performance.now() - start), filters, { count: courses.length });
    return { success: true, data: courses };
  },

  async getCourseById(id: string): Promise<ApiResponse<Course>> {
    const start = performance.now();
    await delay(60);
    const course = db.getCourseById(id);
    if (!course) {
      db.logApiCall('GET', `/api/courses/${id}`, 404, Math.round(performance.now() - start), null, { error: 'Course not found' });
      return { success: false, error: 'Course not found' };
    }
    db.logApiCall('GET', `/api/courses/${id}`, 200, Math.round(performance.now() - start), null, { course: { _id: course._id, title: course.title } });
    return { success: true, data: course };
  },

  async createCourse(courseData: Parameters<typeof db.createCourse>[0]): Promise<ApiResponse<Course>> {
    const start = performance.now();
    await delay(140);
    const newCourse = db.createCourse(courseData);
    db.logApiCall('POST', '/api/courses', 201, Math.round(performance.now() - start), { title: courseData.title }, { _id: newCourse._id });
    return { success: true, data: newCourse };
  },

  async updateCourse(id: string, updates: Partial<Course>): Promise<ApiResponse<Course>> {
    const start = performance.now();
    await delay(100);
    const updated = db.updateCourse(id, updates);
    if (!updated) {
      db.logApiCall('PUT', `/api/courses/${id}`, 404, Math.round(performance.now() - start), updates, { error: 'Not found' });
      return { success: false, error: 'Course not found' };
    }
    db.logApiCall('PUT', `/api/courses/${id}`, 200, Math.round(performance.now() - start), updates, { success: true });
    return { success: true, data: updated };
  },

  async deleteCourse(id: string): Promise<ApiResponse<boolean>> {
    const start = performance.now();
    await delay(90);
    const success = db.deleteCourse(id);
    db.logApiCall('DELETE', `/api/courses/${id}`, success ? 200 : 404, Math.round(performance.now() - start), null, { success });
    return { success };
  },

  // Enrollments & Progress
  async getStudentProgress(userId: string, courseId: string): Promise<ApiResponse<StudentProgress>> {
    const start = performance.now();
    await delay(50);
    const progress = db.getProgress(userId, courseId);
    db.logApiCall('GET', `/api/courses/${courseId}/progress`, 200, Math.round(performance.now() - start), { userId }, progress || null);
    return { success: true, data: progress };
  },

  async getAllUserProgress(userId: string): Promise<ApiResponse<StudentProgress[]>> {
    const start = performance.now();
    await delay(70);
    const list = db.getAllUserProgress(userId);
    db.logApiCall('GET', `/api/users/${userId}/progress`, 200, Math.round(performance.now() - start), null, { count: list.length });
    return { success: true, data: list };
  },

  async enrollInCourse(userId: string, courseId: string): Promise<ApiResponse<StudentProgress>> {
    const start = performance.now();
    await delay(110);
    const progress = db.enrollInCourse(userId, courseId);
    db.logApiCall('POST', `/api/courses/${courseId}/enroll`, 201, Math.round(performance.now() - start), { userId }, { progressId: progress._id });
    return { success: true, data: progress };
  },

  async toggleLesson(userId: string, courseId: string, lessonId: string): Promise<ApiResponse<StudentProgress>> {
    const start = performance.now();
    await delay(90);
    const updated = db.toggleLessonCompletion(userId, courseId, lessonId);
    db.logApiCall('PUT', `/api/courses/${courseId}/lessons/${lessonId}/complete`, 200, Math.round(performance.now() - start), { userId }, {
      completionPercentage: updated.completionPercentage,
      certificateIssued: updated.certificateIssued,
    });
    return { success: true, data: updated };
  },

  // Quizzes
  async getCourseQuizzes(courseId: string): Promise<ApiResponse<Quiz[]>> {
    const start = performance.now();
    await delay(60);
    const quizzes = db.getQuizzesByCourse(courseId);
    db.logApiCall('GET', `/api/courses/${courseId}/quizzes`, 200, Math.round(performance.now() - start), null, { count: quizzes.length });
    return { success: true, data: quizzes };
  },

  async getQuizById(id: string): Promise<ApiResponse<Quiz>> {
    const start = performance.now();
    await delay(50);
    const quiz = db.getQuizById(id);
    if (!quiz) {
      db.logApiCall('GET', `/api/quizzes/${id}`, 404, Math.round(performance.now() - start), null, { error: 'Quiz not found' });
      return { success: false, error: 'Quiz not found' };
    }
    db.logApiCall('GET', `/api/quizzes/${id}`, 200, Math.round(performance.now() - start), null, { title: quiz.title, questionsCount: quiz.questions.length });
    return { success: true, data: quiz };
  },

  async submitQuizAttempt(attemptData: Parameters<typeof db.recordQuizAttempt>[0]): Promise<ApiResponse<QuizAttempt>> {
    const start = performance.now();
    await delay(120);
    const attempt = db.recordQuizAttempt(attemptData);
    db.logApiCall('POST', `/api/quizzes/${attemptData.quizId}/attempts`, 201, Math.round(performance.now() - start), {
      userId: attemptData.userId,
      answersCount: attemptData.answers.length,
    }, {
      score: attempt.score,
      passed: attempt.passed,
    });
    return { success: true, data: attempt };
  },

  async getUserQuizAttempts(userId: string, quizId?: string): Promise<ApiResponse<QuizAttempt[]>> {
    const start = performance.now();
    await delay(50);
    const attempts = db.getQuizAttempts(userId, quizId);
    db.logApiCall('GET', `/api/users/${userId}/quiz-attempts`, 200, Math.round(performance.now() - start), { quizId }, { count: attempts.length });
    return { success: true, data: attempts };
  },

  // Assignments
  async getAssignments(courseId?: string): Promise<ApiResponse<Assignment[]>> {
    const start = performance.now();
    await delay(60);
    const list = courseId ? db.getAssignmentsByCourse(courseId) : db.getAllAssignments();
    db.logApiCall('GET', '/api/assignments', 200, Math.round(performance.now() - start), { courseId }, { count: list.length });
    return { success: true, data: list };
  },

  async getAssignmentById(id: string): Promise<ApiResponse<Assignment>> {
    const start = performance.now();
    await delay(50);
    const asg = db.getAssignmentById(id);
    if (!asg) {
      db.logApiCall('GET', `/api/assignments/${id}`, 404, Math.round(performance.now() - start), null, { error: 'Assignment not found' });
      return { success: false, error: 'Assignment not found' };
    }
    db.logApiCall('GET', `/api/assignments/${id}`, 200, Math.round(performance.now() - start), null, { title: asg.title });
    return { success: true, data: asg };
  },

  async getSubmissions(assignmentId?: string, studentId?: string): Promise<ApiResponse<AssignmentSubmission[]>> {
    const start = performance.now();
    await delay(60);
    const subs = db.getSubmissions(assignmentId, studentId);
    db.logApiCall('GET', '/api/submissions', 200, Math.round(performance.now() - start), { assignmentId, studentId }, { count: subs.length });
    return { success: true, data: subs };
  },

  async submitAssignment(data: Parameters<typeof db.submitAssignment>[0]): Promise<ApiResponse<AssignmentSubmission>> {
    const start = performance.now();
    await delay(160);
    const sub = db.submitAssignment(data);
    db.logApiCall('POST', `/api/assignments/${data.assignmentId}/submissions`, 201, Math.round(performance.now() - start), {
      studentId: data.studentId,
      githubUrl: data.githubUrl,
    }, {
      submissionId: sub._id,
      status: sub.status,
    });
    return { success: true, data: sub };
  },

  async gradeSubmission(submissionId: string, grade: number, feedback: string, instructorName: string): Promise<ApiResponse<AssignmentSubmission>> {
    const start = performance.now();
    await delay(130);
    const graded = db.gradeSubmission(submissionId, grade, feedback, instructorName);
    if (!graded) {
      db.logApiCall('PUT', `/api/submissions/${submissionId}/grade`, 404, Math.round(performance.now() - start), { grade }, { error: 'Not found' });
      return { success: false, error: 'Submission not found' };
    }
    db.logApiCall('PUT', `/api/submissions/${submissionId}/grade`, 200, Math.round(performance.now() - start), { grade, feedback }, { status: 'graded', grade });
    return { success: true, data: graded };
  },

  // Peer Reviews
  async getPeerReviews(submissionId?: string, reviewerId?: string): Promise<ApiResponse<PeerReview[]>> {
    const start = performance.now();
    await delay(50);
    const reviews = db.getPeerReviews(submissionId, reviewerId);
    db.logApiCall('GET', '/api/peer-reviews', 200, Math.round(performance.now() - start), { submissionId, reviewerId }, { count: reviews.length });
    return { success: true, data: reviews };
  },

  async submitPeerReview(data: Parameters<typeof db.createPeerReview>[0]): Promise<ApiResponse<PeerReview>> {
    const start = performance.now();
    await delay(120);
    const review = db.createPeerReview(data);
    db.logApiCall('POST', `/api/submissions/${data.submissionId}/peer-reviews`, 201, Math.round(performance.now() - start), {
      reviewerId: data.reviewerId,
      scoresCount: data.scores.length,
      totalScore: data.totalScore,
    }, {
      reviewId: review._id,
      submittedAt: review.submittedAt,
    });
    return { success: true, data: review };
  },

  // Notifications
  async getNotifications(userId: string): Promise<ApiResponse<AppNotification[]>> {
    const start = performance.now();
    await delay(40);
    const notifs = db.getNotifications(userId);
    db.logApiCall('GET', `/api/users/${userId}/notifications`, 200, Math.round(performance.now() - start), null, { count: notifs.length });
    return { success: true, data: notifs };
  },

  async markNotificationAsRead(id: string): Promise<ApiResponse<AppNotification>> {
    const start = performance.now();
    await delay(30);
    const updated = db.markNotificationAsRead(id);
    if (!updated) {
      return { success: false, error: 'Notification not found' };
    }
    db.logApiCall('PUT', `/api/notifications/${id}/read`, 200, Math.round(performance.now() - start), null, { isRead: true });
    return { success: true, data: updated };
  },

  async markAllNotificationsAsRead(userId: string): Promise<ApiResponse<boolean>> {
    const start = performance.now();
    await delay(50);
    db.markAllNotificationsAsRead(userId);
    db.logApiCall('PUT', `/api/users/${userId}/notifications/read-all`, 200, Math.round(performance.now() - start), null, { success: true });
    return { success: true, data: true };
  },
};
