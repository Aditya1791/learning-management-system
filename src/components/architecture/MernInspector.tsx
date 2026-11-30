import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { ApiLog } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  Database,
  Server,
  Activity,
  Layers,
  Code2,
  ShieldCheck,
  RefreshCw,
  Clock,
  Check,
  Copy,
} from 'lucide-react';

export const MernInspector: React.FC = () => {
  const { currentUser, token } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'traffic' | 'schemas' | 'routes' | 'documents'>('traffic');
  const [logs, setLogs] = useState<ApiLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<ApiLog | null>(null);
  const [activeCollection, setActiveCollection] = useState<string>('courses');
  const [copied, setCopied] = useState<boolean>(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = db.subscribeToLogs(updatedLogs => {
      setLogs([...updatedLogs]);
      if (!selectedLog && updatedLogs.length > 0) {
        setSelectedLog(updatedLogs[0]);
      }
    });
    return unsubscribe;
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetDb = () => {
    if (confirm('Reset simulated MongoDB database to clean initial seed data?')) {
      db.resetToDefaults();
      setResetMessage('Simulated MongoDB Atlas database reset to default records.');
      setTimeout(() => {
        setResetMessage(null);
        window.location.reload();
      }, 1000);
    }
  };

  const getCollectionData = () => {
    switch (activeCollection) {
      case 'users':
        return db.getUsers();
      case 'courses':
        return db.getCourses();
      case 'quizzes':
        return db.getQuizzesByCourse('crs_mern_101');
      case 'assignments':
        return db.getAllAssignments();
      case 'submissions':
        return db.getSubmissions();
      case 'progress':
        return db.getAllUserProgress(currentUser._id);
      default:
        return [];
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase mb-1">
            MERN Stack Architectural Console
          </p>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Full-Stack System Architecture & Runtime Inspector
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Inspect real-time Express HTTP requests, Mongoose document schemas, JWT session tokens, and MongoDB collections.
          </p>
        </div>

        <button
          onClick={handleResetDb}
          className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          <span>Reset Database Records</span>
        </button>
      </div>

      {resetMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-lg border border-emerald-200">
          {resetMessage}
        </div>
      )}

      {/* 4 Architectural Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg max-w-xl">
        <button
          onClick={() => setActiveSubTab('traffic')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeSubTab === 'traffic'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-indigo-500" />
          <span>Live API Traffic ({logs.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('schemas')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeSubTab === 'schemas'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Database className="w-3.5 h-3.5 text-emerald-600" />
          <span>Mongoose Schemas</span>
        </button>

        <button
          onClick={() => setActiveSubTab('routes')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeSubTab === 'routes'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Server className="w-3.5 h-3.5 text-amber-600" />
          <span>Express & RBAC</span>
        </button>

        <button
          onClick={() => setActiveSubTab('documents')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeSubTab === 'documents'
              ? 'bg-white text-slate-900 shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-cyan-600" />
          <span>MongoDB Collections</span>
        </button>
      </div>

      {/* SubTab 1: Live API Traffic Console */}
      {activeSubTab === 'traffic' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Logs List (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>HTTP Traffic Log</span>
              <span className="font-mono text-[11px] text-slate-500">Express 4.x + REST Pipeline</span>
            </div>

            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {logs.map(log => {
                const isSelected = selectedLog?.id === log.id;
                let methodColor = 'bg-slate-100 text-slate-700';
                if (log.method === 'GET') methodColor = 'bg-blue-50 text-blue-700';
                if (log.method === 'POST') methodColor = 'bg-emerald-50 text-emerald-700';
                if (log.method === 'PUT') methodColor = 'bg-amber-50 text-amber-700';
                if (log.method === 'DELETE') methodColor = 'bg-rose-50 text-rose-700';

                return (
                  <button
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className={`w-full text-left p-3 text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-indigo-50/70 border-l-2 border-indigo-600' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${methodColor}`}>
                        {log.method}
                      </span>
                      <span className="font-mono text-slate-900 truncate">{log.endpoint}</span>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-[11px] text-slate-500 shrink-0">
                      <span className={log.status < 300 ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                        {log.status}
                      </span>
                      <span className="tabular-nums">{log.durationMs}ms</span>
                      <span className="text-slate-400 text-[10px]">{log.timestamp}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Log Details Inspector (5 cols) */}
          <div className="lg:col-span-5 bg-slate-950 text-slate-200 rounded-xl border border-slate-800 p-5 shadow-xs font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                Payload Inspector
              </span>
              {selectedLog && (
                <button
                  onClick={() => handleCopy(JSON.stringify(selectedLog, null, 2))}
                  className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px] cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
              )}
            </div>

            {selectedLog ? (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] text-slate-500 uppercase">Endpoint</p>
                  <p className="text-white font-semibold">
                    {selectedLog.method} {selectedLog.endpoint}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-slate-500 uppercase">Headers Simulation</p>
                  <pre className="text-slate-300 text-[11px] bg-slate-900 p-2.5 rounded border border-slate-800">
{`Authorization: Bearer ${token.slice(0, 28)}...
Content-Type: application/json
User-Role: ${currentUser.role}`}
                  </pre>
                </div>

                {selectedLog.requestBody && (
                  <div>
                    <p className="text-[11px] text-slate-500 uppercase">Request Body</p>
                    <pre className="text-emerald-300 text-[11px] bg-slate-900 p-2.5 rounded border border-slate-800 overflow-x-auto max-h-48">
                      {JSON.stringify(selectedLog.requestBody, null, 2)}
                    </pre>
                  </div>
                )}

                <div>
                  <p className="text-[11px] text-slate-500 uppercase">Response Body (Status {selectedLog.status})</p>
                  <pre className="text-indigo-300 text-[11px] bg-slate-900 p-2.5 rounded border border-slate-800 overflow-x-auto max-h-56">
                    {JSON.stringify(selectedLog.responseBody, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <p className="text-slate-500">Select an API call to inspect its payload.</p>
            )}
          </div>
        </div>
      )}

      {/* SubTab 2: Mongoose Schemas */}
      {activeSubTab === 'schemas' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 mb-1">
              Production Mongoose Schema Definitions
            </h2>
            <p className="text-xs text-slate-600 mb-6">
              Review how data models are declared with BSON types, validations, references, and compound indexes.
            </p>

            <div className="space-y-6">
              {/* Course Schema */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 font-mono">models/Course.ts</span>
                  <span className="text-slate-500 font-mono">Collection: courses</span>
                </div>
                <pre className="bg-slate-950 text-slate-200 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
{`const CourseSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Course title required'], trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  category: { type: String, enum: ['Full-Stack', 'AI & Data', 'Cloud & DevOps', 'Design & UX'], required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  modules: [{
    title: { type: String, required: true },
    description: String,
    order: { type: Number, default: 1 },
    lessons: [{
      title: { type: String, required: true },
      durationMinutes: { type: Number, default: 15 },
      type: { type: String, enum: ['video', 'reading', 'code'], default: 'reading' },
      content: { type: String, required: true },
      initialCode: String,
      expectedOutput: String
    }]
  }],
  rating: { type: Number, default: 5.0, min: 1.0, max: 5.0 },
  isPublished: { type: Boolean, default: true, index: true }
}, { timestamps: true });

// Compound text index for catalog search
CourseSchema.index({ title: 'text', shortDescription: 'text', tags: 'text' });`}
                </pre>
              </div>

              {/* Enrollment & Progress Schema */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 font-mono">models/StudentProgress.ts</span>
                  <span className="text-slate-500 font-mono">Collection: student_progress</span>
                </div>
                <pre className="bg-slate-950 text-slate-200 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
{`const StudentProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  completedLessonIds: [{ type: String }],
  currentLessonId: { type: String },
  completionPercentage: { type: Number, min: 0, max: 100, default: 0 },
  certificateIssued: { type: Boolean, default: false }
}, { timestamps: true });

// Idempotent uniqueness: one enrollment progress document per (user, course)
StudentProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 3: Express & RBAC */}
      {activeSubTab === 'routes' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 mb-1">
              Express REST Endpoints & RBAC Middleware Pipeline
            </h2>
            <p className="text-xs text-slate-600 mb-6">
              How controllers, authentication gates, and role verification middleware protect LMS routes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 text-xs">
                <p className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>verifyJwt Middleware</span>
                </p>
                <p className="text-slate-600 mb-2">
                  Extracts Bearer token from <code className="text-slate-900 bg-white px-1 py-0.5 rounded border border-slate-200">req.headers.authorization</code>, verifies HMAC signature with secret, and attaches decoded user to <code className="text-slate-900 bg-white px-1 py-0.5 rounded border border-slate-200">req.user</code>.
                </p>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 text-xs">
                <p className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>requireRole(...roles) Guard</span>
                </p>
                <p className="text-slate-600 mb-2">
                  Checks <code className="text-slate-900 bg-white px-1 py-0.5 rounded border border-slate-200">req.user.role</code>. Returns 403 Forbidden if the authenticated user lacks instructor or admin privileges.
                </p>
              </div>
            </div>

            {/* REST Endpoints Table */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                  <tr>
                    <th className="p-3">HTTP Method</th>
                    <th className="p-3">Endpoint Route</th>
                    <th className="p-3">Required Authorization</th>
                    <th className="p-3">Controller Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  <tr>
                    <td className="p-3 text-blue-700 font-bold">GET</td>
                    <td className="p-3 text-slate-900">/api/courses</td>
                    <td className="p-3 text-slate-500">Public</td>
                    <td className="p-3 text-slate-600">courseController.getAllCourses</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-emerald-700 font-bold">POST</td>
                    <td className="p-3 text-slate-900">/api/courses</td>
                    <td className="p-3 text-amber-700 font-semibold">verifyJwt, requireRole('instructor')</td>
                    <td className="p-3 text-slate-600">courseController.createCourse</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-amber-700 font-bold">PUT</td>
                    <td className="p-3 text-slate-900">/api/courses/:id</td>
                    <td className="p-3 text-amber-700 font-semibold">verifyJwt, requireRole('instructor')</td>
                    <td className="p-3 text-slate-600">courseController.updateCourse</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-emerald-700 font-bold">POST</td>
                    <td className="p-3 text-slate-900">/api/courses/:id/enroll</td>
                    <td className="p-3 text-indigo-700 font-semibold">verifyJwt</td>
                    <td className="p-3 text-slate-600">enrollmentController.enrollStudent</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-emerald-700 font-bold">POST</td>
                    <td className="p-3 text-slate-900">/api/quizzes/:id/attempts</td>
                    <td className="p-3 text-indigo-700 font-semibold">verifyJwt</td>
                    <td className="p-3 text-slate-600">quizController.recordAttempt</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-amber-700 font-bold">PUT</td>
                    <td className="p-3 text-slate-900">/api/submissions/:id/grade</td>
                    <td className="p-3 text-amber-700 font-semibold">verifyJwt, requireRole('instructor')</td>
                    <td className="p-3 text-slate-600">assignmentController.gradeSubmission</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 4: MongoDB Documents */}
      {activeSubTab === 'documents' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  MongoDB Document Collection Explorer
                </h2>
                <p className="text-xs text-slate-600">
                  Browse live stored records in BSON/JSON document structure.
                </p>
              </div>

              {/* Collection selector */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                {['courses', 'users', 'quizzes', 'assignments', 'submissions', 'progress'].map(col => (
                  <button
                    key={col}
                    onClick={() => setActiveCollection(col)}
                    className={`px-3 py-1 text-xs font-mono rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                      activeCollection === col
                        ? 'bg-white text-slate-900 shadow-xs font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    db.{col}
                  </button>
                ))}
              </div>
            </div>

            {/* Document display */}
            <div className="bg-slate-950 text-slate-200 rounded-xl p-4 font-mono text-xs overflow-x-auto max-h-[500px]">
              <pre className="text-emerald-400">
                {JSON.stringify(getCollectionData(), null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
