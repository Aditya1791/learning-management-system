import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar, ActiveTab } from './components/layout/Navbar';
import { CourseCatalog } from './components/courses/CourseCatalog';
import { ClassroomPlayer } from './components/classroom/ClassroomPlayer';
import { QuizView } from './components/assessments/QuizView';
import { AssignmentPortal } from './components/assessments/AssignmentPortal';
import { StudentDashboard } from './components/dashboard/StudentDashboard';
import { CourseManager } from './components/instructor/CourseManager';
import { MernInspector } from './components/architecture/MernInspector';

function MainApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('courses');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(null);

  const handleOpenCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    setActiveQuizId(null);
    setActiveAssignmentId(null);
  };

  const handleOpenQuiz = (quizId: string) => {
    setActiveQuizId(quizId);
  };

  const handleOpenAssignment = (assignmentId: string) => {
    setActiveAssignmentId(assignmentId);
    setActiveTab('assignments');
    setActiveCourseId(null);
    setActiveQuizId(null);
  };

  const handleBackToCatalog = () => {
    setActiveCourseId(null);
    setActiveQuizId(null);
  };

  const handleBackToClassroom = () => {
    setActiveQuizId(null);
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setActiveCourseId(null);
    setActiveQuizId(null);
    setActiveAssignmentId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 pt-8">
        {/* If inside active Quiz */}
        {activeQuizId ? (
          <QuizView quizId={activeQuizId} onBack={handleBackToClassroom} />
        ) : activeCourseId ? (
          /* If inside active Course Classroom Player */
          <ClassroomPlayer
            courseId={activeCourseId}
            onBack={handleBackToCatalog}
            onOpenQuiz={handleOpenQuiz}
            onOpenAssignment={handleOpenAssignment}
          />
        ) : (
          /* Main Top-Level Tab Views */
          <>
            {activeTab === 'courses' && (
              <CourseCatalog onOpenCourse={handleOpenCourse} />
            )}

            {activeTab === 'dashboard' && (
              <StudentDashboard
                onOpenCourse={handleOpenCourse}
                onOpenAssessments={() => handleSelectTab('assignments')}
              />
            )}

            {activeTab === 'assignments' && (
              <AssignmentPortal
                initialAssignmentId={activeAssignmentId || undefined}
                onOpenCourse={handleOpenCourse}
              />
            )}

            {activeTab === 'manager' && (
              <CourseManager onOpenCourse={handleOpenCourse} />
            )}

            {activeTab === 'architecture' && <MernInspector />}
          </>
        )}
      </main>

      {/* Quiet Footer adhering to Anti-Slop & Privacy */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            MERN Stack Learning Management System · Production Architecture Reference
          </p>
          <div className="flex items-center gap-6">
            <span>MongoDB Atlas</span>
            <span aria-hidden="true">·</span>
            <span>Express 4.x REST</span>
            <span aria-hidden="true">·</span>
            <span>React 19</span>
            <span aria-hidden="true">·</span>
            <span>Node.js</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
