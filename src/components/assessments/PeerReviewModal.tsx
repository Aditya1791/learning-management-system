import React, { useState } from 'react';
import { Assignment, AssignmentSubmission, PeerReview, PeerReviewCriterionScore, User } from '../../types';
import { api } from '../../services/api';
import {
  X,
  Github,
  ExternalLink,
  MessageSquare,
  Award,
  CheckCircle2,
  Sparkles,
  Sliders,
  Send,
  User as UserIcon,
} from 'lucide-react';

interface PeerReviewModalProps {
  assignment: Assignment;
  submission: AssignmentSubmission;
  currentUser: User;
  existingReview?: PeerReview;
  onClose: () => void;
  onReviewSubmitted: (review: PeerReview) => void;
}

export const PeerReviewModal: React.FC<PeerReviewModalProps> = ({
  assignment,
  submission,
  currentUser,
  existingReview,
  onClose,
  onReviewSubmitted,
}) => {
  // Initialize scores per rubric criterion
  const [scores, setScores] = useState<Record<string, number>>(() => {
    if (existingReview) {
      const map: Record<string, number> = {};
      existingReview.scores.forEach(s => {
        map[s.criterion] = s.score;
      });
      return map;
    }
    const defaultMap: Record<string, number> = {};
    assignment.rubric.forEach(r => {
      // Default to 85% of max points rounded
      defaultMap[r.criterion] = Math.round(r.maxPoints * 0.85);
    });
    return defaultMap;
  });

  const [criterionComments, setCriterionComments] = useState<Record<string, string>>(() => {
    if (existingReview) {
      const map: Record<string, string> = {};
      existingReview.scores.forEach(s => {
        if (s.comment) map[s.criterion] = s.comment;
      });
      return map;
    }
    return {};
  });

  const [overallFeedback, setOverallFeedback] = useState<string>(
    existingReview?.overallFeedback || ''
  );
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate live total score
  const totalScore = Object.values(scores).reduce((sum, val) => sum + (val || 0), 0);

  const handleScoreChange = (criterion: string, newScore: number, max: number) => {
    const clamped = Math.max(0, Math.min(max, newScore));
    setScores(prev => ({ ...prev, [criterion]: clamped }));
  };

  const handleCommentChange = (criterion: string, text: string) => {
    setCriterionComments(prev => ({ ...prev, [criterion]: text }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overallFeedback.trim()) {
      setError('Please provide overall constructive feedback for your classmate.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const formattedScores: PeerReviewCriterionScore[] = assignment.rubric.map(r => ({
      criterion: r.criterion,
      score: scores[r.criterion] ?? Math.round(r.maxPoints * 0.85),
      maxPoints: r.maxPoints,
      comment: criterionComments[r.criterion] || undefined,
    }));

    const res = await api.submitPeerReview({
      assignmentId: assignment._id,
      submissionId: submission._id,
      reviewerId: currentUser._id,
      reviewerName: currentUser.name,
      reviewerAvatar: currentUser.avatar,
      scores: formattedScores,
      totalScore,
      overallFeedback: overallFeedback.trim(),
    });

    if (res.success && res.data) {
      onReviewSubmitted(res.data);
    } else {
      setError(res.error || 'Failed to submit peer review.');
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-0.5">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Structured Peer Review</span>
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Evaluating {submission.studentName}'s Milestone
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Classmate's Project Information */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700">
                  {submission.studentName.charAt(0)}
                </div>
                <div>
                  <span className="font-bold text-slate-900">{submission.studentName}</span>
                  <span className="text-[10px] text-slate-500 block">
                    Submitted {new Date(submission.submittedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={submission.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-slate-700 hover:text-slate-950 font-mono text-[11px] bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Inspect Repository</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>

                {submission.liveDemoUrl && (
                  <a
                    href={submission.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-slate-700 hover:text-slate-950 font-mono text-[11px] bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs"
                  >
                    <span>Live Deployment</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </a>
                )}
              </div>
            </div>

            {submission.notes && (
              <div className="pt-2 border-t border-slate-200/60">
                <span className="font-semibold text-slate-800 block mb-1">
                  Author's Architectural Reflection:
                </span>
                <p className="text-slate-600 bg-white p-2.5 rounded-lg border border-slate-100 italic leading-relaxed">
                  "{submission.notes}"
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 bg-rose-50 text-rose-800 rounded-lg border border-rose-200 text-xs">
              {error}
            </div>
          )}

          {/* Structured Rubric Evaluation Form */}
          <form id="peer-review-form" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Rubric Criteria Scoring & Comments
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-[11px]">Calculated Peer Score:</span>
                  <span className="font-mono font-bold text-sm text-indigo-700 tabular-nums bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                    {totalScore} / {assignment.maxPoints} pts
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {assignment.rubric.map(r => {
                  const currentCriterionScore = scores[r.criterion] ?? Math.round(r.maxPoints * 0.85);

                  return (
                    <div
                      key={r.criterion}
                      className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-bold text-slate-900">{r.criterion}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{r.description}</p>
                        </div>
                        <span className="font-mono font-bold text-slate-800 shrink-0 bg-slate-50 px-2.5 py-1 rounded border border-slate-200 tabular-nums">
                          {currentCriterionScore} / {r.maxPoints} pts
                        </span>
                      </div>

                      {/* Slider and Number Input */}
                      <div className="flex items-center gap-4 pt-1">
                        <input
                          type="range"
                          min={0}
                          max={r.maxPoints}
                          value={currentCriterionScore}
                          onChange={e => handleScoreChange(r.criterion, Number(e.target.value), r.maxPoints)}
                          className="flex-1 accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                        />
                        <input
                          type="number"
                          min={0}
                          max={r.maxPoints}
                          value={currentCriterionScore}
                          onChange={e => handleScoreChange(r.criterion, Number(e.target.value), r.maxPoints)}
                          className="w-16 px-2 py-1 text-xs border border-slate-200 rounded font-mono text-center"
                        />
                      </div>

                      {/* Specific criterion feedback */}
                      <div>
                        <input
                          type="text"
                          placeholder={`Specific constructive comment on ${r.criterion}...`}
                          value={criterionComments[r.criterion] || ''}
                          onChange={e => handleCommentChange(r.criterion, e.target.value)}
                          className="w-full px-3 py-1.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-900"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Overall Feedback */}
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-900 text-xs">
                Overall Qualitative Feedback & Recommendations *
              </label>
              <p className="text-[11px] text-slate-500">
                Highlight architecture strengths, code readability observations, and actionable next steps.
              </p>
              <textarea
                required
                rows={4}
                placeholder="Share your technical peer review thoughts. What impressed you? What could be enhanced in their MERN implementation?"
                value={overallFeedback}
                onChange={e => setOverallFeedback(e.target.value)}
                className="w-full p-3 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed"
              />
            </div>
          </form>
        </div>

        {/* Modal Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Earns +50 Learning Points for your review contribution</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="peer-review-form"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting Review...' : 'Submit Peer Review (+50 LP)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
