import React, { useState, useEffect } from 'react';
import { Quiz, QuizAttempt } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ChevronLeft, CheckCircle2, XCircle, RotateCcw, Award, ArrowRight, HelpCircle } from 'lucide-react';

interface QuizViewProps {
  quizId: string;
  onBack: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({ quizId, onBack }) => {
  const { currentUser } = useAuth();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);
  const [pastAttempts, setPastAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const loadQuiz = async () => {
      setLoading(true);
      const res = await api.getQuizById(quizId);
      if (res.success && res.data) {
        setQuiz(res.data);
        setSelectedAnswers(new Array(res.data.questions.length).fill(-1));
      }
      const attemptsRes = await api.getUserQuizAttempts(currentUser._id, quizId);
      if (attemptsRes.success && attemptsRes.data) {
        setPastAttempts(attemptsRes.data);
      }
      setLoading(false);
    };
    loadQuiz();
  }, [quizId, currentUser._id]);

  const handleSelectOption = (questionIdx: number, optionIdx: number) => {
    if (submittedAttempt) return; // Prevent changing after submission
    const next = [...selectedAnswers];
    next[questionIdx] = optionIdx;
    setSelectedAnswers(next);
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    setSubmitting(true);

    let correctCount = 0;
    quiz.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswerIndex) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    const passed = score >= quiz.passingScore;

    const res = await api.submitQuizAttempt({
      quizId: quiz._id,
      userId: currentUser._id,
      answers: selectedAnswers,
      score,
      passed,
    });

    if (res.success && res.data) {
      setSubmittedAttempt(res.data);
      setPastAttempts(prev => [res.data!, ...prev]);
    }
    setSubmitting(false);
  };

  const handleRetake = () => {
    if (!quiz) return;
    setSubmittedAttempt(null);
    setSelectedAnswers(new Array(quiz.questions.length).fill(-1));
  };

  if (loading || !quiz) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block w-6 h-6 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
        <p className="mt-3 text-xs text-slate-500 font-medium">Loading Assessment Questions...</p>
      </div>
    );
  }

  const allAnswered = selectedAnswers.every(a => a !== -1);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header bar */}
      <div className="border-b border-slate-200 pb-6 flex items-start justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-2 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Classroom</span>
          </button>
          <h1 className="text-2xl font-bold text-slate-900">
            {quiz.title}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {quiz.description}
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-3">
            <span>{quiz.questions.length} Questions</span>
            <span aria-hidden="true">·</span>
            <span>Passing threshold: {quiz.passingScore}%</span>
            {quiz.timeLimitMinutes && (
              <>
                <span aria-hidden="true">·</span>
                <span>Time allowance: {quiz.timeLimitMinutes} min</span>
              </>
            )}
          </div>
        </div>

        {submittedAttempt && (
          <button
            onClick={handleRetake}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake Assessment</span>
          </button>
        )}
      </div>

      {/* Result Card when submitted */}
      {submittedAttempt && (
        <div
          className={`p-6 rounded-xl border ${
            submittedAttempt.passed
              ? 'bg-emerald-50/60 border-emerald-200'
              : 'bg-rose-50/60 border-rose-200'
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                submittedAttempt.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {submittedAttempt.passed ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <XCircle className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {submittedAttempt.passed ? 'Assessment Passed!' : 'Assessment Not Passed'}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-600 mt-1">
                <span>Score: <strong className="font-mono tabular-nums text-slate-900">{submittedAttempt.score}%</strong></span>
                <span aria-hidden="true">·</span>
                <span>Threshold: <strong className="font-mono tabular-nums text-slate-900">{quiz.passingScore}%</strong></span>
                <span aria-hidden="true">·</span>
                <span>Completed: {new Date(submittedAttempt.completedAt).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-6">
        {quiz.questions.map((question, qIdx) => {
          const userAnswer = selectedAnswers[qIdx];
          const isSubmitted = !!submittedAttempt;
          const isCorrect = userAnswer === question.correctAnswerIndex;

          return (
            <div
              key={question._id}
              className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <span className="text-xs font-semibold text-slate-500 font-mono">
                  Question {qIdx + 1} of {quiz.questions.length}
                </span>

                {isSubmitted && (
                  <span
                    className={`text-xs font-bold flex items-center gap-1 ${
                      isCorrect ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Correct (+1 pt)</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>Incorrect (0 pt)</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                {question.question}
              </h3>

              {/* Code snippet block if present */}
              {question.codeSnippet && (
                <div className="mb-4 bg-slate-950 text-slate-200 font-mono text-xs p-3.5 rounded-lg overflow-x-auto">
                  <pre>{question.codeSnippet}</pre>
                </div>
              )}

              {/* Options */}
              <div className="space-y-2.5">
                {question.options.map((option, optIdx) => {
                  const isSelected = userAnswer === optIdx;
                  let optionStyle = 'border-slate-200 hover:border-slate-300 text-slate-800';

                  if (isSubmitted) {
                    if (optIdx === question.correctAnswerIndex) {
                      optionStyle = 'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-semibold';
                    } else if (isSelected && !isCorrect) {
                      optionStyle = 'border-rose-400 bg-rose-50/70 text-rose-950';
                    } else {
                      optionStyle = 'border-slate-200 opacity-60 text-slate-600';
                    }
                  } else if (isSelected) {
                    optionStyle = 'border-slate-900 bg-slate-50 font-semibold text-slate-950';
                  }

                  return (
                    <button
                      key={optIdx}
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(qIdx, optIdx)}
                      className={`w-full text-left p-3.5 rounded-lg border text-xs flex items-center gap-3 transition-colors cursor-pointer ${optionStyle}`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'border-slate-900 bg-slate-900'
                            : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="flex-1">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation note when submitted */}
              {isSubmitted && (
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-600">
                  <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">Explanation: </span>
                    <span>{question.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Footer */}
      {!submittedAttempt ? (
        <div className="p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
          <p className="text-xs text-slate-500">
            {selectedAnswers.filter(a => a !== -1).length} of {quiz.questions.length} answered
          </p>

          <button
            disabled={!allAnswered || submitting}
            onClick={handleSubmit}
            className="px-6 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer flex items-center gap-2"
          >
            <span>{submitting ? 'Scoring...' : 'Submit Assessment'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="p-4 bg-white rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
          <p className="text-xs text-slate-600 font-medium">
            Assessment score has been committed to your MERN student profile.
          </p>
          <button
            onClick={onBack}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Return to Classroom
          </button>
        </div>
      )}
    </div>
  );
};
