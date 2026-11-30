import React, { useState, useEffect } from 'react';
import { Course, Lesson, StudentProgress, Quiz, Assignment } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  Code2,
  FileQuestion,
  FileText,
  Clock,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

interface ClassroomPlayerProps {
  courseId: string;
  onBack: () => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenAssignment: (assignmentId: string) => void;
}

export const ClassroomPlayer: React.FC<ClassroomPlayerProps> = ({
  courseId,
  onBack,
  onOpenQuiz,
  onOpenAssignment,
}) => {
  const { currentUser } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Video state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(30); // percent

  // Code editor state
  const [codeContent, setCodeContent] = useState<string>('');
  const [codeOutput, setCodeOutput] = useState<string>('');
  const [codeRunning, setCodeRunning] = useState<boolean>(false);

  useEffect(() => {
    const fetchCourseData = async () => {
      setLoading(true);
      const cRes = await api.getCourseById(courseId);
      if (cRes.success && cRes.data) {
        setCourse(cRes.data);
      }

      let pRes = await api.getStudentProgress(currentUser._id, courseId);
      if (!pRes.data) {
        // Auto-enroll if not enrolled
        pRes = await api.enrollInCourse(currentUser._id, courseId);
      }
      setProgress(pRes.data || null);

      // Select active lesson
      if (cRes.data) {
        const allLessons = cRes.data.modules.flatMap(m => m.lessons);
        const targetLesson =
          allLessons.find(l => l._id === pRes.data?.currentLessonId) ||
          allLessons[0];
        if (targetLesson) {
          setCurrentLesson(targetLesson);
          if (targetLesson.initialCode) {
            setCodeContent(targetLesson.initialCode);
          }
        }
      }

      // Fetch assessments
      const qRes = await api.getCourseQuizzes(courseId);
      if (qRes.success && qRes.data) setQuizzes(qRes.data);

      const aRes = await api.getAssignments(courseId);
      if (aRes.success && aRes.data) setAssignments(aRes.data);

      setLoading(false);
    };

    fetchCourseData();
  }, [courseId, currentUser._id]);

  const selectLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    if (lesson.initialCode) {
      setCodeContent(lesson.initialCode);
      setCodeOutput('');
    }
    setIsPlaying(false);
  };

  const handleToggleComplete = async () => {
    if (!currentLesson || !course) return;
    const res = await api.toggleLesson(currentUser._id, course._id, currentLesson._id);
    if (res.success && res.data) {
      setProgress(res.data);
    }
  };

  const handleRunCode = () => {
    setCodeRunning(true);
    setCodeOutput('');
    try {
      // Capture console logs safely
      const logs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
        error: (...args: any[]) => logs.push('[ERROR] ' + args.join(' ')),
        warn: (...args: any[]) => logs.push('[WARN] ' + args.join(' ')),
      };

      // Simple mock evaluation
      const runner = new Function('console', codeContent);
      runner(customConsole);

      setCodeOutput(logs.join('\n') || 'Program executed successfully with no output.');
    } catch (err: any) {
      setCodeOutput(`Runtime Exception: ${err.message}`);
    } finally {
      setCodeRunning(false);
    }
  };

  if (loading || !course) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
        <p className="mt-3 text-xs text-slate-500 font-medium">Loading Course Classroom...</p>
      </div>
    );
  }

  const allLessons = course.modules.flatMap(m => m.lessons);
  const currentIndex = allLessons.findIndex(l => l._id === currentLesson?._id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;
  const isLessonCompleted = currentLesson ? progress?.completedLessonIds.includes(currentLesson._id) : false;
  const activeModule = course.modules.find(m =>
    m.lessons.some(l => l._id === currentLesson?._id)
  );

  return (
    <div className="min-h-screen pb-16">
      {/* Top Bar for Classroom Navigation */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Return to Catalog"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 truncate">
                {course.title}
              </h2>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span>Lesson {currentIndex + 1} of {allLessons.length}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{progress?.completionPercentage || 0}% Completed</span>
              </div>
            </div>
          </div>

          {/* Quick Assessment Shortcuts */}
          <div className="flex items-center gap-2 shrink-0">
            {quizzes.length > 0 && (
              <button
                onClick={() => onOpenQuiz(quizzes[0]._id)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileQuestion className="w-3.5 h-3.5 text-indigo-600" />
                <span>Take Module Quiz</span>
              </button>
            )}

            {assignments.length > 0 && (
              <button
                onClick={() => onOpenAssignment(assignments[0]._id)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span>View Assignment</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Two-Zone Classroom Layout */}
      <div className="max-w-7xl mx-auto px-6 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Active Lesson Stage & Content (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {currentLesson && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              {/* Media Player Area depending on lesson type */}
              {currentLesson.type === 'video' ? (
                <div className="relative aspect-16/9 bg-slate-950 flex flex-col justify-between p-4 group">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="bg-slate-800/80 px-2 py-0.5 rounded text-[11px] font-mono">
                      1080p HD Video
                    </span>
                    <span className="font-mono tabular-nums">
                      {currentLesson.durationMinutes}:00
                    </span>
                  </div>

                  {/* Big Play Button Center */}
                  <div className="flex items-center justify-center">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-14 h-14 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-6 h-6 fill-slate-900" />
                      ) : (
                        <Play className="w-6 h-6 fill-slate-900 ml-0.5" />
                      )}
                    </button>
                  </div>

                  {/* Scrim & Transport Controls */}
                  <div className="space-y-2">
                    <div className="w-full bg-slate-700/60 h-1.5 rounded-full overflow-hidden cursor-pointer">
                      <div
                        className="bg-indigo-500 h-full rounded-full"
                        style={{ width: `${isPlaying ? 65 : videoProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="hover:text-white transition-colors cursor-pointer"
                        >
                          {isPlaying ? 'Pause' : 'Play'}
                        </button>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono text-[11px]">1.0x Speed</span>
                      </div>
                      <span className="text-slate-400 text-[11px]">
                        {isPlaying ? 'Streaming lecture audio & slides' : 'Click play to start lesson stream'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : currentLesson.type === 'code' ? (
                <div className="bg-slate-950 border-b border-slate-800 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="flex items-center gap-1.5 font-mono text-slate-300">
                      <Code2 className="w-4 h-4 text-emerald-400" />
                      <span>interactive_sandbox.js</span>
                    </span>
                    <button
                      onClick={handleRunCode}
                      disabled={codeRunning}
                      className="px-3 py-1 text-xs font-semibold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Play className="w-3 h-3 fill-slate-900" />
                      <span>{codeRunning ? 'Running...' : 'Run Code'}</span>
                    </button>
                  </div>

                  {/* Code Editor Area */}
                  <textarea
                    rows={12}
                    value={codeContent}
                    onChange={e => setCodeContent(e.target.value)}
                    className="w-full bg-slate-900 text-slate-100 font-mono text-xs p-3 rounded-lg border border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed resize-none"
                    spellCheck={false}
                  />

                  {/* Execution Output Console */}
                  {codeOutput && (
                    <div className="mt-3 bg-black/60 border border-slate-800 rounded-lg p-3">
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                        Terminal Output
                      </p>
                      <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap">
                        {codeOutput}
                      </pre>
                    </div>
                  )}
                </div>
              ) : null}

              {/* Lesson Body & Text Notes */}
              <div className="p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
                  <div>
                    {activeModule && (
                      <div className="text-[11px] font-semibold text-indigo-700 mb-1.5 flex items-center gap-1.5 flex-wrap">
                        <span>{activeModule.title}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 font-normal">{activeModule.description}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="capitalize">{currentLesson.type} Lesson</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{currentLesson.durationMinutes} Minutes</span>
                    </div>
                    <h1 className="text-xl font-bold text-slate-900">
                      {currentLesson.title}
                    </h1>
                  </div>

                  {/* Completion Action */}
                  <button
                    onClick={handleToggleComplete}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors cursor-pointer shrink-0 ${
                      isLessonCompleted
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle className={`w-4 h-4 ${isLessonCompleted ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>{isLessonCompleted ? 'Completed' : 'Mark Completed'}</span>
                  </button>
                </div>

                {/* Prose Content */}
                <div className="prose prose-slate max-w-none text-xs text-slate-700 leading-relaxed space-y-4">
                  <div className="whitespace-pre-line">
                    {currentLesson.content}
                  </div>
                </div>

                {/* Lesson Navigation Controls (Prev / Next) */}
                <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                  {prevLesson ? (
                    <button
                      onClick={() => selectLesson(prevLesson)}
                      className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous: {prevLesson.title.slice(0, 24)}...</span>
                    </button>
                  ) : <div />}

                  {nextLesson ? (
                    <button
                      onClick={() => selectLesson(nextLesson)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Next Lesson</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => quizzes[0] && onOpenQuiz(quizzes[0]._id)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Complete Course & Take Quiz</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Curriculum Navigation Drawer (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Course Syllabus
              </h3>
              <span className="text-xs font-mono font-medium text-slate-700 tabular-nums">
                {progress?.completedLessonIds.length || 0} / {allLessons.length} done
              </span>
            </div>

            {/* Overall Progress Bar */}
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-6">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progress?.completionPercentage || 0}%` }}
              />
            </div>

            {/* Modules and Lessons list */}
            <div className="space-y-4">
              {course.modules.map((mod, modIdx) => (
                <div key={mod._id} className="border border-slate-200/80 rounded-lg overflow-hidden">
                  <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200/80">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800">
                        {mod.title}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {mod.lessons.length} lessons
                      </span>
                    </div>
                    {mod.description && (
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                        {mod.description}
                      </p>
                    )}
                    {mod.subjects && mod.subjects.length > 0 && (
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-indigo-700 font-medium flex-wrap">
                        <span className="text-slate-500">Subjects:</span>
                        <span>{mod.subjects.join(' · ')}</span>
                      </div>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100">
                    {mod.lessons.map(lesson => {
                      const isDone = progress?.completedLessonIds.includes(lesson._id);
                      const isCurrent = currentLesson?._id === lesson._id;

                      return (
                        <button
                          key={lesson._id}
                          onClick={() => selectLesson(lesson)}
                          className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-indigo-50/70 text-indigo-950 font-semibold'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isDone ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </div>

                          <span className="text-[10px] text-slate-500 font-mono shrink-0">
                            {lesson.durationMinutes}m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instructor Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Instructor Profile
            </h4>
            <div className="flex items-center gap-3">
              <img
                src={course.instructor.avatar}
                alt={course.instructor.name}
                className="w-10 h-10 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">{course.instructor.name}</p>
                <p className="text-[11px] text-slate-500">{course.instructor.title}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
