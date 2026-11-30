import React, { useState, useEffect } from 'react';
import { Assignment, AssignmentSubmission, PeerReview } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PeerReviewModal } from './PeerReviewModal';
import {
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Github,
  Award,
  Send,
  UserCheck,
  Edit3,
  MessageSquare,
  Users,
  Star,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ThumbsUp,
  Sliders,
} from 'lucide-react';

interface AssignmentPortalProps {
  initialAssignmentId?: string;
  onOpenCourse?: (courseId: string) => void;
}

export const AssignmentPortal: React.FC<AssignmentPortalProps> = ({
  initialAssignmentId,
  onOpenCourse,
}) => {
  const { currentUser } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [peerReviews, setPeerReviews] = useState<PeerReview[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Right column tab state
  const [activeRightTab, setActiveRightTab] = useState<'submission' | 'peer_review'>('submission');
  const [activeReviewingSubmission, setActiveReviewingSubmission] = useState<AssignmentSubmission | null>(null);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
  const [peerReviewNotice, setPeerReviewNotice] = useState<string | null>(null);

  // Student submission form state
  const [githubUrl, setGithubUrl] = useState<string>('');
  const [liveDemoUrl, setLiveDemoUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  // Instructor grading state
  const [gradingSubmissionId, setGradingSubmissionId] = useState<string | null>(null);
  const [gradeInput, setGradeInput] = useState<number>(95);
  const [feedbackInput, setFeedbackInput] = useState<string>('');
  const [gradingLoading, setGradingLoading] = useState<boolean>(false);

  const isInstructorOrAdmin = currentUser.role === 'instructor' || currentUser.role === 'admin';

  const loadAssignmentsData = async () => {
    setLoading(true);
    const asgRes = await api.getAssignments();
    if (asgRes.success && asgRes.data) {
      setAssignments(asgRes.data);
      const target =
        asgRes.data.find(a => a._id === initialAssignmentId) || asgRes.data[0];
      setSelectedAssignment(target || null);
    }

    const subRes = await api.getSubmissions();
    if (subRes.success && subRes.data) {
      setSubmissions(subRes.data);
    }

    const prRes = await api.getPeerReviews();
    if (prRes.success && prRes.data) {
      setPeerReviews(prRes.data);
    }

    setLoading(false);
  };

  const handlePeerReviewSubmitted = (review: PeerReview) => {
    setPeerReviews(prev => {
      const filtered = prev.filter(p => p._id !== review._id);
      return [review, ...filtered];
    });
    setActiveReviewingSubmission(null);
    setPeerReviewNotice(`Peer review successfully submitted! +50 Learning Points awarded to your profile.`);
    setTimeout(() => setPeerReviewNotice(null), 4000);
  };

  useEffect(() => {
    loadAssignmentsData();
  }, [initialAssignmentId]);

  // When selected assignment or user changes, populate submission inputs if user already submitted
  useEffect(() => {
    if (!selectedAssignment) return;
    const userSub = submissions.find(
      s => s.assignmentId === selectedAssignment._id && s.studentId === currentUser._id
    );
    if (userSub) {
      setGithubUrl(userSub.githubUrl);
      setLiveDemoUrl(userSub.liveDemoUrl || '');
      setNotes(userSub.notes);
    } else {
      setGithubUrl('');
      setLiveDemoUrl('');
      setNotes('');
    }
    setSubmitSuccess(false);
  }, [selectedAssignment, currentUser._id, submissions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment || !githubUrl.trim()) return;

    setSubmitting(true);
    const res = await api.submitAssignment({
      assignmentId: selectedAssignment._id,
      studentId: currentUser._id,
      studentName: currentUser.name,
      githubUrl,
      liveDemoUrl,
      notes,
    });

    if (res.success && res.data) {
      setSubmitSuccess(true);
      setSubmissions(prev => {
        const filtered = prev.filter(s => s._id !== res.data!._id);
        return [res.data!, ...filtered];
      });
    }
    setSubmitting(false);
  };

  const handleGradeSubmission = async (submissionId: string) => {
    if (!feedbackInput.trim()) return;
    setGradingLoading(true);
    const res = await api.gradeSubmission(
      submissionId,
      Number(gradeInput),
      feedbackInput,
      currentUser.name
    );
    if (res.success && res.data) {
      setSubmissions(prev =>
        prev.map(s => (s._id === submissionId ? res.data! : s))
      );
      setGradingSubmissionId(null);
      setFeedbackInput('');
    }
    setGradingLoading(false);
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
        <p className="mt-3 text-xs text-slate-500 font-medium">Loading Assessment Tasks...</p>
      </div>
    );
  }

  const currentStudentSubmission = selectedAssignment
    ? submissions.find(
        s => s.assignmentId === selectedAssignment._id && s.studentId === currentUser._id
      )
    : undefined;

  const assignmentSubmissions = selectedAssignment
    ? submissions.filter(s => s.assignmentId === selectedAssignment._id)
    : [];

  const classmateSubmissions = selectedAssignment
    ? submissions.filter(
        s => s.assignmentId === selectedAssignment._id && s.studentId !== currentUser._id
      )
    : [];

  const receivedPeerReviews = currentStudentSubmission
    ? peerReviews.filter(pr => pr.submissionId === currentStudentSubmission._id)
    : [];

  const averagePeerScore =
    receivedPeerReviews.length > 0
      ? Math.round(
          receivedPeerReviews.reduce((sum, r) => sum + r.totalScore, 0) /
            receivedPeerReviews.length
        )
      : null;

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase mb-2">
          Milestones & Capstone Submissions
        </p>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Assignments & Rubric Evaluations
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Submit production repos, verify architectural rubric criteria, and review instructor evaluations.
            </p>
          </div>

          {/* Active persona status */}
          <div className="flex items-center gap-2 text-xs bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="text-slate-500">Active View:</span>
            <span className="font-semibold text-slate-900 capitalize">{currentUser.role} Mode</span>
          </div>
        </div>

        {/* Assignment Selectors */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {assignments.map(asg => {
            const isSelected = selectedAssignment?._id === asg._id;
            const hasUserSub = submissions.some(
              s => s.assignmentId === asg._id && s.studentId === currentUser._id
            );

            return (
              <button
                key={asg._id}
                onClick={() => setSelectedAssignment(asg)}
                className={`px-4 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{asg.title}</span>
                {hasUserSub && (
                  <CheckCircle2 className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-emerald-600'}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedAssignment && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Requirements & Rubrics (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="flex items-center gap-1.5 font-mono">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Due {new Date(selectedAssignment.dueDate).toLocaleDateString()}</span>
                </span>
                <span className="font-semibold text-slate-900 font-mono tabular-nums">
                  {selectedAssignment.maxPoints} Points Max
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                {selectedAssignment.title}
              </h2>

              <p className="mt-3 text-xs text-slate-700 leading-relaxed">
                {selectedAssignment.description}
              </p>

              {/* Markdown Instructions */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                  Instructions & Requirements
                </h3>
                <div className="prose prose-slate max-w-none text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                  {selectedAssignment.instructions}
                </div>
              </div>

              {/* Rubric Matrix */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                  Evaluation Rubric Matrix
                </h3>
                <div className="space-y-3">
                  {selectedAssignment.rubric.map((r, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">{r.criterion}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">{r.description}</p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-800 tabular-nums shrink-0 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {r.maxPoints} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Submission Form, Peer Reviews & Instructor Grading (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Segmented Tab Controls */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveRightTab('submission')}
                className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeRightTab === 'submission'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>My Submission & Feedback ({receivedPeerReviews.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveRightTab('peer_review')}
                className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeRightTab === 'peer_review'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Peer Review Queue ({classmateSubmissions.length})</span>
              </button>
            </div>

            {/* Success notification for peer review */}
            {peerReviewNotice && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium">{peerReviewNotice}</span>
              </div>
            )}

            {/* TAB 1: My Submission & Received Peer Feedback */}
            {activeRightTab === 'submission' && (
              <div className="space-y-6">
                {/* Student Submission Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Your Submission
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Submit your public code repository and deployment URL for review.
                  </p>

                  {currentStudentSubmission && (
                    <div
                      className={`p-4 rounded-lg mb-6 border ${
                        currentStudentSubmission.status === 'graded'
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-amber-50/60 border-amber-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold capitalize text-slate-900">
                          Status: {currentStudentSubmission.status}
                        </span>
                        {currentStudentSubmission.grade !== undefined && (
                          <span className="text-xs font-bold font-mono text-emerald-800 tabular-nums bg-white px-2 py-0.5 rounded border border-emerald-200">
                            Instructor Grade: {currentStudentSubmission.grade} / {selectedAssignment.maxPoints}
                          </span>
                        )}
                      </div>

                      {currentStudentSubmission.feedback && (
                        <div className="text-xs text-slate-700 mt-2 pt-2 border-t border-slate-200/60">
                          <p className="font-semibold text-slate-900 mb-1">
                            Feedback from {currentStudentSubmission.gradedBy}:
                          </p>
                          <p className="italic">{currentStudentSubmission.feedback}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {submitSuccess && (
                    <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-lg border border-emerald-200 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Submission successfully recorded in MERN database!</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        GitHub Repository URL *
                      </label>
                      <div className="relative">
                        <input
                          type="url"
                          required
                          placeholder="https://github.com/username/project"
                          value={githubUrl}
                          onChange={e => setGithubUrl(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                        />
                        <Github className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        Live Deployed App URL (Optional)
                      </label>
                      <div className="relative">
                        <input
                          type="url"
                          placeholder="https://my-app.run.app"
                          value={liveDemoUrl}
                          onChange={e => setLiveDemoUrl(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                        />
                        <ExternalLink className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        Technical Notes & Architectural Reflection
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Briefly describe your MongoDB schema decisions, indexing choices, and JWT auth flow..."
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        className="w-full p-3 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {submitting
                          ? 'Submitting to Express...'
                          : currentStudentSubmission
                          ? 'Update Submission'
                          : 'Submit Assignment'}
                      </span>
                    </button>
                  </form>
                </div>

                {/* Received Peer Reviews Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Classmate Peer Evaluations
                      </h3>
                      <p className="text-xs text-slate-500">
                        Feedback evaluated against the assignment rubric by peers
                      </p>
                    </div>
                    {averagePeerScore !== null && (
                      <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg">
                        <Star className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
                        <span className="text-xs font-bold font-mono text-indigo-700 tabular-nums">
                          Avg: {averagePeerScore} / {selectedAssignment.maxPoints} pts
                        </span>
                      </div>
                    )}
                  </div>

                  {receivedPeerReviews.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center">
                      <MessageSquare className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-medium text-slate-700">No peer reviews yet</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Once classmates evaluate your repository against the rubric, their feedback and scores will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {receivedPeerReviews.map(review => {
                        const isExpanded = expandedReviewId === review._id;
                        return (
                          <div
                            key={review._id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center justify-center">
                                  {review.reviewerName.charAt(0)}
                                </div>
                                <div>
                                  <span className="font-bold text-xs text-slate-900">
                                    {review.reviewerName}
                                  </span>
                                  <span className="text-[10px] text-slate-500 block">
                                    Reviewed {new Date(review.submittedAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <span className="font-mono font-bold text-xs text-indigo-700 tabular-nums bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
                                {review.totalScore} / {selectedAssignment.maxPoints} pts
                              </span>
                            </div>

                            <p className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-100 italic leading-relaxed">
                              "{review.overallFeedback}"
                            </p>

                            {/* Criteria Breakdown Dropdown */}
                            {review.scores && review.scores.length > 0 && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => setExpandedReviewId(isExpanded ? null : review._id)}
                                  className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                                >
                                  {isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  )}
                                  <span>
                                    {isExpanded ? 'Hide Rubric Breakdown' : 'View Rubric Criterion Breakdown'}
                                  </span>
                                </button>

                                {isExpanded && (
                                  <div className="mt-2.5 space-y-2 pt-2 border-t border-slate-200/60">
                                    {review.scores.map((sc, idx) => (
                                      <div
                                        key={idx}
                                        className="bg-white p-2.5 rounded-lg border border-slate-200/80 text-[11px]"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="font-semibold text-slate-800">
                                            {sc.criterion}
                                          </span>
                                          <span className="font-mono font-bold text-slate-900 tabular-nums">
                                            {sc.score} / {sc.maxPoints} pts
                                          </span>
                                        </div>
                                        {sc.comment && (
                                          <p className="text-slate-600 mt-1 italic text-[11px]">
                                            "{sc.comment}"
                                          </p>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: Peer Review Queue */}
            {activeRightTab === 'peer_review' && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      Classmate Submissions Queue
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-indigo-700 font-semibold bg-indigo-50 px-2.5 py-1 rounded-lg">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>+50 LP per review</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                    Evaluate classmates' repositories and deployments using the course rubric matrix. Contributing constructive peer evaluations awards <strong>+50 Learning Points</strong>.
                  </p>

                  {classmateSubmissions.length === 0 ? (
                    <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center">
                      <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-slate-700">No Classmate Submissions</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        There are no submissions from other students for this milestone yet. Check back soon!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {classmateSubmissions.map(sub => {
                        const userReview = peerReviews.find(
                          pr => pr.submissionId === sub._id && pr.reviewerId === currentUser._id
                        );
                        const reviewsOnSub = peerReviews.filter(pr => pr.submissionId === sub._id);

                        return (
                          <div
                            key={sub._id}
                            className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-slate-200 font-bold text-slate-700 text-xs flex items-center justify-center">
                                  {sub.studentName.charAt(0)}
                                </div>
                                <div>
                                  <span className="font-bold text-xs text-slate-900">
                                    {sub.studentName}
                                  </span>
                                  <span className="text-[10px] text-slate-500 block">
                                    Submitted {new Date(sub.submittedAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <span className="text-[11px] text-slate-500">
                                {reviewsOnSub.length} peer review{reviewsOnSub.length === 1 ? '' : 's'}
                              </span>
                            </div>

                            {/* Repo and Demo Links */}
                            <div className="flex items-center gap-2">
                              <a
                                href={sub.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1.5 text-slate-700 hover:text-slate-900 font-mono text-[11px] bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-xs"
                              >
                                <Github className="w-3.5 h-3.5" />
                                <span>Codebase Repo</span>
                                <ExternalLink className="w-3 h-3 text-slate-400" />
                              </a>
                              {sub.liveDemoUrl && (
                                <a
                                  href={sub.liveDemoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex items-center gap-1.5 text-slate-700 hover:text-slate-900 font-mono text-[11px] bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-xs"
                                >
                                  <span>Live Demo</span>
                                  <ExternalLink className="w-3 h-3 text-slate-400" />
                                </a>
                              )}
                            </div>

                            {sub.notes && (
                              <p className="text-[11px] text-slate-600 bg-white p-2.5 rounded-lg border border-slate-100 italic leading-relaxed">
                                "{sub.notes}"
                              </p>
                            )}

                            {/* Evaluation CTA */}
                            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                              {userReview ? (
                                <div className="flex items-center justify-between w-full">
                                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Your Score: {userReview.totalScore} / {selectedAssignment.maxPoints} pts</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setActiveReviewingSubmission(sub)}
                                    className="px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Edit Review</span>
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setActiveReviewingSubmission(sub)}
                                  className="w-full py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                                >
                                  <Sliders className="w-3.5 h-3.5" />
                                  <span>Evaluate with Rubric (+50 LP)</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Instructor Roster Review (shown for all or instructors) */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Student Submissions Roster ({assignmentSubmissions.length})
                </h3>
                <span className="text-[11px] text-slate-500">Instructor Review</span>
              </div>

              {assignmentSubmissions.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No submissions yet for this milestone.
                </p>
              ) : (
                <div className="space-y-3">
                  {assignmentSubmissions.map(sub => {
                    const subPeerReviews = peerReviews.filter(pr => pr.submissionId === sub._id);
                    return (
                      <div
                        key={sub._id}
                        className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-900">
                            {sub.studentName}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-slate-500">
                              {subPeerReviews.length} peer review{subPeerReviews.length === 1 ? '' : 's'}
                            </span>
                            <span
                              className={`font-mono text-[10px] px-2 py-0.5 rounded font-semibold ${
                                sub.status === 'graded'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {sub.status === 'graded' ? `${sub.grade} pts` : 'Needs Review'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-600">
                          <a
                            href={sub.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 hover:text-slate-900 font-mono text-[11px]"
                          >
                            <Github className="w-3 h-3" />
                            <span>Repo</span>
                          </a>
                          {sub.liveDemoUrl && (
                            <a
                              href={sub.liveDemoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 hover:text-slate-900 font-mono text-[11px]"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Demo</span>
                            </a>
                          )}
                          <span className="text-slate-400">·</span>
                          <span className="text-[10px] text-slate-500">
                            {new Date(sub.submittedAt).toLocaleTimeString()}
                          </span>
                        </div>

                        {sub.notes && (
                          <p className="text-[11px] text-slate-600 italic bg-white p-2 rounded border border-slate-100">
                            "{sub.notes}"
                          </p>
                        )}

                        {/* Instructor Grade Form Trigger */}
                        {isInstructorOrAdmin && (
                          <div className="pt-2 border-t border-slate-200">
                            {gradingSubmissionId === sub._id ? (
                              <div className="space-y-2 bg-white p-3 rounded-lg border border-slate-200 mt-2">
                                <p className="text-xs font-semibold text-slate-900">
                                  Grade {sub.studentName}'s Submission
                                </p>
                                <div>
                                  <label className="text-[11px] text-slate-600 block mb-1">
                                    Score (out of {selectedAssignment.maxPoints}):
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    max={selectedAssignment.maxPoints}
                                    value={gradeInput}
                                    onChange={e => setGradeInput(Number(e.target.value))}
                                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] text-slate-600 block mb-1">
                                    Instructor Feedback:
                                  </label>
                                  <textarea
                                    rows={2}
                                    placeholder="Provide constructive feedback against rubric criteria..."
                                    value={feedbackInput}
                                    onChange={e => setFeedbackInput(e.target.value)}
                                    className="w-full p-2 text-xs border border-slate-200 rounded"
                                  />
                                </div>
                                <div className="flex items-center justify-end gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setGradingSubmissionId(null)}
                                    className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={gradingLoading}
                                    onClick={() => handleGradeSubmission(sub._id)}
                                    className="px-3 py-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded cursor-pointer"
                                  >
                                    {gradingLoading ? 'Saving...' : 'Post Grade'}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setGradingSubmissionId(sub._id);
                                  setGradeInput(sub.grade ?? 95);
                                  setFeedbackInput(sub.feedback || '');
                                }}
                                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>{sub.status === 'graded' ? 'Edit Grade & Feedback' : 'Grade Submission'}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Peer Review Evaluation Modal */}
      {activeReviewingSubmission && selectedAssignment && (
        <PeerReviewModal
          assignment={selectedAssignment}
          submission={activeReviewingSubmission}
          currentUser={currentUser}
          existingReview={peerReviews.find(
            pr =>
              pr.submissionId === activeReviewingSubmission._id &&
              pr.reviewerId === currentUser._id
          )}
          onClose={() => setActiveReviewingSubmission(null)}
          onReviewSubmitted={handlePeerReviewSubmitted}
        />
      )}
    </div>
  );
};
