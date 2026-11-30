import React, { useState, useEffect } from 'react';
import { Course, StudentProgress } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Search, BookOpen, Clock, Users, Star, ArrowRight, CheckCircle2, Play } from 'lucide-react';

interface CourseCatalogProps {
  onOpenCourse: (courseId: string) => void;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({ onOpenCourse }) => {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, StudentProgress>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCourseDetail, setSelectedCourseDetail] = useState<Course | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [enrollingCourseId, setEnrollingCourseId] = useState<string | null>(null);

  const categories = ['All', 'Full-Stack', 'AI & Data', 'Cloud & DevOps', 'Design & UX'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const loadData = async () => {
    setLoading(true);
    const res = await api.getCourses({
      category: selectedCategory,
      level: selectedLevel,
      search: searchQuery,
    });
    if (res.success && res.data) {
      setCourses(res.data);
    }
    const progRes = await api.getAllUserProgress(currentUser._id);
    if (progRes.success && progRes.data) {
      const pMap: Record<string, StudentProgress> = {};
      progRes.data.forEach(p => {
        pMap[p.courseId] = p;
      });
      setProgressMap(pMap);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [selectedCategory, selectedLevel, currentUser._id]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleEnroll = async (e: React.MouseEvent, courseId: string) => {
    e.stopPropagation();
    setEnrollingCourseId(courseId);
    const res = await api.enrollInCourse(currentUser._id, courseId);
    if (res.success && res.data) {
      setProgressMap(prev => ({ ...prev, [courseId]: res.data! }));
      onOpenCourse(courseId);
    }
    setEnrollingCourseId(null);
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header Section */}
      <div className="border-b border-slate-200 pb-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase mb-2">
            Curriculum & Programs
          </p>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
            Production-Grade Full-Stack Curriculum
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Gain verified mastery across the complete MERN architecture, distributed cloud deployments,
            and autonomous AI engineering with hands-on labs and graded assessments.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Level Filter & Search Box */}
          <div className="flex items-center gap-3">
            <select
              value={selectedLevel}
              onChange={e => setSelectedLevel(e.target.value)}
              className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2 cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option value="All">All Skill Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
              <input
                type="text"
                placeholder="Search topics, skills..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            </form>
          </div>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
          <p className="mt-3 text-xs text-slate-500 font-medium">Querying MongoDB Course Documents...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-xl border border-slate-200">
          <p className="text-sm font-semibold text-slate-800">No courses found</p>
          <p className="text-xs text-slate-500 mt-1">Try resetting your filters or search keywords.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {courses.map(course => {
            const progress = progressMap[course._id];
            const isEnrolled = !!progress;
            const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);

            return (
              <div
                key={course._id}
                onClick={() => setSelectedCourseDetail(course)}
                className="group bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-all shadow-xs flex flex-col cursor-pointer overflow-hidden"
              >
                {/* Course Thumbnail */}
                <div className="relative aspect-16/9 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  
                  {/* Clean unboxed metadata overlay on scrim */}
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{course.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.level}</span>
                    </div>
                    <div className="flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{course.durationHours}h</span>
                    </div>
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Unboxed metadata kicker */}
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span>{course.modules.length} Modules</span>
                      <span aria-hidden="true">·</span>
                      <span>{totalLessons} Lessons</span>
                      <span aria-hidden="true">·</span>
                      <span className="flex items-center gap-1 text-amber-700 font-medium">
                        <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                        <span className="font-mono tabular-nums">{course.rating}</span>
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
                      {course.title}
                    </h2>

                    <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {course.shortDescription}
                    </p>

                    {/* Brief, descriptive, understandable core subjects */}
                    {course.keySubjects && course.keySubjects.length > 0 && (
                      <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Core Subjects Covered
                        </p>
                        <div className="space-y-1">
                          {course.keySubjects.slice(0, 3).map((sub, i) => (
                            <div key={i} className="flex items-baseline gap-1.5 text-[11px] leading-tight">
                              <span className="font-semibold text-slate-900 shrink-0">{sub.name}:</span>
                              <span className="text-slate-500 truncate">{sub.summary}</span>
                            </div>
                          ))}
                          {course.keySubjects.length > 3 && (
                            <span className="text-[10px] text-indigo-600 font-semibold block pt-0.5">
                              +{course.keySubjects.length - 3} more subjects in syllabus
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Tech tags */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {course.tags.map(t => (
                        <span
                          key={t}
                          className="px-2 py-0.5 text-[11px] font-mono text-slate-600 bg-slate-100 rounded"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer & Actions */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={course.instructor.avatar}
                        alt={course.instructor.name}
                        className="w-6 h-6 rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-xs text-slate-600 truncate">
                        {course.instructor.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isEnrolled ? (
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            onOpenCourse(course._id);
                          }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Resume ({progress.completionPercentage}%)</span>
                        </button>
                      ) : (
                        <button
                          disabled={enrollingCourseId === course._id}
                          onClick={e => handleEnroll(e, course._id)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{enrollingCourseId === course._id ? 'Enrolling...' : 'Enroll Free'}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Course Detail Syllabus Drawer / Modal */}
      {selectedCourseDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200">
            {/* Header */}
            <div className="relative aspect-16/9 max-h-56 w-full bg-slate-900 overflow-hidden shrink-0">
              <img
                src={selectedCourseDetail.thumbnail}
                alt={selectedCourseDetail.title}
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <div className="flex items-center gap-2 text-xs text-slate-300 mb-1">
                  <span>{selectedCourseDetail.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedCourseDetail.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedCourseDetail.durationHours} Total Hours</span>
                </div>
                <h3 className="text-xl font-bold text-white text-balance">
                  {selectedCourseDetail.title}
                </h3>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Course Overview
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedCourseDetail.description}
                </p>
              </div>

              {/* Core Subjects Breakdown */}
              {selectedCourseDetail.keySubjects && selectedCourseDetail.keySubjects.length > 0 && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                    Core Subjects & Understandable Scope
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedCourseDetail.keySubjects.map((sub, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-white border border-slate-200/80">
                        <div className="font-bold text-xs text-slate-900">{sub.name}</div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{sub.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Instructor */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-4">
                <img
                  src={selectedCourseDetail.instructor.avatar}
                  alt={selectedCourseDetail.instructor.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {selectedCourseDetail.instructor.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {selectedCourseDetail.instructor.title}
                  </p>
                </div>
              </div>

              {/* Syllabus Breakdown */}
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Curriculum Modules ({selectedCourseDetail.modules.length})
                </h4>
                <div className="space-y-3">
                  {selectedCourseDetail.modules.map((mod, i) => (
                    <div
                      key={mod._id}
                      className="border border-slate-200 rounded-lg p-4 bg-white"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-slate-900">
                          {mod.title}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {mod.lessons.length} lessons
                        </span>
                      </div>

                      {mod.subjects && mod.subjects.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap mb-2 text-[10px] text-indigo-700">
                          <span className="font-semibold text-slate-500">Subjects:</span>
                          <span>{mod.subjects.join(' · ')}</span>
                        </div>
                      )}

                      <p className="text-[11px] text-slate-600 mb-3">
                        {mod.description}
                      </p>
                      <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
                        {mod.lessons.map(lesson => (
                          <div
                            key={lesson._id}
                            className="flex items-center justify-between text-xs text-slate-700 py-1"
                          >
                            <span className="flex items-center gap-2">
                              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                              <span className="truncate max-w-sm">{lesson.title}</span>
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                              {lesson.durationMinutes}m
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setSelectedCourseDetail(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Close
              </button>

              <button
                onClick={e => {
                  handleEnroll(e, selectedCourseDetail._id);
                  setSelectedCourseDetail(null);
                }}
                className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Enroll and Open Classroom
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
