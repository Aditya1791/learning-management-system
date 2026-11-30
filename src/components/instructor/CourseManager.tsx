import React, { useState, useEffect } from 'react';
import { Course, Module, Lesson } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Plus,
  Trash2,
  Edit2,
  BookOpen,
  Check,
  AlertTriangle,
  FolderPlus,
  Save,
  Eye,
  Lock,
} from 'lucide-react';

interface CourseManagerProps {
  onOpenCourse: (courseId: string) => void;
}

export const CourseManager: React.FC<CourseManagerProps> = ({ onOpenCourse }) => {
  const { currentUser, setRole } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState<string>('');
  const [shortDescription, setShortDescription] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<Course['category']>('Full-Stack');
  const [level, setLevel] = useState<Course['level']>('Intermediate');
  const [durationHours, setDurationHours] = useState<number>(24);
  const [modules, setModules] = useState<Module[]>([]);

  const isInstructorOrAdmin = currentUser.role === 'instructor' || currentUser.role === 'admin';

  const loadCourses = async () => {
    setLoading(true);
    const res = await api.getCourses();
    if (res.success && res.data) {
      setCourses(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleStartCreate = () => {
    setIsCreatingNew(true);
    setEditingCourse(null);
    setTitle('');
    setShortDescription('');
    setDescription('');
    setCategory('Full-Stack');
    setLevel('Intermediate');
    setDurationHours(20);
    setModules([
      {
        _id: 'mod_' + Date.now().toString(36),
        title: '01. Foundational Architecture & Setup',
        description: 'Module overview and initial development environment bootstrap.',
        order: 1,
        lessons: [
          {
            _id: 'les_' + Date.now().toString(36),
            title: 'Welcome to the Course & Core Objectives',
            durationMinutes: 15,
            type: 'reading',
            content: 'Detailed orientation notes and prerequisites.',
          },
        ],
      },
    ]);
  };

  const handleStartEdit = (course: Course) => {
    setEditingCourse(course);
    setIsCreatingNew(false);
    setTitle(course.title);
    setShortDescription(course.shortDescription);
    setDescription(course.description);
    setCategory(course.category);
    setLevel(course.level);
    setDurationHours(course.durationHours);
    setModules(JSON.parse(JSON.stringify(course.modules)));
  };

  const handleAddModule = () => {
    const newMod: Module = {
      _id: 'mod_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      title: `${modules.length + 1}. New Learning Module`,
      description: 'Comprehensive concepts and applied lessons.',
      order: modules.length + 1,
      lessons: [
        {
          _id: 'les_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
          title: 'Introduction & Key Principles',
          durationMinutes: 20,
          type: 'reading',
          content: 'Detailed lesson documentation and examples.',
        },
      ],
    };
    setModules([...modules, newMod]);
  };

  const handleAddLesson = (moduleIndex: number) => {
    const updated = [...modules];
    updated[moduleIndex].lessons.push({
      _id: 'les_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      title: 'Applied Engineering Lab',
      durationMinutes: 25,
      type: 'code',
      content: 'Hands-on coding exercise.',
      initialCode: '// Write your code implementation here\nconsole.log("Ready!");',
    });
    setModules(updated);
  };

  const handleRemoveLesson = (moduleIndex: number, lessonIndex: number) => {
    const updated = [...modules];
    updated[moduleIndex].lessons.splice(lessonIndex, 1);
    setModules(updated);
  };

  const handleRemoveModule = (moduleIndex: number) => {
    const updated = [...modules];
    updated.splice(moduleIndex, 1);
    setModules(updated);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (isCreatingNew) {
      const res = await api.createCourse({
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        shortDescription,
        description,
        category,
        level,
        thumbnail: '/src/assets/images/course_fullstack_mern_1794402483384.jpg',
        instructorId: currentUser._id,
        instructor: {
          _id: currentUser._id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          title: currentUser.title || 'Course Instructor',
        },
        durationHours,
        modules,
        tags: [category, level, 'MERN Stack'],
        isPublished: true,
      });

      if (res.success && res.data) {
        setCourses([res.data, ...courses]);
        setSaveMessage('Course successfully created and published in MongoDB!');
        setIsCreatingNew(false);
        setEditingCourse(null);
      }
    } else if (editingCourse) {
      const res = await api.updateCourse(editingCourse._id, {
        title,
        shortDescription,
        description,
        category,
        level,
        durationHours,
        modules,
      });

      if (res.success && res.data) {
        setCourses(courses.map(c => (c._id === editingCourse._id ? res.data! : c)));
        setSaveMessage('Course syllabus successfully updated in MongoDB!');
        setEditingCourse(null);
      }
    }

    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course from the database?')) return;
    const res = await api.deleteCourse(courseId);
    if (res.success) {
      setCourses(courses.filter(c => c._id !== courseId));
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase mb-1">
            Instructor & Studio Administration
          </p>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Course Management Studio
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Design curricula, author modular syllabi, and publish course updates to MongoDB.
          </p>
        </div>

        {isInstructorOrAdmin ? (
          <button
            onClick={handleStartCreate}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Course</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Current role: <strong>Student</strong> (Read-only access)</span>
            <button
              onClick={() => setRole('instructor')}
              className="ml-2 font-bold underline hover:text-amber-950 cursor-pointer"
            >
              Switch to Instructor
            </button>
          </div>
        )}
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-lg border border-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Editor Modal / Drawer */}
      {(isCreatingNew || editingCourse) && (
        <div className="bg-white rounded-xl border border-slate-300 p-6 shadow-md space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isCreatingNew ? 'Create New Course' : `Edit: ${editingCourse?.title}`}
              </h2>
              <p className="text-xs text-slate-500">
                Configure course properties and modular curriculum structure.
              </p>
            </div>
            <button
              onClick={() => {
                setIsCreatingNew(false);
                setEditingCourse(null);
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSaveCourse} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Node.js & Redis Caching"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Short One-Line Summary *
                </label>
                <input
                  type="text"
                  required
                  placeholder="High-impact 1-sentence descriptor"
                  value={shortDescription}
                  onChange={e => setShortDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Full-Stack">Full-Stack</option>
                  <option value="AI & Data">AI & Data</option>
                  <option value="Cloud & DevOps">Cloud & DevOps</option>
                  <option value="Design & UX">Design & UX</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Level
                  </label>
                  <select
                    value={level}
                    onChange={e => setLevel(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Duration (Hours)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={durationHours}
                    onChange={e => setDurationHours(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Full Curriculum Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="In-depth explanation of course competencies, outcomes, and prerequisites..."
                className="w-full p-3 text-xs border border-slate-200 rounded-lg leading-relaxed"
              />
            </div>

            {/* Modules Builder */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Course Modules & Lessons ({modules.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Construct sequential chapters and specify lesson formats.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddModule}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>Add Module</span>
                </button>
              </div>

              <div className="space-y-4">
                {modules.map((mod, modIdx) => (
                  <div
                    key={mod._id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={mod.title}
                        onChange={e => {
                          const updated = [...modules];
                          updated[modIdx].title = e.target.value;
                          setModules(updated);
                        }}
                        className="text-xs font-bold text-slate-900 bg-white px-2.5 py-1.5 rounded border border-slate-200 flex-1"
                        placeholder="Module title"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveModule(modIdx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
                        title="Delete module"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Lessons inside module */}
                    <div className="space-y-2 pl-3 border-l-2 border-slate-200">
                      {mod.lessons.map((les, lesIdx) => (
                        <div
                          key={les._id}
                          className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200 text-xs"
                        >
                          <input
                            type="text"
                            value={les.title}
                            onChange={e => {
                              const updated = [...modules];
                              updated[modIdx].lessons[lesIdx].title = e.target.value;
                              setModules(updated);
                            }}
                            className="flex-1 text-xs font-medium text-slate-800 border-none focus:outline-none"
                            placeholder="Lesson title"
                          />
                          <select
                            value={les.type}
                            onChange={e => {
                              const updated = [...modules];
                              updated[modIdx].lessons[lesIdx].type = e.target.value as any;
                              setModules(updated);
                            }}
                            className="text-[11px] bg-slate-50 px-2 py-1 rounded border border-slate-200"
                          >
                            <option value="reading">Reading</option>
                            <option value="code">Code Lab</option>
                            <option value="video">Video</option>
                          </select>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {les.durationMinutes}m
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveLesson(modIdx, lesIdx)}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => handleAddLesson(modIdx)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 pt-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Lesson to Module</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsCreatingNew(false);
                  setEditingCourse(null);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save and Commit to MongoDB</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Courses List Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Published Courses Roster ({courses.length})
          </h2>
          <span className="text-xs text-slate-500 font-mono">REST Collection: db.courses</span>
        </div>

        <div className="divide-y divide-slate-100">
          {courses.map(course => (
            <div
              key={course._id}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
            >
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-20 h-14 rounded-lg object-cover bg-slate-100 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-slate-900">{course.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{course.modules.length} modules</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{course.enrolledStudentsCount} students</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                    {course.shortDescription}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onOpenCourse(course._id)}
                  className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title="Preview Course Classroom"
                >
                  <Eye className="w-4 h-4" />
                </button>

                {isInstructorOrAdmin && (
                  <>
                    <button
                      onClick={() => handleStartEdit(course)}
                      className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Edit Syllabus"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course._id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
